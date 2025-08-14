import { useEffect, useState } from "react";
import Image from "next/image";
import { collection, deleteDoc, doc, getDocs, query, where } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "@/lib/firebase/firebase";

export interface ProductItem {
    id: string;
    name: string;
    price: number;
    status: string;
    imageUrl?: string;
    media?: { url: string; key?: string; type?: string }[];
}

export default function ProductsPanel() {
    const [items, setItems] = useState<ProductItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            const uid = getAuth().currentUser?.uid;
            if (!uid) { setLoading(false); return; }

            const q = query(collection(db, "products"), where("sellerId", "==", uid));
            const snap = await getDocs(q);
            const list = snap.docs.map((d) => {
                const data = d.data() as any;
                const imageUrl = data.imageUrl ?? data?.media?.[0]?.url ?? "";
                return {
                    id: d.id,
                    name: data.name ?? "",
                    price: Number(data.price ?? 0),
                    status: data.status ?? "Taslak",
                    imageUrl,
                    media: data.media ?? [],
                } as ProductItem;
            });
            setItems(list);
            setLoading(false);
        })();
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm("Bu ürünü silmek istiyor musun?")) return;
        await deleteDoc(doc(db, "products", id));
        setItems((prev) => prev.filter((p) => p.id !== id));
        // Tebi dosyasını da silmek istersen media[0].key ile API route'ta DeleteObject çağır.
    };

    if (loading) return <div>Yükleniyor...</div>;

    if (items.length === 0) {
        return (
            <div>
                <h2 className="mb-4 text-xl font-semibold text-[#1E293B]">Ürünlerim</h2>
                <div className="text-slate-500">Hiç ürün bulunamadı.</div>
            </div>
        );
    }

    return (
        <div>
            <h2 className="mb-4 text-xl font-semibold text-[#1E293B]">Ürünlerim</h2>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {items.map((p) => (
                    <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="relative h-32 w-full overflow-hidden rounded-xl bg-slate-100">
                            {p.imageUrl ? (
                                <Image
                                    src={p.imageUrl}
                                    alt={p.name}
                                    fill
                                    className="object-cover"
                                    sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 33vw"
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center text-slate-400 text-sm">
                                    Görsel yok
                                </div>
                            )}
                        </div>

                        <div className="mt-3 flex items-start justify-between">
                            <div>
                                <div className="font-semibold">{p.name}</div>
                                <div className="text-sm text-slate-500">{p.status}</div>
                            </div>
                            <div className="text-right font-bold">₺{Number(p.price).toLocaleString("tr-TR")}</div>
                        </div>

                        <div className="mt-3 flex gap-2">
                            <button className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm hover:bg-slate-50">
                                Düzenle
                            </button>
                            <button className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm hover:bg-slate-50">
                                Görüntüle
                            </button>
                            <button
                                onClick={() => handleDelete(p.id)}
                                className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm text-[#EF4444] hover:bg-red-100"
                            >
                                Sil
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
