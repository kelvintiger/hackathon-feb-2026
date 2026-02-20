"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown } from "lucide-react";

const DEMO_USERS = [
  { id: "tester-1", name: "Prof. Martinez", role: "TESTER" as const },
  { id: "learner-1", name: "Alice Chen", role: "LEARNER" as const },
  { id: "learner-2", name: "Bob Kim", role: "LEARNER" as const },
  { id: "learner-3", name: "Carol Davis", role: "LEARNER" as const },
];

export function RoleSwitcher() {
  const [currentUser, setCurrentUser] = useState<{ name: string; role: string } | null>(null);
  const router = useRouter();

  useEffect(() => {
    const name = localStorage.getItem("userName");
    const role = localStorage.getItem("userRole");
    if (name && role) setCurrentUser({ name, role });
  }, []);

  function switchUser(user: (typeof DEMO_USERS)[0]) {
    localStorage.setItem("userId", user.id);
    localStorage.setItem("userName", user.name);
    localStorage.setItem("userRole", user.role);
    setCurrentUser({ name: user.name, role: user.role });
    router.push(user.role === "TESTER" ? "/tester/assignments" : "/learner/assignments");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="flex items-center gap-2 border-slate-200 bg-white hover:bg-slate-50"
        >
          <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
            {currentUser?.name?.[0] ?? "?"}
          </div>
          <span className="max-w-[120px] truncate text-slate-700">
            {currentUser?.name ?? "Select user"}
          </span>
          <ChevronDown className="h-3 w-3 text-slate-400" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel className="text-xs text-muted-foreground uppercase tracking-wider">
          Switch User
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {DEMO_USERS.map((user) => (
          <DropdownMenuItem
            key={user.id}
            onClick={() => switchUser(user)}
            className="flex items-center justify-between cursor-pointer"
          >
            <span className="font-medium">{user.name}</span>
            <Badge
              variant={user.role === "TESTER" ? "default" : "secondary"}
              className="text-xs"
            >
              {user.role === "TESTER" ? "Tester" : "Learner"}
            </Badge>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
