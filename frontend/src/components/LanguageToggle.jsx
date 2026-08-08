import { languageOptions } from '../i18n';

export default function LanguageToggle({ language, onChange, labels }) {
  return (
    <label className="grid gap-2 rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-sm text-white shadow-glow backdrop-blur">
      <span className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-300">{labels.language}</span>
      <select
        value={language}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-[12rem] rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-white outline-none transition focus:border-amber-300"
      >
        {languageOptions.map((option) => (
          <option key={option.code} value={option.code}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
