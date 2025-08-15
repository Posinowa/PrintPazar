"use client";

import { useEffect, useState } from "react";
import { db, auth } from "@/lib/firebase/firebase";
import { collection, onSnapshot, query, where, limit, Timestamp, type DocumentData } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

type Status = "pending" | "published" | "rejected";

type RawProduct = {
  title: string;
  price: number;
  images?: string[];
  category?: string;
  status?: Status;       // eski kayıtlar "published" olarak gelebilir
  rejectReason?: string;
  createdAt?: Timestamp | Date;
};

type MyProduct = Omit<RawProduct, "status"> & { id: string; status: Status };

export default function SellerProductsPanel() {
  const [items, setItems] = useState<MyProduct[]>([]);

  useEffect(() => {
    let unsubFS: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setItems([]);
      unsubFS?.();

      if (!user) return;

      // ROOT: products, sellerUID'e göre filtre
      const ref = collection(db, "products");
      const q = query(ref, where("sellerUID", "==", user.uid), limit(500));

      unsubFS = onSnapshot(q, (snap) => {
        const rows = snap.docs
          .map((d) => {
            const data = d.data() as DocumentData as RawProduct;
            return {
              id: d.id,
              ...data,
              status: (data.status ?? "pending") as Status,
            };
          })
          .sort((a, b) => {
            const ta =
              a.createdAt instanceof Timestamp ? a.createdAt.toMillis() : a.createdAt instanceof Date ? a.createdAt.getTime() : 0;
            const tb =
              b.createdAt instanceof Timestamp ? b.createdAt.toMillis() : b.createdAt instanceof Date ? b.createdAt.getTime() : 0;
            return tb - ta;
          });

        setItems(rows);
      });
    });

    return () => {
      unsubAuth();
      unsubFS?.();
    };
  }, []);

  const badge = (p: MyProduct) => {
    const base = "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium";
    if (p.status === "published")
      return <span className={`${base} bg-green-100 text-green-700`}>Yayında</span>;
    if (p.status === "pending")
      return <span className={`${base} bg-yellow-100 text-yellow-800`}>Onay bekliyor</span>;
    return (
      <span
        className={`${base} bg-red-100 text-red-700`}
        title={p.rejectReason ? `Gerekçe: ${p.rejectReason}` : undefined}
      >
        Reddedildi
      </span>
    );
  };

  const hasPending = items.some((i) => i.status === "pending");

  return (
    <div className="space-y-3">
      {hasPending && (
        <div className="text-sm bg-yellow-50 border border-yellow-200 text-yellow-800 rounded p-2">
          Onay bekleyen ürünlerin var. Onaylanınca Keşfet’e düşecek.
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <div key={p.id} className="border rounded p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="font-semibold line-clamp-1">{p.title}</div>
              {badge(p)}
            </div>

            {p.images?.[0] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.images[0]}
                className="w-full h-40 object-cover rounded mt-2"
                alt={p.title}
                loading="lazy"
              />
            )}

            <div className="mt-2 flex items-center justify-between">
              <div className="font-bold">{p.price} ₺</div>
              <div className="text-xs text-gray-500">{p.category}</div>
            </div>
          </div>
        ))}
      </div>

      {items.length === 0 && <div className="text-sm text-slate-500">Henüz ürün yok.</div>}
    </div>
  );
}
