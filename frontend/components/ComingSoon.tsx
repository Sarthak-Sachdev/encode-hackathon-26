export function ComingSoon({ title, phase, children }: { title: string; phase: string; children: React.ReactNode }) {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      <div className="mt-6 rounded-lg border border-dashed border-slate-300 p-8 text-slate-600">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-400">Built in {phase}</p>
        <p className="mt-2">{children}</p>
      </div>
    </div>
  );
}
