"use client";
import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, EyeOff, User, ShoppingBag } from 'lucide-react';
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function Register() {
    const [formData, setFormData] = useState({
        email: "",
        password: "",
        confirmPassword: "",
        displayName: "",
        role: "" as "buyer" | "seller" | "",
    });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        if (formData.password !== formData.confirmPassword) {
            setError("Şifreler eşleşmiyor");
            setLoading(false);
            return;
        }

        if (!formData.role) {
            setError("Lütfen hesap tipi seçin (Alıcı veya Satıcı)");
            setLoading(false);
            return;
        }

        try {
            // Kullanıcı hesabını oluştur
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                formData.email,
                formData.password
            );

            // Kullanıcı profilini güncelle
            await updateProfile(userCredential.user, {
                displayName: formData.displayName,
            });

            // Verify email sayfasına yönlendir
            // Email gönderimi verify_email sayfasında yapılacak
            router.replace("/verify_email");

        } catch (error: any) {
            console.error("🔥 Kayıt hatası:", error);
            if (error.code === "auth/email-already-in-use") {
                setError("Bu e-posta zaten kayıtlı. Giriş yapmayı deneyin.");
            } else if (error.code === "auth/weak-password") {
                setError("Şifre çok zayıf. En az 6 karakter olmalı.");
            } else if (error.code === "auth/invalid-email") {
                setError("Geçersiz e-posta adresi.");
            } else if (error.code === "auth/too-many-requests") {
                setError("Çok fazla deneme yapıldı. Lütfen sonra tekrar deneyin.");
            } else {
                setError("Kayıt olurken bir hata oluştu. Lütfen tekrar deneyin.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl font-bold">Kayıt Ol</CardTitle>
                    <p className="text-gray-600">PrintPazar'a katılın</p>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                                {error}
                            </div>
                        )}

                        <div>
                            <label htmlFor="displayName" className="block text-sm font-medium text-gray-700 mb-1">
                                Ad Soyad
                            </label>
                            <Input
                                id="displayName"
                                name="displayName"
                                type="text"
                                value={formData.displayName}
                                onChange={handleInputChange}
                                placeholder="Adınız ve soyadınız"
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                                E-posta
                            </label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleInputChange}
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
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    placeholder="En az 6 karakter"
                                    required
                                    minLength={6}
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

                        <div>
                            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                                Şifre Tekrar
                            </label>
                            <Input
                                id="confirmPassword"
                                name="confirmPassword"
                                type="password"
                                value={formData.confirmPassword}
                                onChange={handleInputChange}
                                placeholder="Şifrenizi tekrar girin"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                                Hesap Tipi
                            </label>
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    className={`p-4 border-2 rounded-lg text-center transition-all ${formData.role === "buyer"
                                            ? "border-orange-500 bg-orange-50 text-orange-700"
                                            : "border-gray-200 hover:border-gray-300"
                                        }`}
                                    onClick={() => setFormData({ ...formData, role: "buyer" })}
                                >
                                    <User className="w-8 h-8 mx-auto mb-2" />
                                    <div className="font-medium">Alıcı</div>
                                    <div className="text-xs text-gray-500">Ürün satın almak için</div>
                                </button>
                                <button
                                    type="button"
                                    className={`p-4 border-2 rounded-lg text-center transition-all ${formData.role === "seller"
                                            ? "border-orange-500 bg-orange-50 text-orange-700"
                                            : "border-gray-200 hover:border-gray-300"
                                        }`}
                                    onClick={() => setFormData({ ...formData, role: "seller" })}
                                >
                                    <ShoppingBag className="w-8 h-8 mx-auto mb-2" />
                                    <div className="font-medium">Satıcı</div>
                                    <div className="text-xs text-gray-500">Ürün satmak için</div>
                                </button>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            variant="orange"
                            className="w-full"
                            disabled={loading}
                        >
                            {loading ? "Kayıt oluşturuluyor..." : "Kayıt Ol"}
                        </Button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-gray-600">
                            Zaten hesabınız var mı?{" "}
                            <Link
                                href="/auth/Login"
                                className="text-orange-600 hover:text-orange-700 font-medium"
                            >
                                Giriş yapın
                            </Link>
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
