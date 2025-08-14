// src/pages/index.tsx
import { useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import HeroSection from "../../components/LandingPage/HeroSection";
import { useAuth } from "@/hooks/useAuth";

export default function Home() {
  const router = useRouter();
  const { user, loading } = useAuth(); // user.role: "buyer" | "seller"

  useEffect(() => {
    if (!loading && user) {
      const target = user.role === "seller" ? "/profile/seller" : "/kesfet";
      router.replace(target);
    }
  }, [loading, user, router]);

  // Auth durumu netleşene kadar veya kullanıcı girişliyken landing'i göstermeyelim
  if (loading || user) return null;

  return (
    <>
      <Head>
        <title>PrintPazar | 3D Baskı Pazaryeri</title>
        <meta
          name="description"
          content="3D baskı ürünlerini alıp satabileceğiniz platform"
        />
      </Head>
      <main className="min-h-screen flex flex-col">
        <HeroSection />
      </main>
    </>
  );
}
