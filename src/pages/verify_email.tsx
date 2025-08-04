"use client";

import { useEffect, useState } from "react";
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
    const [checking, setChecking] = useState(true);
    const [resendDisabled, setResendDisabled] = useState(false);

    // 1. Doğrulanmış mı kontrol et
    useEffect(() => {
        const checkVerification = async () => {
            const firebaseUser = auth.currentUser;

            if (!firebaseUser) {
                setError("Kullanıcı oturumu bulunamadı.");
                setChecking(false);
                return;
            }

            try {
                await firebaseUser.reload();

                if (firebaseUser.emailVerified) {
                    if (user?.role === "buyer") {
                        router.replace("/profile/buyer");
                    } else if (user?.role === "seller") {
                        router.replace("/profile/seller");
                    } else {
                        router.replace("/keşfet");
                    }
                } else {
                    setChecking(false);
                }
            } catch (err) {
                setError("E-posta doğrulama kontrolü başarısız oldu.");
                setChecking(false);
            }
        };

        checkVerification();
    }, [user, router]);

    // 2. Doğrulama mailini yeniden gönder
    const handleResend = async () => {
        const firebaseUser = auth.currentUser;

        try {
            if (firebaseUser) {
                await sendEmailVerification(firebaseUser);
                setSent(true);
                setError("");
                setResendDisabled(true);

                // Butonu 30 saniye boyunca disable yap
                setTimeout(() => {
                    setResendDisabled(false);
                    setSent(false);
                }, 30000);
            } else {
                setError("Kullanıcı oturumu bulunamadı.");
            }
        } catch (err: any) {
            console.error("❌ Doğrulama maili gönderilemedi:", err);
            if (err.code === "auth/too-many-requests") {
                setError("Çok fazla deneme yapıldı. Lütfen bir süre sonra tekrar deneyin.");
            } else {
                setError("Doğrulama e-postası gönderilemedi.");
            }
        }
    };

    if (checking) {
        return (
            <div className="min-h-[80vh] flex items-center justify-center text-gray-500">
                Lütfen bekleyin...
            </div>
        );
    }

    return (
        <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl font-bold">E-posta Doğrulama Gerekli</CardTitle>
                    <p className="text-gray-600 text-sm">
                        Lütfen e-posta adresinizi doğrulayın. Doğrulama yapmadıysanız aşağıdan tekrar gönderebilirsiniz.
                    </p>
                </CardHeader>
                <CardContent className="space-y-4">
                    {sent && (
                        <div className="text-green-600 bg-green-50 border border-green-200 px-4 py-2 rounded">
                            Doğrulama e-postası gönderildi! Gelen kutunuzu kontrol edin.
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
                        {resendDisabled ? "30 sn sonra tekrar deneyin" : "Doğrulama E-postasını Tekrar Gönder"}
                    </Button>

                    <p className="text-center text-sm text-gray-500">
                        Doğrulama yaptıysanız{" "}
                        <button
                            onClick={async () => {
                                await auth.currentUser?.reload(); // 🔄 emailVerified güncellenmeli
                                router.reload();
                            }}
                            className="text-orange-600 underline font-medium ml-1"
                        >
                            sayfayı yenileyin
                        </button>
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
