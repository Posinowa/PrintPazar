// src/lib/firestore/mutations.ts
import { addDoc, collection, deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, functions } from '@/lib/firebase/firebase';
import { deviceDoc, devicePrivateDoc, favoriteDoc, ordersCol } from '@/lib/paths';
import { httpsCallable } from 'firebase/functions';

export async function createDevice(uid: string, deviceId: string, data: {
  title: string; shortDesc: string; coverUrl: string; coverKey: string;
  city: string; district?: string; category: string; tags: string[];
  specs?: { brand?: string; model?: string; serial?: string };
  price: number; sellerPhone: string; whatsappLink?: string; contactNote?: string;
}) {
  const now = serverTimestamp() as any;
  const publicDoc = {
    title: data.title,
    shortDesc: data.shortDesc,
    coverUrl: data.coverUrl,
    coverKey: data.coverKey,
    city: data.city,
    district: data.district || null,
    category: data.category,
    tags: data.tags || [],
    specs: data.specs || {},
    ownerUID: uid,
    status: 'active',
    createdAt: now,
    updatedAt: now,
    views: 0
  };
  await setDoc(doc(db, deviceDoc(uid, deviceId)), publicDoc, { merge: false });

  const privateDoc = {
    price: data.price,
    sellerPhone: data.sellerPhone,
    whatsappLink: data.whatsappLink || null,
    contactNote: data.contactNote || null
  };
  await setDoc(doc(db, devicePrivateDoc(uid, deviceId)), privateDoc, { merge: false });
}

export async function toggleFavorite(uid: string, deviceOwnerUID: string, deviceId: string, active: boolean) {
  const key = `${deviceOwnerUID}_${deviceId}`;
  const ref = doc(db, favoriteDoc(uid, key));
  if (active) {
    await setDoc(ref, { createdAt: serverTimestamp() });
  } else {
    await deleteDoc(ref);
  }
}

export async function createOrder(buyerUID: string, sellerUID: string, deviceId: string, notes?: string) {
  return await addDoc(collection(db, ordersCol(buyerUID)), {
    buyerUID, sellerUID, deviceId,
    status: 'new',
    createdAt: serverTimestamp(),
    notes: notes || null
  });
}

// callable CF: views sayacı
export async function bumpViews(ownerUID: string, deviceId: string) {
  const fn = httpsCallable(functions, 'incrementDeviceViews');
  await fn({ ownerUID, deviceId });
}
