"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase/firebase";
import { doc, getDoc } from "firebase/firestore";
import { applyActionCode, checkActionCode, confirmPasswordReset, verifyPasswordResetCode } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react";

export default function VerifyEmailAction() {
    const router = useRouter();
    const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
    const [message, setMessage] = useState<string>("E-posta adresiniz doğrulanıyor...");

    useEffect(() => {
        const verifyEmail = async () => {
            try {
                // URL'den oobCode, mode ve diğer parametreleri al
                const urlParams = new URLSearchParams(window.location.search);
                const oobCode = urlParams.get('oobCode');
                const mode = urlParams.get('mode');
                
                if (!oobCode || !mode) {
                    throw new Error("Geçersiz doğrulama bağlantısı.");
                }

                // Kullanıcı giriş yapmış mı kontrol et
                const currentUser = auth.currentUser;
                
                // Kullanıcı giriş yapmamışsa, giriş yapmasını iste
                if (!currentUser) {
                    setStatus("error");
                    setMessage("Doğrulama işlemi için lütfen giriş yapın.");
                    setTimeout(() => {
                        router.push(`/auth/Login?redirect=/verify-email-action?${urlParams.toString()}`);
                    }, 3000);
                    return;
                }

                // Kullanıcı zaten doğrulanmış mı kontrol et
                await currentUser.reload();
                if (currentUser.emailVerified) {
                    setStatus("success");
                    setMessage("E-posta adresiniz zaten doğrulanmış. Yönlendiriliyorsunuz...");
                    setTimeout(() => {
                        router.push("/profile");
                    }, 2000);
                    return;
                }

                // Doğrulama kodunu kontrol et ve uygula
                await applyActionCode(auth, oobCode);
                
                // E-posta doğrulandı, kullanıcıyı güncelle
                await currentUser.reload();
                
                setStatus("success");
                setMessage("E-posta adresiniz başarıyla doğrulandı! Yönlendiriliyorsunuz...");
                
                // Profil sayfasına yönlendir
                setTimeout(() => {
                    router.push("/profile");
                }, 2000);
                
            } catch (error: any) {
                console.error("Doğrulama hatası:", error);
                setStatus("error");
                
                if (error.code === "auth/invalid-action-code") {
                    setMessage("Geçersiz veya süresi dolmuş doğrulama bağlantısı. Lütfen yeni bir doğrulama e-postası isteyin.");
                } else if (error.code === "auth/user-disabled") {
                    setMessage("Bu hesap devre dışı bırakılmış.");
                } else if (error.code === "auth/user-not-found") {
                    setMessage("Kullanıcı bulunamadı. Lütfen tekrar giriş yapın.");
                } else {
                    setMessage(`Doğrulama sırasında bir hata oluştu: ${error.message}`);
                }
            }
        };

        verifyEmail();
    }, [router]);

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <h1 className="text-2xl font-bold text-gray-800">
                        E-posta Doğrulama
                    </h1>
                </CardHeader>
                <CardContent className="text-center">
                    {status === "loading" && (
                        <div className="flex flex-col items-center space-y-4">
                            <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
                            <p className="text-gray-600">{message}</p>
                        </div>
                    )}
                    
                    {status === "success" && (
                        <div className="flex flex-col items-center space-y-4">
                            <CheckCircle className="w-12 h-12 text-green-500" />
                            <p className="text-gray-600">{message}</p>
                            <Button onClick={() => router.push("/profile")}>
                                Profil Sayfasına Git
                            </Button>
                        </div>
                    )}
                    
                    {status === "error" && (
                        <div className="flex flex-col items-center space-y-4">
                            <AlertCircle className="w-12 h-12 text-red-500" />
                            <p className="text-gray-600">{message}</p>
                            <div className="flex space-x-2">
                                <Button variant="outline" onClick={() => router.push("/auth/Login")}>
                                    Giriş Yap
                                </Button>
                                <Button onClick={() => router.push("/auth/Register")}>
                                    Kayıt Ol
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
