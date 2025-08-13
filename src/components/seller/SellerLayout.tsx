"use client";

import Sidebar, { SellerTab } from "./Sidebar";
import ProfileCard from "./ProfileCard";

export default function SellerLayout({
    active,
    onChange,
    onLogout,
    displayName,
    email,
    avatarUrl,
    children,
    onAvatarUpload,
}: {
    active: SellerTab;
    onChange: (tab: SellerTab) => void;
    onLogout: () => void;
    displayName: string;
    email: string;
    avatarUrl?: string | null;
    children: React.ReactNode;
    onAvatarUpload?: (file: File) => void;
}) {
    return (
        <div className="min-h-screen bg-[#F3F4F6]">
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-[1fr_320px]">
                <main className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:order-1">{children}</main>
                <aside className="lg:order-2">
                    <div className="sticky top-6 flex flex-col gap-4">
                        <ProfileCard displayName={displayName} email={email} avatarUrl={avatarUrl} onUpload={onAvatarUpload} />
                        <Sidebar active={active} onChange={onChange} onLogout={onLogout} />
                    </div>
                </aside>
            </div>
        </div>
    );
}