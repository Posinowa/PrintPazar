import { useEffect, useState } from "react";
import { db } from "@/lib/firebase/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import ProductCard from "@/components/keşfet/ProductCard";
import type { Product } from "@/types/product"; // <- senin dosyan; yolu sende farklıysa düzelt

const categories = ["Tümü", "Figür", "Anahtarlık", "Dekoratif"];

export default function ExplorePage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [filtered, setFiltered] = useState<Product[]>([]);
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("Tümü");

    useEffect(() => {
        (async () => {
            // eğer onay mantığın varsa:
            // const ref = query(collection(db, "products"), where("status", "==", "active"));
            const ref = collection(db, "products");
            const snap = await getDocs(ref);

            const items = snap.docs.map((d) => {
                const data = d.data() as any;
                const images: string[] = Array.isArray(data.images)
                    ? data.images
                    : (data.media?.map((m: any) => m?.url).filter(Boolean) as string[]) // media->images fallback
                    || (data.imageUrl ? [data.imageUrl] : []);

                const product: Product = {
                    id: d.id,
                    title: data.title ?? "",
                    description: data.description ?? "",
                    price: Number(data.price ?? 0),
                    category: data.category ?? "Tümü",
                    sellerId: data.sellerId ?? "",
                    sellerName: data.sellerName ?? "",
                    images,                                   // <—
                    modelFile: data.modelFile ?? undefined,
                    status: data.status ?? "active",
                    createdAt: (data.createdAt as any) ?? new Date(),
                    updatedAt: (data.updatedAt as any) ?? new Date(),
                };
                return product;
            });

            setProducts(items);
            setFiltered(items);
        })();
    }, []);

    useEffect(() => {
        let result = [...products];
        if (selectedCategory !== "Tümü") {
            result = result.filter((p) => p.category === selectedCategory);
        }
        if (search.trim() !== "") {
            const s = search.toLowerCase();
            result = result.filter((p) => p.title.toLowerCase().includes(s));
        }
        setFiltered(result);
    }, [search, selectedCategory, products]);

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <h1 className="text-2xl font-bold mb-4">Keşfet</h1>

            <input
                type="text"
                placeholder="Ürün adıyla ara..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border p-2 rounded mb-4"
            />

            <div className="flex flex-wrap gap-2 mb-6">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        className={`px-4 py-2 rounded-full text-sm border ${selectedCategory === cat ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                            }`}
                        onClick={() => setSelectedCategory(cat)}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filtered.length === 0 ? (
                    <p className="text-gray-500 col-span-full">Ürün bulunamadı.</p>
                ) : (
                    filtered.map((product) => <ProductCard key={product.id} product={product} />)
                )}
            </div>
        </div>
    );
}
