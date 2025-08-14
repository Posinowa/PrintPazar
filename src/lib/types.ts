// src/types/models.ts
import type { Timestamp } from "firebase/firestore";

/** ---- Ortak türler ---- */
export type Role = "buyer" | "seller";
export type OrderStatus = "new" | "in_progress" | "done" | "canceled";
export type DeviceStatus = "active" | "hidden";

/** ---- User ---- */
export interface UserCore {
  displayName: string;
  email: string;
  role: Role;
  photoURL?: string;
  createdAt: Timestamp;
}

export interface UserProfile {
  role: Role;
  displayName?: string;   // public göstermek istersen
  phone?: string;
  phoneVerified: boolean;
  city?: string;
  bio?: string;
  about?: string;
  workingHours?: string;
  portfolioCount?: number; // CF ile artan sayaç
}

/** ---- Portfolio ---- */
export interface PortfolioItem {
  title?: string;
  imageUrl: string;        // Tebi public URL
  imageKey: string;        // users/{uid}/portfolio/{itemId}.jpg
  createdAt: Timestamp;
  tags?: string[];
}

/** ---- Device (eski "product") ---- */
export interface DeviceSpecs {
  brand?: string;
  model?: string;
  serial?: string;
}

export interface Device {
  title: string;
  shortDesc: string;
  coverUrl: string;        // Tebi URL
  coverKey: string;        // users/{uid}/devices/{deviceId}/cover.jpg
  city: string;
  district?: string;
  category: string;
  tags: string[];
  specs: DeviceSpecs;
  ownerUID: string;        // = uid
  status: DeviceStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  views: number;
}

export interface DevicePrivateInfo {
  price: number;
  sellerPhone: string;
  whatsappLink?: string;
  contactNote?: string;
}

/** ---- Favorites ---- */
export interface Favorite {
  createdAt: Timestamp;
}

/** ---- Orders & Sales ---- */
export interface Order {
  buyerUID: string;   // = uid (buyer)
  sellerUID: string;
  deviceId: string;
  status: OrderStatus;
  createdAt: Timestamp;
  notes?: string;
}

// Seller tarafındaki mirror
export type Sale = Order;

/** ---- Reports ---- */
export interface Report {
  type: "device" | "seller";
  targetId: string;
  reason: string;
  createdAt: Timestamp;
}

/** ---- Küçük yardımcı tipler ---- */
export type WithId<T> = T & { id: string };              // doc.id eklemek için
export type PartialExcept<T, K extends keyof T> =
  Partial<T> & Pick<T, K>; // bazı alanlar zorunlu, diğerleri opsiyonel
