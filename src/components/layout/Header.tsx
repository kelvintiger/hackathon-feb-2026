import { RoleSwitcher } from "./RoleSwitcher";

export function Header({ title }: { title?: string }) {
  return (
    <header className="h-14 border-b border-slate-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85 flex items-center justify-between px-6 flex-shrink-0">
      <div className="flex items-center gap-3">
        <span className="font-bold text-blue-600 text-lg tracking-tight">Knowl</span>
        {title && (
          <>
            <span className="text-slate-300">/</span>
            <span className="text-slate-600 text-sm font-medium">{title}</span>
          </>
        )}
      </div>
      <RoleSwitcher />
    </header>
  );
}
