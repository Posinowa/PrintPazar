"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase/firebase";
import {
  collection,
  onSnapshot,
  query,
  where,
  limit,
  type QuerySnapshot,
  type DocumentData,
  Timestamp,
} from "firebase/firestore";
import type { Service } from "@/lib/types";
import ServiceCard from "@/components/kesfet/ServiceCard";

export default function ExplorePage() {
  const [services, setServices] = useState<(Service & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // ROOT: services — sadece onaylanmış hizmetler
    const q = query(
      collection(db, "services"),
      where("approvalStatus", "==", "approved"),
      limit(50) // Daha yönetilebilir bir limit
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot: QuerySnapshot<DocumentData>) => {
        try {
          const servicesData = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data() as Omit<Service, 'id'>,
            // createdAt ve updatedAt alanlarını kontrol et
            createdAt: doc.data().createdAt || Timestamp.now(),
            updatedAt: doc.data().updatedAt || Timestamp.now(),
          }));
          
          setServices(servicesData);
          setLoading(false);
        } catch (err) {
          console.error("Hizmetler yüklenirken hata:", err);
          setError("Hizmetler yüklenirken bir hata oluştu");
          setLoading(false);
        }
      },
      (error) => {
        console.error("Firestore dinleme hatası:", error);
        setError("Hizmetler yüklenirken bir hata oluştu");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold mb-6">Hizmetleri Keşfet</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse bg-slate-100 rounded-2xl h-80"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold mb-6">Hizmetleri Keşfet</h1>
        <div className="text-red-500 p-4 bg-red-50 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-6">Hizmetleri Keşfet</h1>
      
      {services.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-500">Henüz hiç hizmet bulunmuyor.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      )}
    </div>
  );
}
