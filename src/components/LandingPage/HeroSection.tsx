import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Search, Box, Shield } from "lucide-react"
import Link from "next/link"

export default function Home() {
    return (
        <>
            {/* Hero Section */}
            <section className="bg-gray-50 py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        {/* Left Content */}
                        <div>
                            <h1 className="text-4xl lg:text-5xl font-bold text-slate-800 mb-6">3D baskı pazaryeriniz</h1>
                            <p className="text-xl text-gray-600 mb-8">3D baskıları alıp satmak için platform</p>
                            <Link href="/ProductExplorer" className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 text-lg font-medium rounded-md">
                                Teklif Ver
                            </Link>
                        </div>

                        {/* Right Content - 3D Printer Illustration */}
                        <div className="flex justify-center">
                            <img src="/images/LandingPage/LandingPage.png" alt="3D Printer"
                                className="w-full max-w-md h-full object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <Card className="text-center p-6 hover:shadow-lg transition-shadow">
                            <CardContent className="pt-6">
                                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Search className="w-8 h-8 text-yellow-600" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">Baskıları ara</h3>
                                <p className="text-gray-600">Mevcut 3D baskı listesi için arama yapın.</p>
                            </CardContent>
                        </Card>

                        <Card className="text-center p-6 hover:shadow-lg transition-shadow">
                            <CardContent className="pt-6">
                                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Box className="w-8 h-8 text-orange-600" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">Baskılarınızı satın</h3>
                                <p className="text-gray-600">Kendi 3D baskılarınızı satın.</p>
                            </CardContent>
                        </Card>

                        <Card className="text-center p-6 hover:shadow-lg transition-shadow">
                            <CardContent className="pt-6">
                                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Shield className="w-8 h-8 text-blue-600" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">Güvenle alışveriş yapın</h3>
                                <p className="text-gray-600">Alıcılar ve satıcılar için güvenli ödeme.</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </section>
        </>
    )
}
