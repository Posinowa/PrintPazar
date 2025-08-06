"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { sendEmailVerification, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail, Clock, CheckCircle, RefreshCw, LogOut } from 'lucide-react';

const COUNTDOWN_DURATION = 150; // 150 saniye

export default function VerifyEmailPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [timeLeft, setTimeLeft] = useState<number>(COUNTDOWN_DURATION);
    const [status, setStatus] = useState<"counting" | "expired" | "verified">("counting");
    const [error, setError] = useState<string>("");
    const [info, setInfo] = useState<string>("");
    const [emailSent, setEmailSent] = useState(false);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const emailCheckRef = useRef<NodeJS.Timeout | null>(null);

    const sendVerificationEmail = async () => {
        const currentUser = auth.currentUser;
        if (!currentUser) {
            setError("Kullanıcı oturumu bulunamadı.");
            return;
        }

        try {
            const redirectUrl =
                process.env.NODE_ENV === "development"
                    ? "http://localhost:3000/verify_email"
                    : "https://printpazar.com/verify_email";

            await sendEmailVerification(currentUser, {
                url: redirectUrl,
                handleCodeInApp: false,
            });

            setError("");
            setInfo("Doğrulama e-postası başarıyla gönderildi! 📧");
            setEmailSent(true);
        } catch (err: any) {
            console.error("E-posta gönderilemedi:", err.code, err.message);
            if (err.code === "auth/too-many-requests") {
                setError("Çok fazla deneme yapıldı. Lütfen birkaç dakika sonra tekrar deneyin.");
            } else {
                setError("Doğrulama e-postası gönderilemedi. Lütfen tekrar deneyin.");
            }
        }
    };

    const startCountdown = () => {
        if (timerRef.current) clearInterval(timerRef.current);

        setTimeLeft(COUNTDOWN_DURATION);
        setStatus("counting");

        timerRef.current = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timerRef.current!);
                    setStatus("expired");
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const startEmailVerificationCheck = () => {
        if (emailCheckRef.current) clearInterval(emailCheckRef.current);

        emailCheckRef.current = setInterval(async () => {
            const currentUser = auth.currentUser;
            if (!currentUser) return;

            await currentUser.reload();
            if (currentUser.emailVerified) {
                clearInterval(emailCheckRef.current!);
                clearInterval(timerRef.current!);
                setStatus("verified");
                setTimeout(() => {
                    router.replace("/profile");
                }, 2000);
            }
        }, 3000);
    };

    const handleResendEmail = async () => {
        setError("");
        setInfo("");
        await sendVerificationEmail();
        startCountdown();
    };

    useEffect(() => {
        startCountdown();

        const initializeVerification = async () => {
            await sendVerificationEmail();
            startEmailVerificationCheck();
        };

        initializeVerification();

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            if (emailCheckRef.current) clearInterval(emailCheckRef.current);
        };
    }, []);

    const formatTime = (seconds: number) => {
        const min = Math.floor(seconds / 60).toString().padStart(2, "0");
        const sec = (seconds % 60).toString().padStart(2, "0");
        return `${min}:${sec}`;
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4"
            style={{
                background: `linear-gradient(135deg, ${`#F3F4F6`} 0%, ${`#F3F4F6`} 100%)`
            }}
        >
            <div className="w-full max-w-md">
                {/* Ana Kart */}
                <Card className="shadow-2xl border-0 bg-white backdrop-blur-sm">
                    <CardHeader
                        className="text-center pb-6 text-white rounded-t-lg"
                        style={{
                            background: `linear-gradient(135deg, #2563EB 0%, #1d4ed8 100%)`
                        }}
                    >
                        <div
                            className="mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4"
                            style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)' }}
                        >
                            <Mail className="w-8 h-8 text-white" />
                        </div>
                        <CardTitle className="text-2xl font-bold">E-posta Doğrulama</CardTitle>
                        <p className="text-blue-100 text-sm mt-2">
                            {user?.email} adresine doğrulama bağlantısı gönderildi
                        </p>
                    </CardHeader>

                    <CardContent className="p-8 space-y-6">
                        {/* Durum Mesajları */}
                        {info && (
                            <div
                                className="border-l-4 p-4 rounded-r-lg"
                                style={{
                                    backgroundColor: '#f0fdf4',
                                    borderColor: '#22c55e'
                                }}
                            >
                                <div className="flex items-center">
                                    <CheckCircle className="w-5 h-5 mr-3" style={{ color: '#22c55e' }} />
                                    <p className="text-sm font-medium" style={{ color: '#15803d' }}>{info}</p>
                                </div>
                            </div>
                        )}

                        {error && (
                            <div
                                className="border-l-4 p-4 rounded-r-lg"
                                style={{
                                    backgroundColor: '#fef2f2',
                                    borderColor: '#ef4444'
                                }}
                            >
                                <p className="text-sm font-medium" style={{ color: '#dc2626' }}>{error}</p>
                            </div>
                        )}

                        {/* Durum İçeriği */}
                        {status === "counting" && (
                            <div className="text-center space-y-4">
                                <div
                                    className="rounded-xl p-6"
                                    style={{
                                        background: `linear-gradient(135deg, rgba(37, 99, 235, 0.1) 0%, rgba(37, 99, 235, 0.05) 100%)`,
                                        border: `1px solid rgba(37, 99, 235, 0.2)`
                                    }}
                                >
                                    <div className="flex items-center justify-center mb-3">
                                        <Clock className="w-6 h-6 mr-2" style={{ color: '#2563EB' }} />
                                        <span className="font-semibold" style={{ color: '#1E293B' }}>
                                            E-posta kontrol ediliyor...
                                        </span>
                                    </div>
                                    <p className="text-sm" style={{ color: '#2563EB' }}>
                                        E-posta kutunuzu kontrol edin ve doğrulama bağlantısına tıklayın
                                    </p>
                                </div>

                                <Button
                                    disabled
                                    variant="outline"
                                    className="w-full opacity-50 cursor-not-allowed"
                                    style={{
                                        borderColor: '#F3F4F6',
                                        color: '#1E293B'
                                    }}
                                >
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    Tekrar gönder ({formatTime(timeLeft)})
                                </Button>
                            </div>
                        )}

                        {status === "expired" && (
                            <div className="text-center space-y-4">
                                <div
                                    className="rounded-xl p-6 border"
                                    style={{
                                        background: `linear-gradient(135deg, rgba(249, 115, 22, 0.1) 0%, rgba(250, 204, 21, 0.1) 100%)`,
                                        borderColor: 'rgba(249, 115, 22, 0.3)'
                                    }}
                                >
                                    <div className="flex items-center justify-center mb-3">
                                        <Clock className="w-6 h-6 mr-2" style={{ color: '#F97316' }} />
                                        <span className="font-semibold" style={{ color: '#1E293B' }}>
                                            Süre Doldu
                                        </span>
                                    </div>
                                    <p className="text-sm" style={{ color: '#F97316' }}>
                                        Yeni bir doğrulama e-postası gönderebilirsiniz
                                    </p>
                                </div>

                                <Button
                                    onClick={handleResendEmail}
                                    className="w-full text-white font-semibold py-3 rounded-lg shadow-lg transform transition hover:scale-105"
                                    style={{
                                        background: `linear-gradient(135deg, #F97316 0%, #ea580c 100%)`
                                    }}
                                >
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    E-postayı Tekrar Gönder
                                </Button>
                            </div>
                        )}

                        {status === "verified" && (
                            <div className="text-center space-y-4">
                                <div
                                    className="rounded-xl p-6 border"
                                    style={{
                                        background: `linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(250, 204, 21, 0.1) 100%)`,
                                        borderColor: 'rgba(34, 197, 94, 0.3)'
                                    }}
                                >
                                    <div className="flex items-center justify-center mb-3">
                                        <CheckCircle className="w-8 h-8 mr-2" style={{ color: '#22c55e' }} />
                                        <span className="font-bold text-lg" style={{ color: '#1E293B' }}>
                                            Doğrulama Başarılı!
                                        </span>
                                    </div>
                                    <p className="text-sm" style={{ color: '#15803d' }}>
                                        Hesabınız aktifleştirildi. Profil sayfasına yönlendiriliyorsunuz...
                                    </p>
                                </div>

                                <div className="flex justify-center">
                                    <div
                                        className="animate-spin rounded-full h-8 w-8 border-b-2"
                                        style={{ borderColor: '#FACC15' }}
                                    ></div>
                                </div>
                            </div>
                        )}

                        {/* Alt Bilgi */}
                        <div
                            className="rounded-lg p-4 text-center"
                            style={{ backgroundColor: '#F3F4F6' }}
                        >
                            <p className="text-xs leading-relaxed" style={{ color: '#1E293B' }}>
                                E-posta gelmedi mi? Spam klasörünüzü kontrol edin veya
                                <br />
                                birkaç dakika bekleyip tekrar deneyin.
                            </p>
                        </div>
                    </CardContent>
                </Card>

            </div>
        </div>
    );
}
