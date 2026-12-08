export default function BrandLogo({ size = 'md', showTagline = false }) {
  const sizes = {
    sm: 'h-8 w-8',
    md: 'h-9 w-9',
    lg: 'h-11 w-11',
  };

  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex items-center justify-center">
        <div className="absolute inset-0 rounded-xl bg-[#7652EF]/35 blur-md" />
        <img src="/logo.svg" alt="BriefReady Logo" className={`${sizes[size] || sizes.md} relative z-10`} />
      </div>
      <div className="flex flex-col">
        <span className="font-display font-bold tracking-tight text-lg text-white leading-none">
          Brief<span className="text-[#9275FF]">Ready</span>
        </span>
        {showTagline && (
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#A9ADC3] mt-1">
            Requirement Intelligence
          </span>
        )}
      </div>
    </div>
  );
}
