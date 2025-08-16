export default function SalesPanel() {
    const rows = [
        { p: "PLA Vazo", buyer: "Ayşe K.", date: "08.08.2025", total: "₺320" },
        { p: "Mecha Figür", buyer: "Mehmet T.", date: "08.07.2025", total: "₺780" },
        { p: "ABS Kutu", buyer: "Selin P.", date: "08.06.2025", total: "₺210" },
    ];
    return (
        <div>
            <h2 className="mb-3 text-xl font-semibold text-[#1E293B]">Satılan Ürünler</h2>
            <div className="overflow-hidden rounded-xl border border-slate-200">
                <table className="min-w-full text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                        <tr>
                            <th className="px-4 py-3 text-left">Ürün</th>
                            <th className="px-4 py-3 text-left">Alıcı</th>
                            <th className="px-4 py-3 text-left">Tarih</th>
                            <th className="px-4 py-3 text-right">Tutar</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((r, i) => (
                            <tr key={i} className="border-t border-slate-200 hover:bg-slate-50/60">
                                <td className="px-4 py-3">{r.p}</td>
                                <td className="px-4 py-3">{r.buyer}</td>
                                <td className="px-4 py-3">{r.date}</td>
                                <td className="px-4 py-3 text-right font-semibold">{r.total}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}