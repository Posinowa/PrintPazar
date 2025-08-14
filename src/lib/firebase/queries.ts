// src/lib/firestore/queries.ts
import { collectionGroup, getDocs, limit, orderBy, query, where, startAfter, QueryDocumentSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';

export async function listDevicesByCity(city?: string, pageSize = 20, cursor?: QueryDocumentSnapshot) {
  const base = collectionGroup(db, 'devices');
  const clauses: any[] = [
    where('status', '==', 'active'),
    orderBy('createdAt', 'desc'),
    limit(pageSize)
  ];
  if (city) clauses.splice(1, 0, where('city', '==', city));

  let q = query(base, ...clauses);
  if (cursor) q = query(base, ...clauses, startAfter(cursor));

  return await getDocs(q);
}

export async function listDevicesByTag(tag: string, pageSize = 20, cursor?: QueryDocumentSnapshot) {
  const base = collectionGroup(db, 'devices');
  const clauses: any[] = [
    where('status', '==', 'active'),
    where('tags', 'array-contains', tag),
    orderBy('createdAt', 'desc'),
    limit(pageSize)
  ];
  let q = query(base, ...clauses);
  if (cursor) q = query(base, ...clauses, startAfter(cursor));
  return await getDocs(q);
}
