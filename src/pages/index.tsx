// src/pages/index.tsx
import Head from 'next/head';
import HeroSection from '../components/LandingPage/HeroSection';

export default function Home() {
  return (
    <>
      <Head>
        <title>PrintPazar | 3D Baskı Pazaryeri</title>
        <meta name="description" content="3D baskı ürünlerini alıp satabileceğiniz platform" />
      </Head>
      <main className="min-h-screen flex flex-col">
        <HeroSection />
      </main>
    </>
  );
}
