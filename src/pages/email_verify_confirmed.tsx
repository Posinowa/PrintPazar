"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { auth } from "@/lib/firebase";

export default function EmailVerifyConfirmed() {
    const router = useRouter();
    const [status, setStatus] = useState<"checking" | "verified" | "failed" | "expired">("checking");

    useEffect(() => {
        const checkVerification = async () => {
            const firebaseUser = auth.currentUser;

            // ✅ Linke tıklanma zamanı ile e-posta gönderme zamanı arasındaki süreyi kontrol et
            const startStr = localStorage.getItem("emailVerifyStart");
            const start = startStr ? parseInt(startStr, 10) : null;
            const now = Date.now();
            const elapsedSeconds = start ? (now - start) / 1000 : Infinity;

            if (!firebaseUser || !start || elapsedSeconds > 60) {
                setStatus("expired");
                setTimeout(() => {
                    router.replace("/auth/Login");
                }, 3000);
                return;
            }

            try {
                await firebaseUser.reload();
                if (firebaseUser.emailVerified) {
                    setStatus("verified");
                    setTimeout(() => {
                        router.replace("/keşfet");
                    }, 3000);
                } else {
                    setStatus("failed");
                }
            } catch (err) {
                console.error("E-posta doğrulama kontrolü başarısız:", err);
                setStatus("failed");
            }
        };

        checkVerification();
    }, [router]);

    return (
        <div className="min-h-screen flex items-center justify-center px-4 text-center">
            {status === "checking" && (
                <p className="text-gray-600 text-lg">
                    E-posta doğrulama durumunuz kontrol ediliyor...
                </p>
            )}
            {status === "verified" && (
                <p className="text-green-600 text-lg font-semibold">
                    ✅ E-posta başarıyla doğrulandı! Keşfet sayfasına yönlendiriliyorsunuz...
                </p>
            )}
            {status === "failed" && (
                <p className="text-red-600 text-lg font-semibold">
                    ❌ E-posta doğrulama başarısız. Lütfen tekrar giriş yapın veya doğrulama bağlantısını kontrol edin.
                </p>
            )}
            {status === "expired" && (
                <p className="text-yellow-600 text-lg font-semibold">
                    ⏱️ Doğrulama bağlantısının süresi doldu. Lütfen yeniden e-posta isteyin.
                </p>
            )}
        </div>
    );
}
