// src/pages/_app.tsx
import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Layout from "@/components/layout/layout";
import { AuthProvider } from "@/hooks/useAuth";
import { AuthModalProvider } from "@/context/AuthModalContext";
import AuthModal from "@/components/common/AuthModal";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <AuthProvider>
      <AuthModalProvider>
        <Layout>
          <Component {...pageProps} />
          <AuthModal /> {/* Modal burada her zaman hazır olacak */}
        </Layout>
      </AuthModalProvider>
    </AuthProvider>
  );
}
