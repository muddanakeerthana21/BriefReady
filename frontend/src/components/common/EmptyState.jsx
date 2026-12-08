import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function EmptyState({
  icon: Icon = Sparkles,
  title = 'Nothing here yet',
  description = 'Start a new requirement analysis to populate this workspace.',
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="glass-panel rounded-2xl p-10 text-center max-w-xl mx-auto">
      <div className="w-12 h-12 rounded-xl bg-[#7652EF]/15 border border-[#7652EF]/30 flex items-center justify-center mx-auto mb-4 text-[#9275FF]">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-lg font-display font-semibold text-white mb-2">{title}</h3>
      <p className="text-sm text-[#A9ADC3] mb-6 leading-relaxed">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7652EF] to-[#20B9E8] text-white font-medium text-sm shadow-glow hover:opacity-95 transition"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7652EF] to-[#20B9E8] text-white font-medium text-sm shadow-glow hover:opacity-95 transition"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
