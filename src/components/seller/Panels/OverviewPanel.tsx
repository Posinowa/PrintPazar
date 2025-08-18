"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, ArrowDownRight, Plus, Package, ShoppingCart, Cog } from "lucide-react";
import { useMemo } from "react";
import { ResponsiveContainer, AreaChart, Area, Tooltip, XAxis, YAxis } from "recharts";

type Props = {
    displayName: string;
    stats: { activeServices: number; pendingOrders: number; monthlyRevenue: number };
    onCreate: () => void;
};

type Trend = { value: number; perc: number; up: boolean };

function MetricCard({
    title,
    value,
    trend,
    subtitle,
}: {
    title: string;
    value: string | number;
    trend?: Trend;
    subtitle?: string;
}) {
    return (
        <Card className="rounded-2xl border-slate-200">
            <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-500">{title}</CardTitle>
            </CardHeader>
            <CardContent className="flex items-end justify-between gap-2">
                <div>
                    <div className="text-2xl font-semibold text-slate-800">{value}</div>
                    {subtitle && <div className="text-xs text-slate-500 mt-1">{subtitle}</div>}
                </div>
                {trend && (
                    <div
                        className={`flex items-center text-xs rounded-full px-2 py-1 ${trend.up ? "text-emerald-600 bg-emerald-50" : "text-rose-600 bg-rose-50"
                            }`}
                    >
                        {trend.up ? <ArrowUpRight className="h-4 w-4 mr-1" /> : <ArrowDownRight className="h-4 w-4 mr-1" />}
                        %{trend.perc}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

export default function OverviewPanel({ displayName, stats, onCreate }: Props) {
    // fake mini chart data – backend bağlayınca burayı gerçek veriye bağlarız
    const revenueSeries = useMemo(
        () =>
            Array.from({ length: 30 }).map((_, i) => ({
                d: `${i + 1}`,
                v: Math.max(0, Math.round((stats.monthlyRevenue / 30) * (0.6 + Math.random() * 0.8))),
            })),
        [stats.monthlyRevenue]
    );

    const revenueTrend: Trend = {
        value: stats.monthlyRevenue,
        perc: stats.monthlyRevenue ? 12 : 0, // örnek
        up: true,
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-semibold text-slate-800">Merhaba, {displayName} 👋</h2>
                    <p className="text-sm text-slate-500">Ürünlerinizi yönetin, satışlarınızı takip edin.</p>
                </div>
                <div className="flex gap-2">
                    <Button onClick={onCreate} className="gap-2">
                        <Plus className="h-4 w-4" />
                        Ürün Ekle
                    </Button>
                    <Button variant="outline" className="gap-2">
                        <Package className="h-4 w-4" />
                        Ürünlerim
                    </Button>
                    <Button variant="outline" className="gap-2">
                        <ShoppingCart className="h-4 w-4" />
                        Siparişler
                    </Button>
                </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <MetricCard
                    title="Aktif Hizmet"
                    value={stats.activeServices}
                    trend={{ value: stats.activeServices, perc: stats.activeServices ? 5 : 0, up: true }}
                    subtitle="Yayında"
                />
                <MetricCard
                    title="Bekleyen Sipariş"
                    value={stats.pendingOrders}
                    trend={{ value: stats.pendingOrders, perc: stats.pendingOrders ? 3 : 0, up: false }}
                    subtitle="Kargolanacak"
                />
                <MetricCard
                    title="Aylık Gelir"
                    value={`₺${stats.monthlyRevenue.toLocaleString("tr-TR")}`}
                    trend={revenueTrend}
                    subtitle="Son 30 gün"
                />
            </div>

            {/* Chart + Son Siparişler */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <Card className="lg:col-span-2 rounded-2xl border-slate-200">
                    <CardHeader>
                        <CardTitle className="text-base text-slate-700">Gelir (Son 30 Gün)</CardTitle>
                    </CardHeader>
                    <CardContent className="h-56">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={revenueSeries}>
                                <defs>
                                    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="currentColor" stopOpacity={0.25} />
                                        <stop offset="95%" stopColor="currentColor" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="d" hide />
                                <YAxis hide />
                                <Tooltip />
                                <Area type="monotone" dataKey="v" stroke="currentColor" fill="url(#g1)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card className="rounded-2xl border-slate-200">
                    <CardHeader>
                        <CardTitle className="text-base text-slate-700">Hızlı Ayarlar</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <Button variant="outline" className="w-full justify-start gap-2">
                            <Cog className="h-4 w-4" /> Mağaza Bilgileri
                        </Button>
                        <Button variant="outline" className="w-full justify-start gap-2">
                            <Package className="h-4 w-4" /> Kargo Ayarları
                        </Button>
                        <Button variant="outline" className="w-full justify-start gap-2">
                            <ShoppingCart className="h-4 w-4" /> Ödeme Yöntemleri
                        </Button>
                    </CardContent>
                </Card>
            </div>

            {/* Empty state – hiç hizmet yoksa göster */}
            {stats.activeServices === 0 && (
                <Card className="rounded-2xl border-dashed border-2 border-slate-300">
                    <CardContent className="py-10 text-center space-y-3">
                        <div className="mx-auto h-14 w-14 rounded-full bg-slate-100 flex items-center justify-center">
                            <Package className="h-7 w-7 text-slate-500" />
                        </div>
                        <div className="text-lg font-medium text-slate-800">Henüz hizmet eklenmemiş</div>
                        <p className="text-sm text-slate-500">İlk hizmetinizi ekleyerek satışa başlayın.</p>
                        <div>
                            <Button onClick={onCreate} className="gap-2">
                                <Plus className="h-4 w-4" /> Hizmet Ekle
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
