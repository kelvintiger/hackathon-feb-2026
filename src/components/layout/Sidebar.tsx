"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface SidebarProps {
  links: { href: string; label: string; icon: React.ReactNode; badge?: number }[];
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  storageKey?: string;
}

export function Sidebar({
  links,
  collapsible = false,
  defaultCollapsed = false,
  storageKey,
}: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  useEffect(() => {
    if (!collapsible || !storageKey) return;
    const persisted = localStorage.getItem(storageKey);
    if (persisted === null) return;
    setCollapsed(persisted === "1");
  }, [collapsible, storageKey]);

  function toggle() {
    if (!collapsible) return;
    setCollapsed((prev) => {
      const next = !prev;
      if (storageKey) {
        localStorage.setItem(storageKey, next ? "1" : "0");
      }
      return next;
    });
  }

  return (
    <aside
      className={cn(
        "bg-slate-900 flex flex-col flex-shrink-0 transition-[width] duration-200",
        collapsible && collapsed ? "w-16" : "w-52"
      )}
    >
      <div className="p-4 border-b border-slate-800">
        <div className={cn("flex items-center", collapsed ? "justify-center" : "gap-2")}>
          <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">K</span>
          </div>
          {!collapsed && <span className="font-bold text-white text-base tracking-tight">Knowl</span>}
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            title={collapsed ? link.label : undefined}
            className={cn(
              "relative flex items-center rounded-lg text-sm font-medium transition-colors",
              collapsed ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2.5",
              pathname.startsWith(link.href)
                ? "bg-blue-600 text-white"
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            )}
          >
            <span>{link.icon}</span>
            {!collapsed && <span className="flex-1">{link.label}</span>}
            {!collapsed && link.badge !== undefined && link.badge > 0 && (
              <Badge className="bg-amber-500 hover:bg-amber-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center p-0">
                {link.badge}
              </Badge>
            )}
            {collapsed && link.badge !== undefined && link.badge > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-amber-400" />
            )}
          </Link>
        ))}
      </nav>
      {collapsible && (
        <div className="p-2 border-t border-slate-800">
          <button
            onClick={toggle}
            className={cn(
              "w-full h-9 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 transition-colors flex items-center",
              collapsed ? "justify-center" : "justify-start gap-2 px-3"
            )}
            aria-label={collapsed ? "Expand menu" : "Collapse menu"}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            {!collapsed && <span className="text-xs">Collapse Menu</span>}
          </button>
        </div>
      )}
    </aside>
  );
}
