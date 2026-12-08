import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Sparkles, Wand2, AlertCircle, Cpu } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { useProjects } from '../context/ProjectContext';

const SAMPLE_PROMPTS = [
  {
    label: 'Vague E-Commerce Request',
    title: 'Modern E-Commerce Website',
    clientName: 'Retail Client',
    text: 'Build a modern e-commerce website quickly with user login and product management. Customers should be able to purchase products.',
  },
  {
    label: 'Contradictory SaaS Portal',
    title: 'B2B Client Portal',
    clientName: 'Apex Consulting',
    text: 'Create an attractive SaaS dashboard for our consulting team with reporting and email notifications. Website should be accessible only to registered users. Visitors should be able to browse all pages without logging in. Also add mobile apps for iOS and Android etc.',
  },
];

export default function NewAnalysisPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setActiveProject, setActiveAnalysis } = useProjects();

  const existingProjectId = searchParams.get('projectId') || '';

  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [originalRequest, setOriginalRequest] = useState('');
  const [useLlm, setUseLlm] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (existingProjectId) {
      api
        .get(`/projects/${existingProjectId}`)
        .then(({ data }) => {
          if (data.project) {
            setTitle(data.project.title);
            setClientName(data.project.clientName || '');
            setOriginalRequest(data.project.originalRequest || '');
          }
        })
        .catch(() => {});
    }
  }, [existingProjectId]);

  const applySample = (sample) => {
    setTitle(sample.title);
    setClientName(sample.clientName);
    setOriginalRequest(sample.text);
    setError('');
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');

    if (originalRequest.trim().length < 10) {
      setError('Please enter a client request of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/analysis', {
        ...(existingProjectId ? { projectId: existingProjectId } : {}),
        title: title.trim() || 'Untitled Client Brief',
        clientName: clientName.trim() || 'Client',
        originalRequest: originalRequest.trim(),
        useLlm,
      });

      setActiveProject(data.project);
      setActiveAnalysis(data.analysis);
      navigate(`/analysis/${data.analysis._id}`);
    } catch (err) {
      setError(err.message || 'Analysis failed. Make sure the backend and AI service are running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="New Requirement Analysis"
      subtitle="Paste a raw client message to extract evidence-backed requirements, gaps, dependencies, and Domino risks."
    >
      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          <form onSubmit={handleAnalyze} className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
            {error && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-500/35 p-4 flex items-start gap-3 text-sm text-rose-200">
                <AlertCircle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#A9ADC3] mb-1.5">Project Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Modern E-Commerce Storefront"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#080912] border border-white/15 text-white text-sm focus:outline-none focus:border-[#9275FF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A9ADC3] mb-1.5">Client Name (Optional)</label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g., Vanguard Retail Co."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#080912] border border-white/15 text-white text-sm focus:outline-none focus:border-[#9275FF]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-[#A9ADC3]">Client&apos;s Original Project Request</label>
                <span className="text-[11px] text-[#A9ADC3]">{originalRequest.length} chars</span>
              </div>
              <textarea
                rows={8}
                required
                value={originalRequest}
                onChange={(e) => setOriginalRequest(e.target.value)}
                placeholder="Paste the client's email, chat message, or discovery summary here..."
                className="w-full px-4 py-3 rounded-2xl bg-[#080912] border border-white/15 text-white text-sm leading-relaxed focus:outline-none focus:border-[#9275FF]"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-white/10">
              <label className="inline-flex items-center gap-2.5 text-xs text-[#A9ADC3] cursor-pointer">
                <input
                  type="checkbox"
                  checked={useLlm}
                  onChange={(e) => setUseLlm(e.target.checked)}
                  className="rounded border-white/20 bg-[#080912] text-[#7652EF]"
                />
                <Cpu className="w-4 h-4 text-[#20B9E8]" />
                <span>Enable LLM enrichment when API key is configured (with rule-based NLP fallback)</span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-[#7652EF] via-[#9275FF] to-[#20B9E8] text-white font-semibold text-sm shadow-glow hover:opacity-95 disabled:opacity-60 transition"
              >
                <Sparkles className="w-4 h-4" />
                {submitting ? 'Analysing Request...' : 'Analyse Request'}
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Wand2 className="w-4 h-4 text-[#F3C36D]" />
              Load Sample Client Requests
            </div>
            <p className="text-xs text-[#A9ADC3] leading-relaxed">
              Test the hybrid NLP analyzer with realistic ambiguous or contradictory client messages.
            </p>
            <div className="space-y-3">
              {SAMPLE_PROMPTS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => applySample(s)}
                  className="w-full text-left p-3.5 rounded-xl bg-[#080912]/80 border border-white/10 hover:border-[#9275FF]/50 transition"
                >
                  <div className="text-xs font-semibold text-[#9275FF]">{s.label}</div>
                  <div className="text-xs text-[#A9ADC3] mt-1 line-clamp-2">{s.text}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-6 space-y-2 text-xs text-[#A9ADC3]">
            <div className="text-sm font-semibold text-white">Evidence Guarantee</div>
            <p className="leading-relaxed">
              BriefReady never marks a requirement as <span className="text-emerald-300">Confirmed</span> unless
              direct supporting phrase evidence exists in the message above.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
