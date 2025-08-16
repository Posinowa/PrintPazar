"use client";

import { useState } from "react";
import { uploadToTebi } from "@/lib/uploadToTebi";
import { db, auth } from "@/lib/firebase/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

export default function CreateProductPanel() {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState<number | "">("");
  const [category, setCategory] = useState("Tümü");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const onCreate = async () => {
    if (!title || price === "" || !file) {
      alert("Başlık, fiyat ve görsel gerekli");
      return;
    }

    const uid = auth.currentUser?.uid;
    if (!uid) {
      alert("Oturum bulunamadı. Lütfen tekrar giriş yapın.");
      return;
    }

    try {
      setBusy(true);

      // 1) Görseli Tebi'ye yükle
      const up = await uploadToTebi(file, uid); // { url, key }

      // 2) Ürünü ROOT/products'a, status: pending olarak kaydet
      await addDoc(collection(db, "products"), {
        title,
        description,
        price: Number(price),
        category,
        images: [up.url],                              // public URL
        storage: [{ provider: "tebi", key: up.key }],  // silme için obje anahtarı
        sellerUID: uid,
        status: "pending",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // 3) Formu sıfırla
      setTitle("");
      setPrice("");
      setCategory("Tümü");
      setDescription("");
      setFile(null);
      alert("Ürün oluşturuldu. Onaydan sonra Keşfet'e düşecek.");
    } catch (e: any) {
      console.error(e);
      alert(e?.message || "Hata");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-4 space-y-3">
      <input className="border rounded px-3 py-2 w-full" placeholder="Ürün adı" value={title} onChange={(e) => setTitle(e.target.value)} />
      <input
        className="border rounded px-3 py-2 w-full"
        placeholder="Fiyat"
        type="number"
        value={price}
        onChange={(e) => setPrice(e.target.value === "" ? "" : Number(e.target.value))}
      />
      <input className="border rounded px-3 py-2 w-full" placeholder="Kategori" value={category} onChange={(e) => setCategory(e.target.value)} />
      <textarea className="border rounded px-3 py-2 w-full" placeholder="Açıklama" value={description} onChange={(e) => setDescription(e.target.value)} />
      <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      <button onClick={onCreate} disabled={busy} className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50">
        {busy ? "Yükleniyor..." : "Oluştur"}
      </button>
      <p className="text-sm text-slate-600">
        Not: Ürünler önce <b>beklemeye</b> alınır. Onaydan sonra Keşfet’te görünür.
      </p>
    </div>
  );
}
