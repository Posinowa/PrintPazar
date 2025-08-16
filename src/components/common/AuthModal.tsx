import Link from "next/link"
import { useAuthModal } from "@/context/AuthModalContext"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/router"
import { useEffect } from "react"

export default function AuthModal() {
    const { isOpen, closeModal } = useAuthModal()
    const router = useRouter()

    useEffect(() => {
        if (sessionStorage.getItem("modal_shown") === "true") {
            closeModal()
        }
    }, [closeModal])

    if (!isOpen) return null

    const handleLogin = () => {
        closeModal()
        router.push("/login")
    }

    const handleRegister = () => {
        closeModal()
        router.push("/register")
    }

    const handleClose = () => {
        closeModal()
        sessionStorage.setItem("modal_shown", "true")
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-xl p-6 max-w-sm w-full text-center shadow-lg">
                <h2 className="text-lg font-bold mb-3">Devam Etmek İçin Giriş Yapmalısınız</h2>
                <p className="mb-4 text-gray-600">
                    Bu özelliği kullanabilmek için lütfen giriş yapın ya da kayıt olun.
                </p>

                <div className="flex justify-center gap-4 mb-4">
                    <Button onClick={handleLogin}>Giriş Yap</Button>
                    <Button variant="outline" onClick={handleRegister}>Kayıt Ol</Button>
                </div>

                <button
                    className="mt-4 bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
                    onClick={handleClose}
                >
                    Kapat
                </button>
            </div>
        </div>
    )
}
