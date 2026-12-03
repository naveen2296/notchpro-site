"use client";

import { ArrowUpRight } from "lucide-react";
import { Magnetic } from "@/components/fx/Magnetic";
import { SITE } from "@/lib/site";

export function StoreButton({ className = "", label = "Get it from the Microsoft Store" }: { className?: string; label?: string }) {
  return (
    <Magnetic>
      <a href={SITE.storeUrl} className={`btn btn-primary group ${className}`}>
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(100deg,transparent_30%,rgba(110,245,255,.4)_50%,transparent_70%)]" style={{ animation: "sweep 3.4s ease-in-out infinite" }} />
        <svg aria-hidden viewBox="0 0 23 23" className="relative size-[18px]">
          <path fill="#f25022" d="M1 1h10v10H1z" />
          <path fill="#7fba00" d="M12 1h10v10H12z" />
          <path fill="#00a4ef" d="M1 12h10v10H1z" />
          <path fill="#ffb900" d="M12 12h10v10H12z" />
        </svg>
        <span className="relative">{label}</span>
        <ArrowUpRight size={17} className="relative transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </a>
    </Magnetic>
  );
}
