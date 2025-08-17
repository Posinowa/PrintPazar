// src/pages/profile/seller.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/hooks/useAuth";

import SellerLayout from "@/components/seller/SellerLayout";
import type { SellerTab } from "@/components/seller/Sidebar";
import OverviewPanel from "@/components/seller/Panels/OverviewPanel";
import ServicesPanel from "@/components/seller/Panels/ServicesPanel";
import CreateServicePanel from "@/components/seller/Panels/CreateServicePanel";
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
  limit,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase/firebase";

type SellerStats = {
  activeServices: number;
  pendingOrders: number;
  monthlyRevenue: number;
};

const ALLOWED_TABS: SellerTab[] = ["overview", "services", "create", "sales", "settings"];

// Eğer siparişler top-level /orders koleksiyonundaysa true bırak.
// users/{uid}/orders altındaysa false yap.
const USE_TOPLEVEL_ORDERS = true;

export default function SellerPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const [active, setActive] = useState<SellerTab>("overview");
  const [stats, setStats] = useState<SellerStats>({
    activeServices: 0,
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
        // SERVICES: services koleksiyonunda ownerId'ye göre filtre
        const ref = collection(db, "services");
        const q = query(ref, where("ownerId", "==", user.uid), limit(500));
        const servicesCountSnap = await getDocs(q);
        const activeServices = servicesCountSnap.docs.length;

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

        setStats({ activeServices, pendingOrders, monthlyRevenue });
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
          stats={{
            activeServices: stats.activeServices,
            pendingOrders: stats.pendingOrders,
            monthlyRevenue: stats.monthlyRevenue
          }}
        />
      )}

      {active === "services" && <ServicesPanel />}

      {active === "create" && <CreateServicePanel />}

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
