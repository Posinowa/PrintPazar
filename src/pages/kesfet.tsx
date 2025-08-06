// pages/explore.tsx
import { useEffect, useState } from "react";
import Head from "next/head";
import { Heart, ShoppingCart, Info } from "lucide-react";

// Types
type Product = {
    id: string;
    name: string;
    price: number;
    image: string;
    category: string;
    isNew?: boolean;
    isPopular?: boolean;
};

// Dummy Data
const dummyProducts: Product[] = [
    {
        id: "1",
        name: "Ejderha Figürü",
        price: 149.99,
        image: "/images/products/dragon.jpg",
        category: "Figür",
        isPopular: true,
        isNew: true,
    },
    {
        id: "2",
        name: "Kalemlik",
        price: 89.9,
        image: "/images/products/pen-holder.jpg",
        category: "Ofis",
        isNew: true,
    },
    {
        id: "3",
        name: "Lotus Takı Standı",
        price: 119.0,
        image: "/images/products/lotus-stand.jpg",
        category: "Takı",
    },
    {
        id: "4",
        name: "Bitki Saksısı",
        price: 99.0,
        image: "/images/products/plant-pot.jpg",
        category: "Dekorasyon",
        isPopular: true,
    },
    {
        id: "5",
        name: "Minimal Tablo",
        price: 129.0,
        image: "/images/products/art-frame.jpg",
        category: "Sanat",
    },
    {
        id: "6",
        name: "Kılıç Replika",
        price: 199.0,
        image: "/images/products/sword.jpg",
        category: "Koleksiyon",
        isPopular: true,
    },
];

export default function ExplorePage() {
    const [search, setSearch] = useState("");
    const [liked, setLiked] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const categories = ["Hepsi", ...Array.from(new Set(dummyProducts.map(p => p.category)))];
    const [selectedCategory, setSelectedCategory] = useState("Hepsi");

    const filtered = dummyProducts.filter((p) => {
        const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
        const matchCategory = selectedCategory === "Hepsi" || p.category === selectedCategory;
        return matchSearch && matchCategory;
    });

    const toggleLike = (id: string) => {
        setLiked((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
    };

    useEffect(() => {
        const timer = setTimeout(() => setLoading(false), 800);
        return () => clearTimeout(timer);
    }, []);

    return (
        <>
            <Head>
                <title>Keşfet | PrintPazar</title>
            </Head>

            <main className="min-h-screen bg-gradient-to-br from-[#fdfbfb] to-[#ebedee] px-4 py-12">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-10">
                        <div>
                            <h1 className="text-4xl font-bold text-gray-800">🛒 Keşfet</h1>
                            <p className="text-gray-500">En popüler 3D baskı ürünlerini şimdi keşfet!</p>
                        </div>
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Ürün ara..."
                            className="w-full md:w-96 px-4 py-2 rounded-full border border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div className="flex gap-2 overflow-x-auto pb-3 mb-6">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-4 py-1 text-sm rounded-full whitespace-nowrap border font-medium transition ${selectedCategory === cat
                                        ? "bg-blue-600 text-white"
                                        : "bg-white text-gray-800 hover:bg-gray-200"
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
                        {loading ? (
                            Array.from({ length: 6 }).map((_, i) => (
                                <div key={i} className="h-72 rounded-2xl bg-white/40 backdrop-blur animate-pulse" />
                            ))
                        ) : filtered.length === 0 ? (
                            <p className="text-center col-span-full text-gray-500 text-lg animate-pulse">
                                Ürün bulunamadı.
                            </p>
                        ) : (
                            filtered.map((product) => (
                                <div
                                    key={product.id}
                                    className="relative group bg-white/70 backdrop-blur-md shadow-xl rounded-2xl overflow-hidden transition hover:scale-[1.02]"
                                >
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        className="w-full h-52 object-cover group-hover:scale-105 transition duration-500"
                                    />

                                    <div className="absolute top-4 left-4 space-x-2 flex">
                                        {product.isNew && (
                                            <span className="bg-green-500 text-white text-xs px-3 py-1 rounded-full">Yeni</span>
                                        )}
                                        {product.isPopular && (
                                            <span className="bg-yellow-400 text-white text-xs px-3 py-1 rounded-full">Popüler</span>
                                        )}
                                    </div>

                                    <button
                                        onClick={() => toggleLike(product.id)}
                                        title="Beğen"
                                        className="absolute top-4 right-4 bg-white p-2 rounded-full shadow hover:scale-110 transition"
                                    >
                                        <Heart
                                            size={18}
                                            className={
                                                liked.includes(product.id)
                                                    ? "text-red-500 fill-red-500"
                                                    : "text-gray-400"
                                            }
                                        />
                                    </button>

                                    <div className="p-5 flex flex-col gap-2">
                                        <h2 className="text-lg font-semibold text-gray-800">{product.name}</h2>
                                        <p className="text-sm text-gray-500">{product.category}</p>
                                        <div className="flex justify-between items-center mt-2">
                                            <span className="text-blue-600 font-bold text-lg">{product.price}₺</span>
                                            <div className="flex gap-2">
                                                <button className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-full text-sm flex items-center gap-1">
                                                    <ShoppingCart size={16} />
                                                    Sepet
                                                </button>
                                                <button className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-2 py-1 rounded-full text-sm">
                                                    <Info size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </main>
        </>
    );
}