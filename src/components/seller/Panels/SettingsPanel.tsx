import { Avatar } from "../ProfileCard";

export default function SettingsPanel({ user, avatarUrl, onChangeAvatar }: {
    user: { displayName: string; email: string };
    avatarUrl?: string | null;
    onChangeAvatar?: () => void;
}) {
    return (
        <form className="mx-auto max-w-xl space-y-4">
            <h2 className="text-xl font-semibold text-[#1E293B]">Ayarlar</h2>
            <div className="flex items-center gap-4">
                <Avatar url={avatarUrl || undefined} name={user.displayName} size={64} />
                <button type="button" onClick={onChangeAvatar} className="rounded-lg border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50">Profil Fotoğrafını Değiştir</button>
            </div>
            <div>
                <label className="mb-1 block text-sm text-slate-600">İsim</label>
                <input defaultValue={user.displayName} className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:ring-4 focus:ring-[#2563EB]/20" />
            </div>
            <div>
                <label className="mb-1 block text-sm text-slate-600">E‑posta</label>
                <input defaultValue={user.email} className="w-full rounded-xl border border-slate-200 px-3 py-2" disabled />
            </div>
            <div className="pt-2">
                <button type="submit" className="rounded-xl bg-[#2563EB] px-4 py-2 text-white hover:bg-[#1D4ED8]">Kaydet</button>
            </div>
        </form>
    );
}