// src/components/kesfet/ServiceCard.tsx
"use client";

import Image from "next/image";
import type { Service } from "@/lib/types";
import Link from "next/link";

export default function ServiceCard({ service }: { service: Service & { id: string } }) {
  return (
    <Link href={`/hizmetler/${service.id}`} className="block">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
        <div className="relative w-full aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
          <Image
            src={service.imageUrl || "/placeholder.png"}
            alt={service.title}
            fill
            className="object-cover"
            sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 25vw"
            priority={false}
          />
        </div>
        <div className="mt-3">
          <h3 className="font-semibold line-clamp-1">{service.title}</h3>
          <p className="mt-1 text-sm text-slate-600 line-clamp-2">
            {service.description}
          </p>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-sm text-slate-500">Başlangıç</span>
            <span className="font-bold text-lg">₺{service.price.toLocaleString("tr-TR")}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
