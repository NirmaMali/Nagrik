import StatusBadge from '../components/StatusBadge';

const statusOptions = ['Submitted', 'Under Review', 'Approved', 'Rejected'];

export default function ApplicationStatus({ labels, applications, schemeMap, onRefresh, onUpdateStatus, pendingStatusById, loading }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-slate-950/50 p-6 shadow-glow backdrop-blur-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-white">{labels.statusTitle}</h2>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
        >
          {labels.refresh}
        </button>
      </div>

      <div className="mt-5 space-y-4">
        {applications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-6 text-sm text-slate-300">
            {labels.applicationEmpty}
          </div>
        ) : (
          applications.map((application) => {
            const schemeName = schemeMap[application.schemeId]?.name || 'Unknown scheme';
            const currentStatus = application.status;

            return (
              <article key={application._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-slate-400">Scheme</p>
                    <h3 className="text-lg font-semibold text-white">{schemeName}</h3>
                  </div>
                  <StatusBadge status={currentStatus} />
                </div>

                <p className="mt-2 text-sm text-slate-300">Submitted at {new Date(application.submittedAt).toLocaleString()}</p>
                <p className="mt-1 text-sm text-slate-300">Updated at {new Date(application.updatedAt).toLocaleString()}</p>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <label className="text-sm text-slate-200">
                    <span className="mb-2 block text-xs uppercase tracking-[0.2em] text-slate-400">Status</span>
                    <select
                      value={pendingStatusById[application._id] || currentStatus}
                      onChange={(event) => onUpdateStatus(application._id, event.target.value)}
                      className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-2 text-white outline-none"
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(application._id, pendingStatusById[application._id] || currentStatus, true)}
                    disabled={loading === application._id}
                    className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {loading === application._id ? labels.loading : labels.saveStatus}
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
