// src/pages/profile/[id].tsx
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { doc, getDoc, collection, getDocs } from 'firebase/firestore'
import { db } from '@/lib/firebase/firebase'

export default function PublicProfilePage() {
  const { id } = useRouter().query
  const [user, setUser] = useState<any>(null)
  const [portfolio, setPortfolio] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    const run = async () => {
      // ✅ public profil: /users/{uid}/profile
      const profRef = doc(db, 'users', String(id), 'profile')
      const profSnap = await getDoc(profRef)

      if (profSnap.exists() && profSnap.data().role === 'seller') {
        setUser(profSnap.data())
        // ✅ portfolyo: /users/{uid}/portfolio/*
        const portSnap = await getDocs(collection(db, 'users', String(id), 'portfolio'))
        setPortfolio(portSnap.docs.map(d => (d.data() as any).url).filter(Boolean))
      }
      setLoading(false)
    }
    run()
  }, [id])

  if (loading) return <p className="p-6">Yükleniyor...</p>
  if (!user) return <p className="p-6">Satıcı bulunamadı.</p>

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-2">{user.name || 'Satıcı'}</h1>
      {user.email && <p className="text-gray-600 mb-4">Email: {user.email}</p>}
      <div className="grid grid-cols-2 gap-4">
        {portfolio.map((url, i) => (
          <img key={i} src={url} alt={`portfolio-${i}`} className="rounded w-full h-48 object-cover" />
        ))}
      </div>
    </div>
  )
}
