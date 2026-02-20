import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";

const LEARNER_LINKS = [
  { href: "/learner/assignments", label: "Assignments", icon: "📋" },
  { href: "/learner/dashboard", label: "My Dashboard", icon: "📊" },
  { href: "/learner/submissions", label: "Submissions", icon: "📝" },
];

export default function LearnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-screen flex flex-col">
      <Header title="Learner" />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar links={LEARNER_LINKS} />
        <main className="flex-1 overflow-auto bg-slate-50">{children}</main>
      </div>
    </div>
  );
}
