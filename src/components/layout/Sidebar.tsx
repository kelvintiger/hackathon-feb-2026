"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface SidebarProps {
  links: { href: string; label: string; icon: string; badge?: number }[];
}

export function Sidebar({ links }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-52 bg-slate-900 flex flex-col flex-shrink-0">
      <div className="p-4 border-b border-slate-800">
        <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">Navigation</p>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
              pathname.startsWith(link.href)
                ? "bg-blue-600 text-white"
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            )}
          >
            <span>{link.icon}</span>
            <span className="flex-1">{link.label}</span>
            {link.badge !== undefined && link.badge > 0 && (
              <span className="bg-amber-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {link.badge}
              </span>
            )}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
