// src/components/AuthModal.tsx
import Link from "next/link"
import { useAuthModal } from "@/context/AuthModalContext"
import { Button } from "@/components/ui/button"

export default function AuthModal() {
    const { isOpen, closeModal } = useAuthModal()

    if (!isOpen) return null

    const handleContinueWithoutLogin = () => {
        closeModal();
        sessionStorage.setItem("modal_shown", "true");
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-xl p-6 max-w-sm w-full text-center shadow-lg">
                <h2 className="text-lg font-bold mb-3">Devam Etmek İçin Giriş Yapmalısınız</h2>
                <p className="mb-4 text-gray-600">Bu özelliği kullanabilmek için lütfen giriş yapın ya da kayıt olun.</p>

                <div className="flex justify-center gap-4 mb-4">
                    <Link href="/login">
                        <Button onClick={closeModal}>Giriş Yap</Button>
                    </Link>
                    <Link href="/register">
                        <Button variant="outline" onClick={closeModal}>Kayıt Ol</Button>
                    </Link>
                </div>

                <button
                    className="mt-4 bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
                    onClick={handleContinueWithoutLogin}
                >
                    Giriş yapmadan devam et
                </button>
            </div>
        </div>
    )
}
