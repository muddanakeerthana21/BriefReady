import { Loader2 } from 'lucide-react';

export default function LoadingState({ label = 'Processing request intelligence...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
      <div className="relative mb-4">
        <div className="absolute inset-0 rounded-full bg-[#7652EF]/30 blur-xl animate-pulse" />
        <Loader2 className="w-9 h-9 text-[#9275FF] animate-spin relative z-10" />
      </div>
      <p className="text-sm font-medium text-[#A9ADC3]">{label}</p>
    </div>
  );
}
