export default function StatusBadge({ status }) {
  const tone = {
    Submitted: 'bg-sky-500/15 text-sky-200 ring-1 ring-sky-400/30',
    'Under Review': 'bg-amber-500/15 text-amber-100 ring-1 ring-amber-400/30',
    Approved: 'bg-emerald-500/15 text-emerald-100 ring-1 ring-emerald-400/30',
    Rejected: 'bg-rose-500/15 text-rose-100 ring-1 ring-rose-400/30',
  }[status] || 'bg-white/10 text-white';

  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>{status}</span>;
}
