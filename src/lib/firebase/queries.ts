import {
  collection,
  getDocs,
  limit,
  query,
  where,
  startAfter,
  type QueryDocumentSnapshot,
  type DocumentData,
} from "firebase/firestore";
import { db } from "@/lib/firebase/firebase";

/**
 * Not: Composite index gerektirmemesi için sadece tek alanla filtreliyoruz.
 * (status kontrolünü istersen çağıran tarafta client-side yap.)
 */
export async function listDevicesByCity(
  city?: string,
  pageSize = 20,
  cursor?: QueryDocumentSnapshot<DocumentData>
) {
  const base = collection(db, "devices");
  const clauses: any[] = [limit(pageSize)];
  if (city) clauses.unshift(where("city", "==", city));

  let q = query(base, ...clauses);
  if (cursor) q = query(base, ...clauses, startAfter(cursor));

  return getDocs(q);
}

export async function listDevicesByTag(
  tag: string,
  pageSize = 20,
  cursor?: QueryDocumentSnapshot<DocumentData>
) {
  const base = collection(db, "devices");
  const clauses: any[] = [where("tags", "array-contains", tag), limit(pageSize)];

  let q = query(base, ...clauses);
  if (cursor) q = query(base, ...clauses, startAfter(cursor));

  return getDocs(q);
}
