import { addDoc, collection, deleteDoc, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { db, functions } from "@/lib/firebase/firebase";
import { deviceDoc, devicePrivateDoc, favoriteDoc, ordersCol } from "@/lib/paths";
import { httpsCallable } from "firebase/functions";

export async function createDevice(
  uid: string,
  deviceId: string,
  data: {
    title: string;
    shortDesc: string;
    coverUrl: string;
    coverKey: string;
    city: string;
    district?: string;
    category: string;
    tags: string[];
    specs?: { brand?: string; model?: string; serial?: string };
    price: number;
    sellerPhone: string;
    whatsappLink?: string;
    contactNote?: string;
  }
) {
  const now = serverTimestamp() as any;

  const publicDoc = {
    title: data.title,
    shortDesc: data.shortDesc,
    coverUrl: data.coverUrl,
    coverKey: data.coverKey,
    city: data.city,
    district: data.district ?? null,
    category: data.category,
    tags: data.tags ?? [],
    specs: data.specs ?? {},
    ownerUID: uid,
    status: "active",
    createdAt: now,
    updatedAt: now,
    views: 0,
  };
  await setDoc(doc(db, deviceDoc(deviceId)), publicDoc, { merge: false });

  const privateDocData = {
    price: data.price,
    sellerPhone: data.sellerPhone,
    whatsappLink: data.whatsappLink ?? null,
    contactNote: data.contactNote ?? null,
  };
  await setDoc(doc(db, devicePrivateDoc(deviceId)), privateDocData, { merge: false });
}

/** Favori: root/favorites/{uid_device_{deviceId}} */
export async function toggleFavorite(
  uid: string,
  _deviceOwnerUID: string, // root modele geçtik; id oluştururken kullanmıyoruz
  deviceId: string,
  active: boolean
) {
  const favId = `${uid}_device_${deviceId}`;
  const ref = doc(db, favoriteDoc(favId));
  if (active) {
    await setDoc(ref, {
      userUID: uid,
      targetType: "device",
      targetId: deviceId,
      createdAt: serverTimestamp(),
    } as any);
  } else {
    await deleteDoc(ref);
  }
}

/** Sipariş: root/orders */
export async function createOrder(
  buyerUID: string,
  sellerUID: string,
  deviceId: string,
  notes?: string
) {
  return addDoc(collection(db, ordersCol()), {
    buyerUID,
    sellerUID,
    deviceId,
    status: "new",
    createdAt: serverTimestamp(),
    notes: notes ?? null,
  });
}

// callable CF: views sayacı (aynı kaldı)
export async function bumpViews(ownerUID: string, deviceId: string) {
  const fn = httpsCallable(functions, "incrementDeviceViews");
  await fn({ ownerUID, deviceId });
}
