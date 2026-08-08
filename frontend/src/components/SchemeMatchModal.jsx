export default function SchemeMatchModal({ open, matches, labels, onClose, onApply }) {
  if (!open || matches.length === 0) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 px-4 py-6 backdrop-blur-sm">
      <div className="w-full max-w-3xl rounded-[2rem] border border-white/10 bg-slate-950 p-6 shadow-2xl shadow-black/40">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-white">{labels.matchTitle}</h2>
            <p className="mt-1 text-sm text-slate-300">{matches.length} match{matches.length === 1 ? '' : 'es'}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Close
          </button>
        </div>

        <div className="mt-5 max-h-[70vh] space-y-4 overflow-auto pr-1">
          {matches.map((match) => (
            <article key={match.schemeId} className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.28em] text-amber-200">Rank {match.rank}</p>
                  <h3 className="mt-2 text-xl font-semibold text-white">{match.schemeName}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{match.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onApply(match)}
                  className="rounded-full bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300"
                >
                  Apply
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
