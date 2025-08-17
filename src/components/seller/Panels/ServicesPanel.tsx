"use client";

import { useState, useEffect } from "react";
import { 
  collection, 
  query, 
  where, 
  limit, 
  getDocs,
  DocumentData,
  Timestamp
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase/firebase";
import { onAuthStateChanged } from "firebase/auth";
import type { Service, DeviceDoc } from "@/lib/types";

type DeviceStatus = 'available' | 'in_use' | 'maintenance' | 'unavailable';

type Status = "approved" | "pending" | "rejected";

// Helper to convert Firestore timestamp to Date
const toDate = (value: unknown): Date => {
  if (value && typeof value === 'object' && 'toDate' in value) {
    return (value as { toDate: () => Date }).toDate();
  }
  if (value instanceof Date) return value;
  return new Date();
};

interface ServiceWithDevices extends Omit<Service, 'createdAt' | 'updatedAt' | 'approvalStatus'> {
  id: string;
  status: Status;
  devices: DeviceDoc[];
  createdAt: Date;
  updatedAt: Date;
  rejectReason?: string;
}

export default function ServicesPanel() {
  const [items, setItems] = useState<ServiceWithDevices[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    const loadData = async (userId: string) => {
      try {
        setLoading(true);
        
        // 1. Kullanıcının hizmetlerini çek
        const servicesRef = collection(db, "services");
        const servicesQuery = query(
          servicesRef, 
          where("ownerId", "==", userId), 
          limit(50)
        );

        // 2. Tek seferlik veri çekme işlemi
        const servicesSnap = await getDocs(servicesQuery);
        const servicesData = servicesSnap.docs.map(doc => {
          const data = doc.data() as Service;
          return {
            id: doc.id,
            ...data,
            status: (data.approvalStatus || 'pending') as Status,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
            devices: [] as DeviceDoc[]
          } as ServiceWithDevices;
        });

        // 3. Her hizmet için cihazları çek
        const servicesWithDevices = await Promise.all(
          servicesData.map(async (service) => {
            const devicesRef = collection(db, "devices");
            const devicesQuery = query(
              devicesRef,
              where("serviceId", "==", service.id),
              limit(50)
            );
            
            const devicesSnap = await getDocs(devicesQuery);
            const devices = devicesSnap.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
            } as DeviceDoc));
            
            // Explicitly type the return value
            const serviceWithDevices: ServiceWithDevices = {
              ...service,
              devices,
              status: service.status,
              createdAt: service.createdAt,
              updatedAt: service.updatedAt
            };
            
            return serviceWithDevices;
          })
        );

        if (isMounted) {
          setItems(servicesWithDevices);
          setLoading(false);
        }
      } catch (error) {
        console.error("Veri yüklenirken hata:", error);
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // Auth state değişikliğini dinle
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        loadData(user.uid);
      } else {
        setItems([]);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      unsubAuth();
    };
  }, []);

  const getStatusBadge = (status: Status, rejectReason?: string) => {
    const base = "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium";
    if (status === "approved") {
      return <span className={`${base} bg-green-100 text-green-700`}>Yayında</span>;
    }
    if (status === "pending") {
      return <span className={`${base} bg-yellow-100 text-yellow-800`}>Onay bekliyor</span>;
    }
    return (
      <span
        className={`${base} bg-red-100 text-red-700`}
        title={rejectReason ? `Gerekçe: ${rejectReason}` : undefined}
      >
        Reddedildi
      </span>
    );
  };

  const hasPending = items.some((i) => i.status === "pending");

  if (loading) {
    return <div className="p-4 text-sm text-slate-500">Yükleniyor...</div>;
  }

  const getDeviceStatusBadge = (status: DeviceStatus) => {
    const base = "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium";
    const statusMap: Record<DeviceStatus, { text: string; className: string }> = {
      'available': { text: 'Müsait', className: 'bg-green-100 text-green-700' },
      'in_use': { text: 'Kullanımda', className: 'bg-blue-100 text-blue-700' },
      'maintenance': { text: 'Bakımda', className: 'bg-yellow-100 text-yellow-700' },
      'unavailable': { text: 'Müsait Değil', className: 'bg-gray-100 text-gray-700' }
    };

    const statusInfo = statusMap[status] || { text: 'Bilinmiyor', className: 'bg-gray-100 text-gray-700' };
    return <span className={`${base} ${statusInfo.className}`}>{statusInfo.text}</span>;
  };

  return (
    <div className="space-y-6">
      {hasPending && (
        <div className="text-sm bg-yellow-50 border border-yellow-200 text-yellow-800 rounded p-2">
          Onay bekleyen hizmetlerin var. Onaylanınca Keşfet'e düşecek.
        </div>
      )}

      <div className="space-y-6">
        {items.map((service) => {
          // Ensure we have valid dates
          const createdAt = service.createdAt instanceof Date ? service.createdAt : new Date();
          const updatedAt = service.updatedAt instanceof Date ? service.updatedAt : new Date();
          
          return (
            <div key={service.id} className="border rounded-lg overflow-hidden">
              {/* Hizmet Başlık ve Durum */}
              <div className="bg-gray-50 p-3 border-b flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{service.title}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-gray-600 text-sm">
                      {service.price} ₺ / {service.priceType === 'hourly' ? 'saat' : 'adet'}
                    </span>
                    {getStatusBadge(service.status, service.rejectReason)}
                  </div>
                </div>
                <div className="text-sm text-gray-500">
                  {service.devices?.length || 0} cihaz
                </div>
              </div>

              {/* Hizmet Açıklaması */}
              <div className="p-3">
                <p className="text-gray-700">{service.description}</p>
                
                {/* Cihaz Listesi */}
                {service.devices && service.devices.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <h4 className="font-medium text-sm text-gray-700">Bağlı Cihazlar:</h4>
                    <div className="space-y-2">
                      {service.devices.map(device => {
                        // Ensure device has required fields with proper typing
                        const deviceName = device?.name || 'İsimsiz Cihaz';
                        const deviceStatus: DeviceStatus = (
                          device?.status && 
                          ['available', 'in_use', 'maintenance', 'unavailable'].includes(device.status)
                        ) ? device.status as DeviceStatus : 'available';
                        
                        return (
                          <div key={device.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                            {device.photoUrl && (
                              <img 
                                src={device.photoUrl} 
                                alt={deviceName}
                                className="w-12 h-12 object-cover rounded"
                                onError={(e) => {
                                  // Fallback if image fails to load
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                }}
                              />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-medium truncate">{deviceName}</span>
                                {getDeviceStatusBadge(deviceStatus)}
                              </div>
                              {device.description && (
                                <p className="text-xs text-gray-500 truncate">{device.description}</p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                
                {/* Hizmet Tarih Bilgileri */}
                <div className="mt-4 pt-2 border-t text-xs text-gray-500">
                  <span>Oluşturulma: {createdAt.toLocaleDateString('tr-TR')}</span>
                  <span className="mx-2">•</span>
                  <span>Son Güncelleme: {updatedAt.toLocaleDateString('tr-TR')}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {!loading && items.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">Henüz hiç hizmet eklenmemiş.</p>
          <p className="text-sm text-gray-400 mt-1">
            Yeni bir hizmet eklemek için "Hizmet Ekle" butonunu kullanın.
          </p>
        </div>
      )}
    </div>
  );
}
