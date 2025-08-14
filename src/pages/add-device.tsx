// src/pages/add-device.tsx
"use client";

import { useState } from "react";
import uploadToTebi from "@/lib/uploadToTebi";
import { db, auth } from "@/lib/firebase/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

export default function AddDevicePage() {
    const [title, setTitle] = useState("");
    const [desc, setDesc] = useState("");
    const [fileList, setFileList] = useState<FileList | null>(null);
    const [loading, setLoading] = useState(false);

    const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFileList(e.target.files);
    };

    const onSave = async () => {
        try {
            setLoading(true);

            // Dosya varsa upload et
            let uploaded;
            if (fileList && fileList.length > 0) {
                uploaded = await uploadToTebi(fileList); // ✅ FileList verebilirsin
            }

            // Firestore'a kaydet
            const uid = auth.currentUser?.uid ?? null;
            await addDoc(collection(db, "devices"), {
                title,
                desc,
                imageUrl: uploaded?.url ?? null,
                imageKey: uploaded?.key ?? null,
                ownerId: uid,
                createdAt: serverTimestamp(),
            });

            alert("Kayıt başarılı!");
            setTitle("");
            setDesc("");
            setFileList(null);
        } catch (e: any) {
            alert("Kaydetme hatası: " + e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-xl mx-auto p-6 space-y-4">
            <h1 className="text-xl font-semibold">Cihaz Ekle</h1>

            <input
                className="border rounded px-3 py-2 w-full"
                placeholder="Başlık"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
            />

            <textarea
                className="border rounded px-3 py-2 w-full"
                placeholder="Açıklama"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
            />

            <input type="file" accept="image/*" onChange={onFileChange} />

            <button
                onClick={onSave}
                disabled={loading}
                className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50"
            >
                {loading ? "Yükleniyor..." : "Kaydet"}
            </button>
        </div>
    );
}
