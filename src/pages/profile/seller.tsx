// src/pages/profile/seller.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/hooks/useAuth";

import SellerLayout from "@/components/seller/SellerLayout";
import type { SellerTab } from "@/components/seller/Sidebar";
import OverviewPanel from "@/components/seller/Panels/OverviewPanel";
import ProductsPanel from "@/components/seller/Panels/ProductsPanel";
import CreateProductPanel from "@/components/seller/Panels/CreateProductPanel";
import SalesPanel from "@/components/seller/Panels/SalesPanel";
import SettingsPanel from "@/components/seller/Panels/SettingsPanel";

// Firestore
import {
  collection,
  collectionGroup,
  getCountFromServer,
  getDocs,
  query,
  where,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase/firebase";

type SellerStats = {
  activeProducts: number;
  pendingOrders: number;
  monthlyRevenue: number;
};

const ALLOWED_TABS: SellerTab[] = ["overview", "products", "create", "sales", "settings"];

// Eğer siparişler top-level /orders koleksiyonundaysa true bırak.
// users/{uid}/orders altındaysa false yap.
const USE_TOPLEVEL_ORDERS = true;

export default function SellerPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const [active, setActive] = useState<SellerTab>("overview");
  const [stats, setStats] = useState<SellerStats>({
    activeProducts: 0,
    pendingOrders: 0,
    monthlyRevenue: 0,
  });

  /** -------- Auth Guard -------- */
  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/auth/Login");
      return;
    }
    if (user.role !== "seller") {
      router.replace("/");
      return;
    }
  }, [loading, user, router]);

  /** -------- URL ↔ Tab senkronizasyonu -------- */
  useEffect(() => {
    const q = (router.query?.tab as SellerTab) || "overview";
    if (ALLOWED_TABS.includes(q)) setActive(q);
  }, [router.query?.tab]);

  const switchTab = (tab: SellerTab) => {
    setActive(tab);
    router.replace(
      { pathname: router.pathname, query: { tab } },
      undefined,
      { shallow: true }
    );
  };

  const displayName = useMemo(
    () => user?.displayName || user?.email?.split("@")[0] || "Satıcı",
    [user]
  );
  const avatarUrl =
    (user as any)?.profile?.avatar || (user as any)?.photoURL || undefined;

  /** -------- Stats (Products / Orders / Revenue) -------- */
  useEffect(() => {
    if (loading || !user?.uid) return;

    const run = async () => {
      const uid = user.uid;

      try {
        // PRODUCTS: users/{uid}/products altında published olanları say
        const productsQ = query(
          collectionGroup(db, "products"),
          where("sellerUID", "==", uid),
          where("status", "==", "published")
        );
        const productsCountSnap = await getCountFromServer(productsQ);
        const activeProducts = productsCountSnap.data().count;

        // ORDERS: pending sayısı
        const ordersBase = USE_TOPLEVEL_ORDERS
          ? collection(db, "orders")
          : collectionGroup(db, "orders");

        const pendingQ = query(
          ordersBase,
          where("sellerUID", "==", uid),
          where("status", "==", "pending")
        );
        const pendingCountSnap = await getCountFromServer(pendingQ);
        const pendingOrders = pendingCountSnap.data().count;

        // REVENUE: son 30 günde paid/shipped/completed
        const since = Timestamp.fromDate(
          new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        );
        const revenueQ = query(
          ordersBase,
          where("sellerUID", "==", uid),
          where("createdAt", ">", since),
          where("status", "in", ["paid", "shipped", "completed"])
        );
        const revenueSnap = await getDocs(revenueQ);
        const monthlyRevenue = revenueSnap.docs.reduce((sum, d) => {
          const data = d.data() as any;
          const total =
            typeof data.total === "number"
              ? data.total
              : Number(data.total) || 0;
          return sum + total;
        }, 0);

        setStats({ activeProducts, pendingOrders, monthlyRevenue });
      } catch (err: any) {
        // Çok alanlı sorgularda Firestore index isteyebilir → konsolda "Create index" linki çıkar
        console.error("Seller stats sorgusunda hata/izin/index gereksinimi:", err?.message || err);
      }
    };

    run();
  }, [loading, user?.uid]);

  // Guard işlemleri bitene kadar içerik göstermeyelim
  if (loading || !user || user.role !== "seller") return null;

  return (
    <SellerLayout
      active={active}
      onChange={switchTab}
      onLogout={async () => {
        await logout();
        router.replace("/auth/Login");
      }}
      displayName={displayName}
      email={user.email || ""}
      avatarUrl={avatarUrl}
      onAvatarUpload={async () => {}}
    >
      {active === "overview" && (
        <OverviewPanel
          displayName={displayName}
          onCreate={() => switchTab("create")}
          stats={stats}
        />
      )}

      {active === "products" && <ProductsPanel />}

      {active === "create" && <CreateProductPanel />}

      {active === "sales" && <SalesPanel />}

      {active === "settings" && (
        <SettingsPanel
          user={{ displayName, email: user.email || "" }}
          avatarUrl={avatarUrl}
          onChangeAvatar={() => switchTab("settings")}
        />
      )}
    </SellerLayout>
  );
}
