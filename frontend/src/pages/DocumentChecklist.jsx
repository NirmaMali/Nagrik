export default function DocumentChecklist({ labels, match }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/8 p-6 shadow-glow backdrop-blur-xl">
      <h2 className="text-2xl font-semibold text-white">{labels.checklistTitle}</h2>
      {!match ? null : (
        <div className="mt-5 space-y-4">
          <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{labels.selectedScheme}</p>
            <h3 className="mt-1 text-xl font-semibold text-white">{match.schemeName}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-300">{match.reason}</p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
              <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-200">Documents</h4>
              <ul className="mt-3 space-y-3 text-sm text-slate-200">
                {match.requiredDocuments?.map((document) => (
                  <li key={document.name} className="rounded-2xl border border-white/8 bg-white/5 p-3">
                    <p className="font-semibold text-white">{document.name}</p>
                    <p className="mt-1 text-slate-300">{document.description}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
              <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-200">Steps</h4>
              <ol className="mt-3 space-y-3 text-sm text-slate-200">
                {match.applicationSteps?.map((step, index) => (
                  <li key={`${match.schemeId}-step-${index}`} className="flex gap-3 rounded-2xl border border-white/8 bg-white/5 p-3">
                    <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400/20 text-xs font-bold text-emerald-100">
                      {index + 1}
                    </span>
                    <span className="text-slate-300">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
