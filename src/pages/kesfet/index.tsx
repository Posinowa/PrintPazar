"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase/firebase";
import {
  collection,
  onSnapshot,
  query,
  where,
  limit,
  type QuerySnapshot,
  type DocumentData,
  Timestamp,
} from "firebase/firestore";
import type { ProductListItem, ProductStatus } from "@/lib/types";
import ProductCard from "@/components/kesfet/ProductCard";

const toMillis = (v?: Date | Timestamp) =>
  v instanceof Timestamp ? v.toMillis() : v instanceof Date ? v.getTime() : 0;

export default function ExplorePage() {
  const [items, setItems] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    // ROOT: products — sadece published ürünler
    const q = query(
      collection(db, "products"),
      where("status", "==", "published"),
      limit(500)
    );

    const unsub = onSnapshot(
      q,
      (snap: QuerySnapshot<DocumentData>) => {
        const rows = snap.docs
          .map((d): ProductListItem => {
            const data = d.data() as any;

            const createdAtRaw = data?.createdAt;
            const createdAt =
              createdAtRaw instanceof Timestamp
                ? createdAtRaw
                : createdAtRaw instanceof Date
                ? createdAtRaw
                : undefined;

            // 🔒 status'i union tipe sabitle
            const status: ProductStatus = (data?.status ?? "published") as ProductStatus;

            return {
              id: d.id,
              title: String(data?.title ?? "İsimsiz ürün"),
              description: data?.description,
              price: Number(data?.price ?? 0),
              category: String(data?.category ?? ""),
              images: Array.isArray(data?.images) ? data.images : [],
              sellerUID: String(data?.sellerUID ?? ""),
              sellerName: data?.sellerName ? String(data.sellerName) : undefined,
              status,                         // ✅ ProductStatus
              createdAt,                      // ✅ Date | Timestamp | undefined
              updatedAt: data?.updatedAt as Timestamp | Date | undefined,
            };
          })
          .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));

        setItems(rows);
        setLoading(false);
      },
      (e) => {
        console.error(e);
        setErr(e.message || "Keşfet listesi alınamadı.");
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  if (loading) return <div className="p-6">Yükleniyor…</div>;
  if (err) return <div className="p-6 text-red-600">{err}</div>;

  return (
    <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
      {items.length === 0 && (
        <div className="col-span-full text-center text-gray-500">
          Yayında ürün bulunamadı.
        </div>
      )}
    </div>
  );
}
