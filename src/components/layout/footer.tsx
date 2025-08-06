// src/components/Footer.tsx
export default function Footer() {
    return (
        <footer className="bg-gray-900 text-white py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div className="col-span-2">
                        <h3 className="text-2xl font-bold mb-4">Premium Koleksiyon</h3>
                        <p className="text-gray-400 mb-6 max-w-md">
                            2015'ten bu yana kalite ve tasarımda öncü olmaya devam ediyoruz.
                            Her ürünümüz özenle seçiliyor ve en yüksek standartlarda sunuluyor.
                        </p>
                        <div className="flex space-x-4">
                            <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-700 transition-colors cursor-pointer">
                                <span className="text-sm">f</span>
                            </div>
                            <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-700 transition-colors cursor-pointer">
                                <span className="text-sm">t</span>
                            </div>
                            <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-700 transition-colors cursor-pointer">
                                <span className="text-sm">in</span>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-lg font-semibold mb-4">Hızlı Linkler</h4>
                        <ul className="space-y-2">
                            <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Hakkımızda</a></li>
                            <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Ürünler</a></li>
                            <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Teknoloji</a></li>
                            <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Sürdürülebilirlik</a></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-lg font-semibold mb-4">Destek</h4>
                        <ul className="space-y-2">
                            <li><a href="#" className="text-gray-400 hover:text-white transition-colors">SSS</a></li>
                            <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Gizlilik</a></li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-gray-800 mt-12 pt-8 text-center">
                    <p className="text-gray-400">© 2025 Posinowa. Tüm hakları saklıdır.</p>
                </div>
            </div>
        </footer>
    );
}
