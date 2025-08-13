// src/components/keşfet/ProductCard.tsx
import Image from "next/image";
import type { Product } from "@/types/product";

export default function ProductCard({ product }: { product: Product }) {
    const img = product.images?.[0] || "/placeholder.png";
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="relative w-full aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
                <Image src={img} alt={product.title} fill className="object-cover"
                    sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 25vw" />
            </div>
            <div className="mt-3 flex items-start justify-between">
                <div>
                    <div className="font-semibold line-clamp-1">{product.title}</div>
                    <div className="text-sm text-slate-500">{product.category}</div>
                </div>
                <div className="text-right font-bold">₺{Number(product.price).toLocaleString("tr-TR")}</div>
            </div>
        </div>
    );
}
