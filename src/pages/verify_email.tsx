"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { sendEmailVerification } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function VerifyEmailPage() {
    const { user } = useAuth();
    const router = useRouter();

    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");
    const [resendDisabled, setResendDisabled] = useState(false);
    const [timer, setTimer] = useState(60); // 60 saniyelik sayaç

    // Kullanıcı doğrulanmadan sayfaya geldiyse yönlendir
    useEffect(() => {
        if (!user) {
            router.replace("/auth/Login");
            return;
        }

        const now = Date.now();
        localStorage.setItem("emailVerifyStart", now.toString()); // ⏱️ Sayaç başlangıcını kaydet

        // Sayaç başlat
        const countdown = setInterval(() => {
            const start = parseInt(localStorage.getItem("emailVerifyStart") || "0", 10);
            const elapsed = Math.floor((Date.now() - start) / 1000);
            const remaining = 60 - elapsed;
            setTimer(remaining);

            if (remaining <= 0) {
                clearInterval(countdown);
            }
        }, 1000);

        return () => clearInterval(countdown);
    }, [user]);

    const handleResend = async () => {
        const firebaseUser = auth.currentUser;

        if (!firebaseUser) {
            setError("Kullanıcı oturumu bulunamadı.");
            return;
        }

        try {
            const redirectUrl =
                process.env.NODE_ENV === "development"
                    ? "http://localhost:3000/email_verify_confirmed"
                    : "https://printpazar.com/email_verify_confirmed";

            await sendEmailVerification(firebaseUser, {
                url: redirectUrl,
                handleCodeInApp: false,
            });

            setSent(true);
            setError("");
            setResendDisabled(true);

            setTimeout(() => {
                setResendDisabled(false);
                setSent(false);
            }, 30000);
        } catch (err: any) {
            console.error("❌ Yeniden gönderim hatası:", err);
            if (err.code === "auth/too-many-requests") {
                setError("Çok fazla deneme yapıldı. Lütfen biraz bekleyin.");
            } else {
                setError("Doğrulama e-postası tekrar gönderilemedi.");
            }
        }
    };

    const handleReload = async () => {
        try {
            await auth.currentUser?.reload();
            if (auth.currentUser?.emailVerified) {
                router.replace("/keşfet");
            } else {
                router.reload(); // eğer hâlâ doğrulanmadıysa sadece sayfayı yenile
            }
        } catch (err) {
            console.error("❌ Sayfa yenileme hatası:", err);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl font-bold">E-posta Doğrulama</CardTitle>
                    <p className="text-gray-600 text-sm">
                        E-posta adresinize doğrulama bağlantısı gönderildi. Gelen kutunuzu kontrol edin.
                    </p>
                    <p className="text-sm text-gray-400 mt-2">
                        Bu bağlantı <strong>1 dakika</strong> boyunca geçerlidir.
                    </p>
                </CardHeader>
                <CardContent className="space-y-4">
                    {sent && (
                        <div className="text-green-600 bg-green-50 border border-green-200 px-4 py-2 rounded">
                            Doğrulama e-postası tekrar gönderildi!
                        </div>
                    )}
                    {error && (
                        <div className="text-red-600 bg-red-50 border border-red-200 px-4 py-2 rounded">
                            {error}
                        </div>
                    )}

                    <Button
                        onClick={handleResend}
                        className="w-full"
                        variant="orange"
                        disabled={resendDisabled}
                    >
                        {resendDisabled ? "30 sn bekleyin..." : "Doğrulama E-postasını Tekrar Gönder"}
                    </Button>

                    <p className="text-center text-sm text-gray-500">
                        Doğrulama yaptıysanız{" "}
                        <button
                            onClick={handleReload}
                            className="text-orange-600 underline font-medium ml-1"
                        >
                            sayfayı yenileyin
                        </button>
                    </p>

                    <p className="text-center text-sm text-gray-400">
                        Kalan süre: <strong>{timer > 0 ? `${timer} sn` : "süre doldu"}</strong>
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
