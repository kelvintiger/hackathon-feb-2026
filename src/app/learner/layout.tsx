import { BookOpen, BarChart2, FileCheck } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";

const LEARNER_LINKS = [
  { href: "/learner/assignments", label: "Assignments", icon: <BookOpen className="h-4 w-4" /> },
  // { href: "/learner/dashboard", label: "My Dashboard", icon: <BarChart2 className="h-4 w-4" /> },
  { href: "/learner/submissions", label: "Submissions", icon: <FileCheck className="h-4 w-4" /> },
];

export default function LearnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-screen flex flex-col">
      <Header title="Learner" />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          links={LEARNER_LINKS}
          collapsible
          defaultCollapsed
          storageKey="learner-sidebar-collapsed"
        />
        <main className="flex-1 overflow-auto bg-gradient-to-b from-slate-50 to-white">{children}</main>
      </div>
    </div>
  );
}
