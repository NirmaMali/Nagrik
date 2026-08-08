import { useEffect, useState } from 'react';

const initialForm = {
  age: '',
  monthlyIncome: '',
  occupation: '',
  state: 'Karnataka',
  district: 'Bengaluru Urban',
  category: 'general',
  ownsLand: 'false',
};

const stateOptions = [
  'Karnataka',
  'Maharashtra',
  'Tamil Nadu',
  'Kerala',
  'Andhra Pradesh',
  'Telangana',
  'Delhi',
  'Uttar Pradesh',
  'West Bengal',
  'Gujarat',
  'Rajasthan',
  'Other',
];

export default function ProfileForm({ labels, loading, onSubmit, onLoadSchemes, schemes }) {
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    if (schemes.length === 0) {
      onLoadSchemes?.();
    }
  }, [onLoadSchemes, schemes.length]);

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({
      age: Number(form.age),
      monthlyIncome: Number(form.monthlyIncome),
      occupation: form.occupation,
      location: {
        state: form.state,
        district: form.district,
      },
      category: form.category,
      ownsLand: form.ownsLand === 'true',
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 rounded-3xl border border-white/10 bg-white/8 p-6 shadow-glow backdrop-blur-xl">
      <div>
        <h2 className="text-2xl font-semibold text-white">{labels.profileTitle}</h2>
        <p className="mt-1 text-sm text-slate-300">{labels.profileSubtitle}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm text-slate-200">
          <span>{labels.age}</span>
          <input
            type="number"
            min="0"
            max="120"
            required
            value={form.age}
            onChange={(event) => updateField('age', event.target.value)}
            className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none ring-0 placeholder:text-slate-500 focus:border-amber-300"
          />
        </label>

        <label className="grid gap-2 text-sm text-slate-200">
          <span>{labels.monthlyIncome}</span>
          <input
            type="number"
            min="0"
            required
            value={form.monthlyIncome}
            onChange={(event) => updateField('monthlyIncome', event.target.value)}
            className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-amber-300"
          />
        </label>

        <label className="grid gap-2 text-sm text-slate-200 md:col-span-2">
          <span>{labels.occupation}</span>
          <input
            type="text"
            required
            value={form.occupation}
            onChange={(event) => updateField('occupation', event.target.value)}
            placeholder={labels.streetHint}
            className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-amber-300"
          />
        </label>

        <label className="grid gap-2 text-sm text-slate-200">
          <span>{labels.state}</span>
          <select
            value={form.state}
            onChange={(event) => updateField('state', event.target.value)}
            required
            className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-amber-300"
          >
            {stateOptions.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-2 text-sm text-slate-200">
          <span>{labels.district}</span>
          <input
            type="text"
            required
            value={form.district}
            onChange={(event) => updateField('district', event.target.value)}
            className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-amber-300"
          />
        </label>

        <label className="grid gap-2 text-sm text-slate-200">
          <span>{labels.category}</span>
          <select
            value={form.category}
            onChange={(event) => updateField('category', event.target.value)}
            required
            className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-amber-300"
          >
            <option value="general">General</option>
            <option value="obc">OBC</option>
            <option value="sc">SC</option>
            <option value="st">ST</option>
            <option value="ews">EWS</option>
            <option value="bpl">BPL</option>
            <option value="women">Women</option>
          </select>
        </label>

        <label className="grid gap-2 text-sm text-slate-200">
          <span>{labels.ownsLand}</span>
          <select
            value={form.ownsLand}
            onChange={(event) => updateField('ownsLand', event.target.value)}
            className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-amber-300"
          >
            <option value="false">{labels.no}</option>
            <option value="true">{labels.yes}</option>
          </select>
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-2 inline-flex items-center justify-center rounded-2xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading ? labels.loading : labels.submitProfile}
      </button>
    </form>
  );
}
