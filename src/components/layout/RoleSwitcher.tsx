"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const DEMO_USERS = [
  { id: "tester-1", name: "Prof. Martinez", role: "TESTER" as const },
  { id: "learner-1", name: "Alice Chen", role: "LEARNER" as const },
  { id: "learner-2", name: "Bob Kim", role: "LEARNER" as const },
  { id: "learner-3", name: "Carol Davis", role: "LEARNER" as const },
];

export function RoleSwitcher() {
  const [currentUser, setCurrentUser] = useState<{ name: string; role: string } | null>(null);
  const [open, setOpen] = useState(false);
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
    setOpen(false);
    router.push(user.role === "TESTER" ? "/tester/assignments" : "/learner/assignments");
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 rounded-lg px-3 py-2 text-sm text-white transition-colors"
      >
        <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold">
          {currentUser?.name?.[0] ?? "?"}
        </div>
        <span className="max-w-[120px] truncate">{currentUser?.name ?? "Select user"}</span>
        <span className="text-slate-400 text-xs">▼</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-50 min-w-[200px] py-1">
          {DEMO_USERS.map((user) => (
            <button
              key={user.id}
              onClick={() => switchUser(user)}
              className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 flex items-center justify-between"
            >
              <span className="font-medium text-slate-900">{user.name}</span>
              <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{user.role}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
