import React from "react";

type Props = {
    icon: React.ReactNode;
    label: string;
    onClick?: () => void;
    variant?: "default" | "danger";
    accent?: boolean;
    active?: boolean;
};

const MenuItem: React.FC<Props> = ({ icon, label, onClick, variant, accent, active }) => {
    return (
        <button
            onClick={onClick}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition ${variant === "danger"
                    ? "text-[#EF4444] hover:bg-red-50"
                    : accent
                        ? "text-[#F97316] hover:bg-orange-50"
                        : "text-slate-700 hover:bg-slate-50"
                } ${active ? "ring-2 ring-[#2563EB]/30 bg-slate-50" : ""}`}
        >
            <span className="shrink-0">{icon}</span>
            <span className="text-sm font-medium">{label}</span>
        </button>
    );
};

export default MenuItem;
