import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";

const TESTER_LINKS = [
  { href: "/tester/assignments", label: "Assignments", icon: "📋" },
  { href: "/tester/review", label: "Review Queue", icon: "🔍" },
];

export default function TesterLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-screen flex flex-col">
      <Header title="Tester" />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar links={TESTER_LINKS} />
        <main className="flex-1 overflow-auto bg-slate-50">{children}</main>
      </div>
    </div>
  );
}
