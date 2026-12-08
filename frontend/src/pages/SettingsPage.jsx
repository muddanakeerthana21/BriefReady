import { useState } from 'react';
import { Save, CheckCircle2, Cpu } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const [defaultUseLlm, setDefaultUseLlm] = useState(user?.profile?.defaultUseLlm ?? true);
  const [saved, setSaved] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved('');
    try {
      await updateProfile({ profile: { defaultUseLlm } });
      setSaved('Workspace preferences saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Workspace Settings" subtitle="Configure AI/NLP behavior and BriefReady defaults.">
      <form onSubmit={handleSave} className="max-w-2xl glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
        {saved && (
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-3 flex items-center gap-2 text-xs text-emerald-200">
            <CheckCircle2 className="w-4 h-4" />
            <span>{saved}</span>
          </div>
        )}

        <div className="flex items-start justify-between gap-4 p-4 rounded-xl bg-[#080912]/70 border border-white/10">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Cpu className="w-4 h-4 text-[#20B9E8]" />
              Hybrid LLM Enrichment by Default
            </div>
            <p className="text-xs text-[#A9ADC3] mt-1 leading-relaxed">
              When enabled, the Python AI service attempts configurable LLM enrichment when an API key is present and
              transparently falls back to deterministic rule-based NLP otherwise.
            </p>
          </div>
          <input
            type="checkbox"
            checked={defaultUseLlm}
            onChange={(e) => setDefaultUseLlm(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-white/20 bg-[#080912] text-[#7652EF]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7652EF] to-[#20B9E8] text-sm font-semibold"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </DashboardLayout>
  );
}
