// src/pages/kesfet/[id].tsx
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase/firebase'

interface Product {
    id: string
    name: string
    description: string
    price: number
    imageUrl: string
    category: string
    sellerId: string
}

export default function ProductDetailPage() {
    const router = useRouter()
    const { id } = router.query
    const [product, setProduct] = useState<Product | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!id) return

        const fetchProduct = async () => {
            const docRef = doc(db, 'products', String(id))
            const docSnap = await getDoc(docRef)

            if (docSnap.exists()) {
                setProduct({ id: docSnap.id, ...docSnap.data() } as Product)
            }
            setLoading(false)
        }

        fetchProduct()
    }, [id])

    if (loading) return <p className="p-6">Yükleniyor...</p>
    if (!product) return <p className="p-6">Ürün bulunamadı.</p>

    return (
        <div className="p-6 max-w-3xl mx-auto">
            <img src={product.imageUrl} alt={product.name} className="w-full h-72 object-cover rounded-lg mb-4" />
            <h1 className="text-2xl font-bold mb-2">{product.name}</h1>
            <p className="text-lg text-green-700 font-semibold mb-2">{product.price} TL</p>
            <p className="text-gray-700 mb-4">{product.description}</p>
            <p className="text-sm text-gray-500">Kategori: {product.category}</p>

            {/* Satıcıya git linki */}
            <div className="mt-4">
                <p className="text-sm">
                    Satıcı profiline git:{' '}
                    <a
                        href={`/profile/${product.sellerId}`}
                        className="text-blue-600 underline"
                    >
                        Görüntüle
                    </a>
                </p>
            </div>
        </div>
    )
}
