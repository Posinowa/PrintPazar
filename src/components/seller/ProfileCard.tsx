"use client";

import { useRef, useState } from "react";
import { BadgeCheck, Upload } from "lucide-react";

export default function ProfileCard({
    displayName,
    email,
    avatarUrl,
    onUpload,
}: {
    displayName: string;
    email: string;
    avatarUrl?: string | null;
    onUpload?: (file: File) => void;
}) {
    const [preview, setPreview] = useState<string | null>(avatarUrl || null);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => setPreview(reader.result as string);
        reader.readAsDataURL(f);
        onUpload?.(f); // TODO: parent'ta Firebase upload
    };

    return (
        <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="relative">
                <Avatar url={preview || undefined} name={displayName} size={84} />
                <button
                    onClick={() => inputRef.current?.click()}
                    className="absolute bottom-0 right-0 rounded-full bg-[#2563EB] p-1 text-white shadow hover:bg-[#1D4ED8]"
                    title="Profil Fotoğrafı Yükle"
                >
                    <Upload className="h-4 w-4" />
                </button>
                <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
            </div>
            <div className="mt-3 text-center">
                <div className="text-lg font-semibold text-[#1E293B]">{displayName}</div>
                <div className="text-xs text-slate-500">{email}</div>
            </div>
            <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
                <BadgeCheck className="h-3.5 w-3.5" /> Doğrulanmış Satıcı
            </div>
        </div>
    );
}

export function Avatar({ url, name, size = 40 }: { url?: string | null; name: string; size?: number }) {
    if (url) return (
        <img src={url} alt={name} width={size} height={size} className="inline-block rounded-full object-cover ring-2 ring-white" />
    );
    const initials = name.split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase();
    return (
        <div style={{ width: size, height: size }} className="inline-flex items-center justify-center rounded-full bg-slate-200 font-semibold text-slate-700 ring-2 ring-white">
            {initials}
        </div>
    );
}