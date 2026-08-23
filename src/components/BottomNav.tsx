"use client";

import { BookOpen, History, Home, PawPrint, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "首页", icon: Home },
  { href: "/learn", label: "学习", icon: BookOpen },
  { href: "/pet", label: "宠物", icon: PawPrint },
  { href: "/records", label: "记录", icon: History },
  { href: "/shop", label: "商店", icon: ShoppingBag },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="主导航"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 backdrop-blur"
    >
      <div className="mx-auto grid max-w-3xl grid-cols-5 px-2">
        {items.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 py-2 text-[11px] transition ${
                active
                  ? "text-emerald-600"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
