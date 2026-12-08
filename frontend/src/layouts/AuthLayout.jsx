import { Link } from 'react-router-dom';
import BrandLogo from '../components/common/BrandLogo';

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-[#080912] relative flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Ambient Royal Glow */}
      <div className="pointer-events-none absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-[#7652EF]/20 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 w-[520px] h-[520px] rounded-full bg-[#20B9E8]/15 blur-[130px]" />

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-6">
          <Link to="/">
            <BrandLogo size="lg" showTagline />
          </Link>
        </div>

        <div className="glass-panel rounded-3xl p-8 shadow-2xl border border-[#9275FF]/20">
          <div className="mb-6 text-center">
            <h1 className="font-display text-2xl font-bold text-white">{title}</h1>
            <p className="text-sm text-[#A9ADC3] mt-1.5">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
