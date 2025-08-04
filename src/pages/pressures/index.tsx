import Layout from "@/components/layout/layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Search, Box, Shield, ArrowRight } from "lucide-react"
import Link from "next/link"

export default function Home() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 to-orange-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div>
              <h1 className="text-4xl lg:text-6xl font-bold text-slate-800 mb-6">
                3D Baskı <span className="text-orange-500">Pazaryeriniz</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8">
                3D baskıları alıp satmak için güvenli ve kolay platform. Binlerce ürün arasından seçim yapın veya kendi
                ürünlerinizi satın.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/ProductExplorer">
                  <Button size="lg" variant="orange" className="flex items-center gap-2">
                    Keşfetmeye Başla
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/auth/kayit">
                  <Button size="lg" variant="outline">
                    Satıcı Ol
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right Content - 3D Printer Illustration */}
            <div className="flex justify-center">
              <div className="relative">
                <div className="w-80 h-80 relative">
                  {/* Printer Frame */}
                  <div className="absolute inset-0 border-8 border-orange-500 rounded-lg transform rotate-12 opacity-80">
                    <div className="w-full h-full bg-gradient-to-br from-orange-400 to-orange-600 rounded opacity-20"></div>
                  </div>

                  {/* Printer Base */}
                  <div className="absolute bottom-8 left-8 w-40 h-40 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg transform -rotate-6 shadow-xl">
                    <div className="absolute top-4 left-4 w-8 h-8 bg-blue-400 rounded"></div>
                    <div className="absolute top-4 right-4 w-8 h-8 bg-blue-400 rounded"></div>
                  </div>

                  {/* Yellow Cubes */}
                  <div className="absolute bottom-4 right-8 w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded shadow-lg transform rotate-45"></div>
                  <div className="absolute top-16 right-12 w-8 h-8 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded shadow-md transform -rotate-12"></div>

                  {/* Blue Elements */}
                  <div className="absolute top-12 left-16 w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-800 rounded transform rotate-12 shadow-xl"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">Neden PrintPazar?</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              3D baskı dünyasında alıcı ve satıcıları buluşturan güvenli platform
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <Card className="text-center p-8 hover:shadow-xl transition-all duration-300 border-2 hover:border-orange-200">
              <CardContent className="pt-6">
                <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="w-10 h-10 text-yellow-600" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">Baskıları Ara</h3>
                <p className="text-gray-600 leading-relaxed">
                  Binlerce 3D baskı modeli arasından aradığınızı kolayca bulun. Gelişmiş filtreleme seçenekleri ile tam
                  istediğinizi keşfedin.
                </p>
              </CardContent>
            </Card>

            {/* Feature 2 */}
            <Card className="text-center p-8 hover:shadow-xl transition-all duration-300 border-2 hover:border-orange-200">
              <CardContent className="pt-6">
                <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Box className="w-10 h-10 text-orange-600" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">Ürünlerinizi Satın</h3>
                <p className="text-gray-600 leading-relaxed">
                  Kendi 3D tasarımlarınızı yükleyin ve satışa çıkarın. Kolay ürün yönetimi ile gelir elde etmeye
                  başlayın.
                </p>
              </CardContent>
            </Card>

            {/* Feature 3 */}
            <Card className="text-center p-8 hover:shadow-xl transition-all duration-300 border-2 hover:border-orange-200">
              <CardContent className="pt-6">
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Shield className="w-10 h-10 text-blue-600" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">Güvenli Alışveriş</h3>
                <p className="text-gray-600 leading-relaxed">
                  Alıcı ve satıcı koruması ile güvenli ödeme sistemi. Her işlem güvence altında, sorunsuz alışveriş
                  deneyimi.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-orange-500 to-blue-600 py-20">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">Hemen Başlayın!</h2>
          <p className="text-xl text-orange-100 mb-8">
            3D baskı dünyasına adım atın. Keşfetmeye başlayın veya satıcı olarak katılın.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/ProductExplorer">
              <Button size="lg" variant="secondary" className="bg-white text-orange-600 hover:bg-gray-100">
                Ürünleri Keşfet
              </Button>
            </Link>
            <Link href="/auth/kayit">
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-orange-600 bg-transparent"
              >
                Satıcı Olarak Katıl
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  )
}
