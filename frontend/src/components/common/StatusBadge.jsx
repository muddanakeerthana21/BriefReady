const BADGE_STYLES = {
  confirmed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  unclear: 'bg-[#F3C36D]/15 text-[#F3C36D] border-[#F3C36D]/35',
  missing: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  critical: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
  high: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  important: 'bg-[#F3C36D]/15 text-[#F3C36D] border-[#F3C36D]/35',
  medium: 'bg-[#F3C36D]/15 text-[#F3C36D] border-[#F3C36D]/35',
  optional: 'bg-[#20B9E8]/15 text-[#20B9E8] border-[#20B9E8]/35',
  low: 'bg-[#20B9E8]/15 text-[#20B9E8] border-[#20B9E8]/35',
  to_be_confirmed: 'bg-[#F3C36D]/15 text-[#F3C36D] border-[#F3C36D]/35',
  analyzed: 'bg-[#20B9E8]/15 text-[#20B9E8] border-[#20B9E8]/35',
  in_review: 'bg-[#9275FF]/15 text-[#9275FF] border-[#9275FF]/35',
  brief_finalized: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
  draft: 'bg-slate-500/15 text-[#A9ADC3] border-slate-500/30',
};

export default function StatusBadge({ status, label }) {
  const key = (status || 'draft').toLowerCase();
  const style = BADGE_STYLES[key] || 'bg-[#111A35] text-[#A9ADC3] border-white/10';
  const display = label || String(status || '').replace(/_/g, ' ');

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${style}`}
    >
      {display}
    </span>
  );
}
