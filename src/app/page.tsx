"use client";

import { useRouter } from "next/navigation";

const DEMO_USERS = [
  { id: "tester-1", name: "Prof. Martinez", role: "TESTER" as const, emoji: "👩‍🏫" },
  { id: "learner-1", name: "Alice Chen", role: "LEARNER" as const, emoji: "✍️" },
  { id: "learner-2", name: "Bob Kim", role: "LEARNER" as const, emoji: "💻" },
  { id: "learner-3", name: "Carol Davis", role: "LEARNER" as const, emoji: "📄" },
];

export default function LandingPage() {
  const router = useRouter();

  function selectUser(user: (typeof DEMO_USERS)[0]) {
    localStorage.setItem("userId", user.id);
    localStorage.setItem("userName", user.name);
    localStorage.setItem("userRole", user.role);
    if (user.role === "TESTER") {
      router.push("/tester/assignments");
    } else {
      router.push("/learner/assignments");
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl w-full text-center space-y-10">
        {/* Logo + tagline */}
        <div>
          <h1 className="text-5xl font-bold text-white tracking-tight">Knowl</h1>
          <p className="mt-3 text-xl text-slate-400">Skill is process + output</p>
        </div>

        {/* Role cards */}
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 text-left">
            <div className="text-3xl mb-3">📋</div>
            <h2 className="text-lg font-semibold text-white">I&apos;m a Tester</h2>
            <p className="text-sm text-slate-400 mt-1">Teacher, TA, or manager. Create assignments, review submissions, set final scores.</p>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 text-left">
            <div className="text-3xl mb-3">🎓</div>
            <h2 className="text-lg font-semibold text-white">I&apos;m a Learner</h2>
            <p className="text-sm text-slate-400 mt-1">Student or professional. Complete assignments with AI coaching, track your improvement.</p>
          </div>
        </div>

        {/* Demo account picker */}
        <div>
          <p className="text-slate-500 text-sm mb-4 uppercase tracking-wider font-medium">Demo Accounts — Click to Sign In</p>
          <div className="flex flex-wrap gap-3 justify-center">
            {DEMO_USERS.map((user) => (
              <button
                key={user.id}
                onClick={() => selectUser(user)}
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 hover:border-blue-500 text-white rounded-lg px-4 py-2.5 text-sm font-medium transition-all"
              >
                <span>{user.emoji}</span>
                <span>{user.name}</span>
                <span className="text-slate-500 text-xs">({user.role === "TESTER" ? "Tester" : "Learner"})</span>
              </button>
            ))}
          </div>
        </div>

        <p className="text-slate-600 text-xs">Hackathon demo — no authentication required</p>
      </div>
    </div>
  );
}
