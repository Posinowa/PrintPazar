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

/** ── Product (ROOT: /products/{productId}) ─────────────────────────────── */
export type ProductStatus = "pending" | "published" | "rejected";

export interface Product {
  title: string;
  description?: string;
  price: number;
  category: string;
  images: string[]; // Tebi public URLs
  storage?: { provider: "tebi"; bucket?: string; key: string }[];
  sellerUID: string;
  sellerName?: string;
  status: ProductStatus;
  createdAt: ServerTimestamp;
  updatedAt: ServerTimestamp;
  approvedAt?: ServerTimestamp;
  approvedBy?: string;
  rejectedAt?: ServerTimestamp;
  rejectReason?: string;
}
export type ProductDoc = WithId<Product>;

export type ProductCreate = Omit<Product, "createdAt" | "updatedAt"> & {
  createdAt?: ServerTimestamp;
  updatedAt?: ServerTimestamp;
};
export type ProductUpdate = Partial<Product> & { updatedAt: ServerTimestamp };

export type ProductListItem = Omit<ProductDoc, "createdAt" | "updatedAt"> & {
  createdAt?: Date | Timestamp;
  updatedAt?: Date | Timestamp;
};

/** ── Device (ROOT: /devices/{deviceId}) ────────────────────────────────── */
export interface DeviceSpecs {
  brand?: string;
  model?: string;
  serial?: string;
}
export interface Device {
  title: string;
  shortDesc: string;
  coverUrl: string;
  coverKey: string;
  city: string;
  district?: string;
  category: string;
  tags: string[];
  specs: DeviceSpecs;
  ownerUID: string;
  status: DeviceStatus;
  createdAt: ServerTimestamp;
  updatedAt: ServerTimestamp;
  views: number;
}
export interface DevicePrivateInfo {
  price: number;
  sellerPhone: string;
  whatsappLink?: string;
  contactNote?: string;
}
export type DeviceDoc = WithId<Device>;

/** ── Favorites (ROOT: /favorites/{favId}) ──────────────────────────────── */
export type FavoriteTargetType = "device" | "product" | "seller" | "portfolio";
export interface Favorite {
  userUID: string;
  targetType: FavoriteTargetType;
  targetId: string;
  createdAt: ServerTimestamp;
}
export type FavoriteDoc = WithId<Favorite>;

/** ── Orders & Sales (ROOT) ─────────────────────────────────────────────── */
export interface Order {
  buyerUID: string;
  sellerUID: string;
  productId?: string;
  deviceId?: string;
  status: OrderStatus;
  createdAt: ServerTimestamp;
  notes?: string;
}
export type OrderDoc = WithId<Order>;
export type Sale = Order;
export type SaleDoc = WithId<Sale>;

/** ── Reports (ROOT: /reports/{reportId}) ───────────────────────────────── */
export interface Report {
  type: "device" | "seller" | "product" | "portfolio";
  targetId: string;
  reason: string;
  reporterUID: string;
  createdAt: ServerTimestamp;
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
    role: Role
  ) => Promise<{ user: FirebaseUser; emailSent: boolean; emailError?: string }>;
  logout: () => Promise<void>;
}
