import type { Timestamp, FieldValue } from "firebase/firestore";
import type { User as FirebaseUser } from "firebase/auth";

/** ── Ortak yardımcı türler ──────────────────────────────────────────────── */
export type ServerTimestamp = Timestamp | FieldValue;
export type Role = "buyer" | "seller";
export type UserRole = Role;

export type OrderStatus = "new" | "in_progress" | "done" | "canceled";
export type DeviceStatus = "active" | "hidden";

/** Kayıtlara doc.id eklemek için */
export type WithId<T> = T & { id: string };
export type PartialExcept<T, K extends keyof T> = Partial<T> & Pick<T, K>;

/** ── User (ROOT: /users/{uid}) ─────────────────────────────────────────── */
export interface UserCore {
  displayName: string;
  email: string;
  role: Role;
  photoURL?: string;
  phoneNumber?: string;
  phoneVerified: boolean;
  createdAt: ServerTimestamp;
}
export interface UserProfile {
  role: Role;
  displayName?: string;
  phone?: string;
  phoneVerified: boolean;
  city?: string;
  bio?: string;
  about?: string;
  workingHours?: string;
  portfolioCount?: number;
}
export type UserCoreDoc = WithId<UserCore>;
export type UserProfileDoc = WithId<UserProfile>;

/** ── Service (ROOT: /services/{serviceId}) ────────────────────────────── */
export interface Service {
  // Temel Bilgiler
  ownerId: string;           // Hizmet sahibi kullanıcı ID'si
  title: string;             // Hizmet adı (örn: '3D Yazıcı Hizmeti')
  
  // Fiyatlandırma
  price: number;             // Saatlik veya adet ücreti
  priceType: 'hourly' | 'per_item';
  
  // Açıklama ve Görseller
  description: string;       // Detaylı hizmet açıklaması
  imageUrl: string;         // Ana görsel URL'si
  
  // Onay Durumu
  approvalStatus: 'pending' | 'approved' | 'rejected';
  
  // Meta
  category?: string;        // Hizmet kategorisi
  tags?: string[];          // Arama etiketleri
  
  // Zaman Damgaları
  createdAt: ServerTimestamp;
  updatedAt: ServerTimestamp;
}

export type ServiceDoc = WithId<Service>;

export type ServiceCreate = Omit<Service, 'createdAt' | 'updatedAt' | 'approvalStatus'> & {
  createdAt?: ServerTimestamp;
  updatedAt?: ServerTimestamp;
};

export type ServiceUpdate = Partial<Service> & { updatedAt: ServerTimestamp };

/** ── Device (ROOT: /devices/{deviceId}) ────────────────────────────────── */
export interface Device {
  // Temel Bilgiler
  name: string;             // Cihaz adı/modeli (örn: 'Creality Ender 3 V2')
  serviceId: string;        // Bağlı olduğu hizmet ID'si
  
  // Teknik Özellikler
  brand?: string;           // Marka
  model?: string;           // Model
  specs?: Record<string, string>; // Teknik özellikler
  
  // Görsel ve Açıklama
  photoUrl: string;         // Cihaz görseli
  description: string;      // Detaylı açıklama
  
  // Durum ve Konum
  status: 'available' | 'in_use' | 'maintenance' | 'unavailable';
  location?: {
    address: string;
    city: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  
  // Zaman Damgaları
  createdAt: ServerTimestamp;
  updatedAt: ServerTimestamp;
}

export type DeviceDoc = WithId<Device>;

/** ── Portfolio (ROOT: /portfolios/{itemId}) ────────────────────────────── */
export interface PortfolioItem {
  ownerUID: string;
  title?: string;
  imageUrl: string;
  imageKey: string;
  createdAt: ServerTimestamp;
  tags?: string[];
}

export type PortfolioItemDoc = WithId<PortfolioItem>;

/** ── Favorites (ROOT: /favorites/{favId}) ──────────────────────────────── */
export type FavoriteTargetType = 'device' | 'service' | 'seller' | 'portfolio';

export interface Favorite {
  userUID: string;
  targetType: FavoriteTargetType;
  targetId: string;
  createdAt: ServerTimestamp;
}

export type FavoriteDoc = WithId<Favorite>;

/** ── Orders (ROOT: /orders/{orderId}) ──────────────────────────────────── */
export interface Order {
  buyerUID: string;
  sellerUID: string;
  serviceId: string;
  deviceId?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: ServerTimestamp;
  updatedAt: ServerTimestamp;
  notes?: string;
}

export type OrderDoc = WithId<Order>;

/** ── Reports (ROOT: /reports/{reportId}) ──────────────────────────────── */
export type ReportType = 'device' | 'service' | 'seller' | 'portfolio';

export interface Report {
  type: ReportType;
  targetId: string;
  reason: string;
  reporterUID: string;
  createdAt: ServerTimestamp;
  resolved: boolean;
  resolvedAt?: ServerTimestamp;
  resolvedBy?: string;
}

export type ReportDoc = WithId<Report>;

/* ─────────────────────────────────────────────────────────────────────────
   APP TARAFI (useAuth)
─────────────────────────────────────────────────────────────────────────── */
export interface AppUser {
  uid: string;
  id: string;
  email: string;
  emailVerified: boolean;
  phoneNumber?: string;
  phoneVerified: boolean;
  displayName: string;
  role: Role;
  createdAt: Date;
  profile: Partial<UserProfile>;
  photoURL: string | null;
}

export type User = AppUser;

export interface AuthContextType {
  user: AppUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    displayName: string,
    role: Role,
    phoneNumber?: string
  ) => Promise<{ user: FirebaseUser; emailSent: boolean; emailError?: string }>;
  logout: () => Promise<void>;
  verifyPhone: (verificationId: string, code: string) => Promise<boolean>;
  sendPhoneVerification: (phoneNumber: string) => Promise<string>;
}
