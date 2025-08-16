import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';
import Image from "next/image";
import type { Product } from '@/lib/types';

export default function ProductDetailPage() {
  const router = useRouter();
  const { id } = router.query as { id?: string };
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async ()=>{
      const ref = doc(db, 'products', id);
      const snap = await getDoc(ref);
      setProduct(snap.exists() ? ({ id: snap.id, ...(snap.data() as any) } as Product) : null);
      setLoading(false);
    })();
  }, [id]);

  if (loading) return <p className="p-6">Yükleniyor...</p>;
  if (!product) return <p className="p-6">Ürün bulunamadı.</p>;

  const img = product.images?.[0] || "/placeholder.png";

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="relative w-full h-72">
        <Image src={img} alt={product.title} fill className="object-cover rounded-lg" />
      </div>
      <h1 className="text-2xl font-bold mb-2 mt-4">{product.title}</h1>
      <p className="text-lg text-green-700 font-semibold mb-2">{product.price} TL</p>
      <p className="text-gray-700 mb-4">{product.description}</p>
      <p className="text-sm text-gray-500">Kategori: {product.category}</p>

      <div className="mt-4 text-sm">
        Satıcı profiline git:{" "}
        <a href={`/profile/${product.sellerUID}`} className="text-blue-600 underline">Görüntüle</a>
      </div>
    </div>
  );
}
