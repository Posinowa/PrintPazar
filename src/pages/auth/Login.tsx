"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { Eye, EyeOff } from "lucide-react";
import { auth, db } from "@/lib/firebase/firebase";
import { getDoc, doc } from "firebase/firestore";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loadingForm, setLoadingForm] = useState(false);
    const [error, setError] = useState("");

    const { login, loading } = useAuth();
    const router = useRouter();

    if (loading) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoadingForm(true);
        setError("");

        try {
            await login(email, password);

            // 🔁 Kullanıcının rolünü al ve yönlendir
            const firebaseUser = auth.currentUser;
            const userDoc = await getDoc(doc(db, "users", firebaseUser!.uid));
            const role = userDoc.data()?.role;

            if (role === "buyer") {
                router.replace("/profile/buyer");
            } else if (role === "seller") {
                router.replace("/profile/seller");
            } else {
                router.replace("/kesfet");
            }
        } catch (error: any) {
            if (error.code === "EMAIL_NOT_VERIFIED") {
                router.push("/verify_email");
                return;
            }

            if (error.code === "auth/too-many-requests") {
                setError("Çok fazla deneme yapıldı. Lütfen 10-15 dakika sonra tekrar deneyin.");
                return;
            }

            if (error.code === "auth/user-not-found") {
                setError("Bu e-posta ile kayıtlı bir kullanıcı bulunamadı.");
                return;
            }

            if (error.code === "auth/wrong-password") {
                setError("Girilen şifre hatalı.");
                return;
            }

            if (error.code === "auth/invalid-email") {
                setError("Geçersiz e-posta adresi.");
                return;
            }

            // Bilinmeyen hata
            console.error("Beklenmeyen hata:", error);
            setError("Bilinmeyen bir hata oluştu. Lütfen tekrar deneyin.");
        }
        finally {
            setLoadingForm(false);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl font-bold">Giriş Yap</CardTitle>
                    <p className="text-gray-600">Hesabınıza giriş yapın</p>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                                {error}
                            </div>
                        )}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                                E-posta
                            </label>
                            <Input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="ornek@email.com"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                                Şifre
                            </label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Şifrenizi girin"
                                    required
                                />
                                <button
                                    type="button"
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? (
                                        <EyeOff className="w-4 h-4 text-gray-400" />
                                    ) : (
                                        <Eye className="w-4 h-4 text-gray-400" />
                                    )}
                                </button>
                            </div>
                        </div>
                        <Button type="submit" variant="orange" className="w-full" disabled={loadingForm}>
                            {loadingForm ? "Giriş yapılıyor..." : "Giriş Yap"}
                        </Button>
                    </form>
                    <div className="mt-6 text-center">
                        <p className="text-gray-600">
                            Hesabınız yok mu?{" "}
                            <Link href="/auth/Register" className="text-orange-600 hover:text-orange-700 font-medium">
                                Kayıt olun
                            </Link>
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
