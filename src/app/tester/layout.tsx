import { ClipboardList, Inbox } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";

const TESTER_LINKS = [
  { href: "/tester/assignments", label: "Assignments", icon: <ClipboardList className="h-4 w-4" /> },
  { href: "/tester/review", label: "Review Queue", icon: <Inbox className="h-4 w-4" /> },
];

export default function TesterLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-screen flex flex-col">
      <Header title="Tester" />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar links={TESTER_LINKS} />
        <main className="flex-1 overflow-auto bg-gradient-to-b from-slate-50 to-white">{children}</main>
      </div>
    </div>
  );
}
