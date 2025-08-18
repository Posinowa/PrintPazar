import { LogOut, PlusCircle, Settings, ShoppingBag, LayoutDashboard, BadgeCheck } from "lucide-react";
import MenuItem from "./MenuItem";

export type SellerTab = "overview" | "services" | "create" | "sales" | "settings";

export default function Sidebar({ active, onChange, onLogout }: {
    active: SellerTab;
    onChange: (tab: SellerTab) => void;
    onLogout: () => void;
}) {
    return (
        <nav className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
            <MenuItem active={active === "overview"} label="Genel Bakış" onClick={() => onChange("overview")} icon={<LayoutDashboard className="h-5 w-5" />} />
            <MenuItem active={active === "services"} label="Hizmetlerim" onClick={() => onChange("services")} icon={<ShoppingBag className="h-5 w-5" />} />
            <MenuItem active={active === "create"} label="Hizmet Ekle" onClick={() => onChange("create")} icon={<PlusCircle className="h-5 w-5" />} accent />
            <MenuItem active={active === "sales"} label="Satılan Ürünler" onClick={() => onChange("sales")} icon={<BadgeCheck className="h-5 w-5" />} />
            <MenuItem active={active === "settings"} label="Ayarlar" onClick={() => onChange("settings")} icon={<Settings className="h-5 w-5" />} />
            <MenuItem label="Çıkış Yap" onClick={onLogout} icon={<LogOut className="h-5 w-5" />} variant="danger" />
        </nav>
    );
}