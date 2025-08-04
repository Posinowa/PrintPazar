import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/hooks/useAuth";

export default function SellerProfile() {
    const { user, loading, logout } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading) {
            if (!user) {
                router.replace("/auth/Login");
            } else if (user.role !== "seller") {
                router.replace("/");
            }
        }
    }, [user, loading, router]);

    const handleLogout = async () => {
        await logout();
        router.replace("/auth/Register");
    };

    if (loading || !user || user.role !== "seller") return null;

    return (
        <div className="flex flex-col items-center justify-center min-h-screen">
            <h1 className="text-2xl font-bold mb-4">Satıcı Profili</h1>
            <p>Merhaba, {user.displayName} 👋</p>

            <button
                onClick={handleLogout}
                className="mt-6 bg-red-500 text-white px-6 py-2 rounded-md hover:bg-red-600"
            >
                Çıkış Yap
            </button>
        </div>
    );
}
