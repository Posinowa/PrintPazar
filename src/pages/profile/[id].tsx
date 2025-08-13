// src/pages/profile/[id].tsx
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'

export default function PublicProfilePage() {
    const { id } = useRouter().query
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!id) return

        const fetchUser = async () => {
            const docRef = doc(db, 'users', String(id))
            const docSnap = await getDoc(docRef)

            if (docSnap.exists() && docSnap.data().role === 'seller') {
                setUser(docSnap.data())
            }

            setLoading(false)
        }

        fetchUser()
    }, [id])

    if (loading) return <p className="p-6">Yükleniyor...</p>
    if (!user) return <p className="p-6">Satıcı bulunamadı.</p>

    return (
        <div className="p-6 max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold mb-2">{user.name || 'Satıcı'}</h1>
            <p className="text-gray-600 mb-4">Email: {user.email}</p>

            {/* Portfolyo görselleri */}
            <div className="grid grid-cols-2 gap-4">
                {user.portfolioImages?.map((url: string, idx: number) => (
                    <img
                        key={idx}
                        src={url}
                        alt={`portfolio-${idx}`}
                        className="rounded w-full h-48 object-cover"
                    />
                ))}
            </div>
        </div>
    )
}
