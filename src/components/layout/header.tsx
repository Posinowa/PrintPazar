import Link from 'next/link';
import { useRouter } from "next/router";
import { User as UserIcon } from "@deemlol/next-icons";
import { useAuth } from "@/hooks/useAuth";

export default function Header() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const isEmailVerifyPage = router.pathname === "/verify_email";


    if (loading) return null; // kullanıcı durumu belli olmadan gösterme

    const handleProfileClick = () => {
        if (user?.role === "buyer") {
            router.push("/profile/buyer");
        } else if (user?.role === "seller") {
            router.push("/profile/seller");
        }
    };


    return (
        <header className="flex justify-around items-center px-6 py-4 bg-white shadow">
            <div className="text-2xl font-bold text-blue-700 flex items-center gap-2">
                <Link href="/">
                    <img src="/images/logo/printpazar_header_logo.png" alt="PrintPazar" className="h-14 w-auto" />
                </Link>
            </div>
            <nav className="flex items-center gap-6 text-slate-700 font-medium">
                <Link href="/kesfet">keşfet</Link>
                {!user ? (
                    <>
                        <Link
                            href="/auth/Register"
                            className="bg-orange-500 text-white px-4 py-2 rounded-md hover:bg-orange-600"
                        >
                            Hemen Başla
                        </Link>
                    </>
                ) : (
                    <button
                        onClick={handleProfileClick}
                        className="flex items-center bg-gray-100 hover:bg-gray-200 rounded-full p-2"
                        title="Profil"
                    >
                        <UserIcon size={28} color="#2563eb" />
                    </button>
                )}
            </nav>
        </header>
    );
}
