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

// 🔗 Firestore
import {
    collection,
    getCountFromServer,
    getDocs,
    query,
    where,
    Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

type SellerStats = {
    activeProducts: number;
    pendingOrders: number;
    monthlyRevenue: number;
};

export default function SellerPage() {
    const { user, loading, logout } = useAuth();
    const router = useRouter();
    const [active, setActive] = useState<SellerTab>("overview");
    const [stats, setStats] = useState<SellerStats>({
        activeProducts: 0,
        pendingOrders: 0,
        monthlyRevenue: 0,
    });

    // Guard
    useEffect(() => {
        if (!loading) {
            if (!user) router.replace("/auth/Login");
            else if (user.role !== "seller") router.replace("/");
        }
    }, [user, loading, router]);

    // URL sync
    useEffect(() => {
        const q = (router.query.tab as SellerTab) || "overview";
        const allowed: SellerTab[] = [
            "overview",
            "products",
            "create",
            "sales",
            "settings",
        ];
        if (allowed.includes(q)) setActive(q);
    }, [router.query.tab]);

    const switchTab = (tab: SellerTab) => {
        setActive(tab);
        router.replace(
            { pathname: router.pathname, query: { tab } },
            undefined,
            { shallow: true }
        );
    };

    const displayName = useMemo(
        () =>
            user?.displayName ||
            user?.email?.split("@")[0] ||
            "Satıcı",
        [user]
    );
    const avatarUrl =
        (user as any)?.profile?.avatar ||
        (user as any)?.photoURL ||
        undefined;

    // 🔢 Firestore'dan istatistikleri al
    useEffect(() => {
        // Kullanıcı bilgisi veya UID hazır değilse çalıştırma
        if (loading || !user?.uid) return;

        const run = async () => {
            const uid = user.uid;

            try {
                // Aktif ürün sayısı
                const productsQ = query(
                    collection(db, "products"),
                    where("sellerUID", "==", uid),
                    where("status", "==", "published")
                );
                const productsCountSnap = await getCountFromServer(productsQ);
                const activeProducts = productsCountSnap.data().count;

                // Bekleyen sipariş sayısı
                const pendingQ = query(
                    collection(db, "orders"),
                    where("sellerUID", "==", uid),
                    where("status", "==", "pending")
                );
                const pendingCountSnap = await getCountFromServer(pendingQ);
                const pendingOrders = pendingCountSnap.data().count;

                // Son 30 gün geliri
                const since = Timestamp.fromDate(
                    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
                );
                const revenueQ = query(
                    collection(db, "orders"),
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
            } catch (err) {
                console.error("İstatistikler alınırken hata:", err);
            }
        };

        run();
    }, [loading, user?.uid]);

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
            onAvatarUpload={async () => {
                /* TODO: Storage upload */
            }}
        >
            {active === "overview" && (
                <OverviewPanel
                    displayName={displayName}
                    onCreate={() => switchTab("create")}
                    stats={stats}
                />
            )}
            {active === "products" && <ProductsPanel />}
            {active === "create" && (
                <CreateProductPanel onCreated={() => switchTab("products")} />
            )}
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
