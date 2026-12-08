import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#080912] text-white flex flex-col items-center justify-center px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-[#111A35] border border-[#9275FF]/30 flex items-center justify-center text-[#9275FF] mb-6">
        <Compass className="w-8 h-8" />
      </div>
      <h1 className="font-display text-4xl font-bold mb-2">404 — Page Not Found</h1>
      <p className="text-sm text-[#A9ADC3] max-w-md mb-8">
        The route you requested does not exist in this BriefReady workspace.
      </p>
      <div className="flex gap-3">
        <Link
          to="/"
          className="px-5 py-2.5 rounded-xl border border-white/15 text-sm font-medium hover:bg-white/5 transition"
        >
          Home
        </Link>
        <Link
          to="/dashboard"
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7652EF] to-[#20B9E8] text-sm font-semibold"
        >
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}
