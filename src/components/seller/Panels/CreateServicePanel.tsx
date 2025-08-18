"use client";

import { useState } from "react";
import { uploadToTebi } from "@/lib/uploadToTebi";
import { db, auth } from "@/lib/firebase/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

export default function CreateServicePanel() {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState<number | "">("");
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
      const up = await uploadToTebi(file, uid);

      // 2) Hizmeti ROOT/services'a kaydet
      const serviceRef = await addDoc(collection(db, "services"), {
        title,
        description,
        price: Number(price),
        priceType: 'per_item', // Varsayılan olarak 'adet' seçili
        imageUrl: up.url,
        ownerId: uid,
        approvalStatus: "pending" as const,
        category: '', // Kullanıcıdan alınabilir
        tags: [],     // Kullanıcıdan alınabilir
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // 3) Varsayılan cihaz oluştur
      await addDoc(collection(db, "devices"), {
        name: title, // Hizmet adını kullan
        serviceId: serviceRef.id,
        photoUrl: up.url, // Aynı resmi kullan
        description: `${title} hizmeti için varsayılan cihaz`,
        status: 'available',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // 4) Formu sıfırla
      setTitle("");
      setPrice("");
      setDescription("");
      setFile(null);
      
      alert("Hizmet ve varsayılan cihaz oluşturuldu. Hizmet onaydan sonra yayınlanacak.");
    } catch (e: any) {
      console.error("Hizmet oluşturma hatası:", e);
      alert(e?.message || "Hizmet oluşturulurken bir hata oluştu");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-4 space-y-3 max-w-2xl">
      <h2 className="text-xl font-semibold mb-4">Yeni Hizmet Ekle</h2>
      
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Hizmet Başlığı</label>
        <input 
          className="border rounded px-3 py-2 w-full" 
          placeholder="Ör: 3D Yazıcı ile Prototip Üretimi" 
          value={title} 
          onChange={(e) => setTitle(e.target.value)} 
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Fiyat (₺)</label>
        <input
          className="border rounded px-3 py-2 w-full"
          placeholder="Ör: 500"
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value === "" ? "" : Number(e.target.value))}
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Açıklama</label>
        <textarea 
          className="border rounded px-3 py-2 w-full h-32" 
          placeholder="Hizmetinizi detaylı bir şekilde anlatın..." 
          value={description} 
          onChange={(e) => setDescription(e.target.value)} 
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Görsel</label>
        <input 
          type="file" 
          accept="image/*" 
          onChange={(e) => setFile(e.target.files?.[0] || null)} 
          className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-md file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            hover:file:bg-blue-100"
        />
      </div>

      <button 
        onClick={onCreate} 
        disabled={busy} 
        className="px-6 py-2 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
      >
        {busy ? "Kaydediliyor..." : "Hizmeti Oluştur"}
      </button>
      
      <p className="text-sm text-slate-600 mt-4">
        <span className="font-medium">Not:</span> Hizmetler önce <b>onay</b> sürecine alınır. Onaylandıktan sonra Keşfet'te görünür hale gelecektir.
      </p>
    </div>
  );
}
