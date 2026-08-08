export default function MatchedSchemes({ labels, matches, warning, selectedSchemeId, onSelectScheme, onApply, applyingSchemeId }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-slate-950/50 p-6 shadow-glow backdrop-blur-xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-white">{labels.matchTitle}</h2>
        </div>
        <span className="rounded-full bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-slate-200">
          {matches.length} match{matches.length === 1 ? '' : 'es'}
        </span>
      </div>

      {warning ? (
        <div className="mt-4 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
          {warning}
        </div>
      ) : null}

      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        {matches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-8 text-sm text-slate-300 xl:col-span-2">
            No results yet.
          </div>
        ) : (
          matches.map((match) => (
            <article
              key={match.schemeId}
              className={`rounded-3xl border p-5 transition ${
                selectedSchemeId === match.schemeId ? 'border-amber-300 bg-white/10' : 'border-white/10 bg-white/5 hover:bg-white/8'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.28em] text-amber-200">Rank {match.rank}</p>
                  <h3 className="mt-2 text-xl font-semibold text-white">{match.schemeName}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{match.reason}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onSelectScheme(match)}
                  className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  {labels.selectedScheme}
                </button>
                <button
                  type="button"
                  onClick={() => onApply(match)}
                  disabled={applyingSchemeId === match.schemeId}
                  className="rounded-full bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {applyingSchemeId === match.schemeId ? labels.loading : labels.apply}
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
