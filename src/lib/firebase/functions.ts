import { onDocumentWritten, onDocumentDeleted } from 'firebase-functions/v2/firestore';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as logger from 'firebase-functions/logger';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue, DocumentData, QueryDocumentSnapshot } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import * as admin from 'firebase-admin';
import { UserRecord } from 'firebase-admin/auth';

// Initialize Firebase Admin
const app = initializeApp();
const db = getFirestore(app);
const storage = getStorage(app).bucket();

// Sync device to public collection when created/updated
export const syncPublicDevice = onDocumentWritten(
  'users/{userId}/devices/{deviceId}',
  async (event) => {
    const change = event.data;
    if (!change) return null;
    
    const { userId, deviceId } = event.params;
    const publicDeviceRef = db.collection('publicDevices').doc(deviceId);

    // If document is deleted, remove from public collection
    if (!change.after.exists) {
      await publicDeviceRef.delete();
      return null;
    }

    const deviceData = change.after.data();
    
    // Only sync if device is active
    if (!deviceData || deviceData.status !== 'active') {
      await publicDeviceRef.delete();
      return null;
    }

    // Get owner profile for public data
    const userDoc = await db.collection('users').doc(userId).get();
    const userData = userDoc.data();

    // Prepare public device data
    const publicDevice = {
      ...deviceData,
      ownerUID: userId,
      ownerDisplayName: userData?.displayName || 'Anonim',
      ownerPhotoURL: userData?.photoURL || null,
      updatedAt: FieldValue.serverTimestamp(),
    };

    // Update public collection
    return publicDeviceRef.set(publicDevice, { merge: true });
  });

// Delete user data when account is deleted
export const deleteUserData = onDocumentDeleted(
  'users/{userId}',
  async (event) => {
    const userId = event.params.userId;
    const user = await admin.auth().getUser(userId);
  const uid = user.uid;
  const batch = db.batch();
  
  try {
    // Delete user documents
    const userRef = db.collection('users').doc(uid);
    const collections = await userRef.listCollections();
    
    // Delete all subcollections
    for (const collection of collections) {
      const snapshot = await collection.get();
      snapshot.docs.forEach((doc) => batch.delete(doc.ref));
    }
    
    // Delete user document
    batch.delete(userRef);
    
    // Delete from public indexes
    const publicDevices = await db.collection('publicDevices')
      .where('ownerUID', '==', uid)
      .get();
    
    publicDevices.forEach((doc) => batch.delete(doc.ref));
    
    // Delete orders
    const orders = await db.collectionGroup('orders')
      .where('buyerUID', '==', uid)
      .get();
    
    orders.forEach((doc) => batch.delete(doc.ref));
    
    // Delete sales
    const sales = await db.collectionGroup('sales')
      .where('sellerUID', '==', uid)
      .get();
    
    sales.forEach((doc) => batch.delete(doc.ref));
    
    // Commit all deletes
    await batch.commit();
    
    // Delete storage files
    await storage.deleteFiles({
      prefix: `users/${uid}/`
    });
    
    logger.log(`Successfully deleted user data for ${uid}`);
  } catch (error) {
    logger.error('Error deleting user data:', error);
    throw new HttpsError('internal', 'Unable to delete user data');
  }
});

// Callable function for account deletion
export const deleteAccount = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'User not authenticated');
  }
  
  const uid = request.auth.uid;
  
  try {
    // Delete the user account
    await admin.auth().deleteUser(uid);
    return { success: true };
  } catch (error) {
    logger.error('Error deleting user account:', error);
    throw new HttpsError('internal', 'Unable to delete user account');
  }
});

// Helper function to increment view count
export const incrementViewCount = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Authentication required');
  }
  
  const { deviceId } = request.data;
  if (!deviceId) {
    throw new HttpsError('invalid-argument', 'Device ID is required');
  }
  
  try {
    const deviceRef = db.collection('publicDevices').doc(deviceId);
    await deviceRef.update({
      views: FieldValue.increment(1)
    });
    return { success: true };
  } catch (error) {
    logger.error('Error incrementing view count:', error);
    throw new HttpsError('internal', 'Unable to update view count');
  }
});
