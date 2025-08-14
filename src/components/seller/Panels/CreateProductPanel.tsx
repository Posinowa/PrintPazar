// src/components/seller/Panels/CreateProductPanel.tsx
"use client";

import { useState } from "react";
import uploadToTebi from "@/lib/uploadToTebi"; // ✅ default import
// UI lib'lerin (shadcn ui vs.) varsa onlar aynı kalsın
// import { Button, Input, ... } from "@/components/ui/..."
import { db, auth } from "@/lib/firebase/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

export default function CreateProductPanel() {
    const [title, setTitle] = useState("");
    const [price, setPrice] = useState<number | "">("");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);

    const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0] || null;
        setImageFile(f);
    };

    const onCreate = async () => {
        try {
            setUploading(true);
            let uploaded;
            if (imageFile) {
                try {
                    uploaded = await uploadToTebi(imageFile);
                    console.log("Tebi upload sonucu:", uploaded);
                } catch (err: any) {
                    console.error("Tebi upload hatası:", err);
                    alert("Resim yüklenemedi: " + (err?.message || err));
                    setUploading(false);
                    return;
                }
            }
            // Firestore'a ürün kaydet
            const sellerId = auth.currentUser?.uid ?? null;
            try {
                await addDoc(collection(db, "products"), {
                    title,
                    price: typeof price === "number" ? price : null,
                    media: uploaded ? [{ url: uploaded.url ?? null, key: uploaded.key }] : [],
                    sellerId,
                    status: "active",
                    createdAt: serverTimestamp(),
                });
            } catch (err: any) {
                console.error("Firestore ürün kaydı hatası:", err);
                alert("Ürün kaydedilemedi: " + (err?.message || err));
                setUploading(false);
                return;
            }
            alert("Ürün başarıyla oluşturuldu!");
        } catch (e: any) {
            alert("Bilinmeyen hata: " + e.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="p-4 space-y-3">
            <input
                type="text"
                placeholder="Başlık"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="border rounded px-3 py-2 w-full"
            />
            <input
                type="number"
                placeholder="Fiyat"
                value={price}
                onChange={(e) => setPrice(e.target.value === "" ? "" : Number(e.target.value))}
                className="border rounded px-3 py-2 w-full"
            />
            <input type="file" accept="image/*" onChange={onFileChange} />
            <button
                onClick={onCreate}
                disabled={uploading}
                className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50"
            >
                {uploading ? "Yükleniyor..." : "Oluştur"}
            </button>
        </div>
    );
}
