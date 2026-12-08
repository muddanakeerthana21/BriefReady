import { Zap, ArrowDown, AlertTriangle, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatusBadge from '../components/common/StatusBadge';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import { useActiveAnalysisLoader } from '../hooks/useActiveAnalysisLoader';

export default function DominoEffectPage() {
  const { loading, error, project, analysis } = useActiveAnalysisLoader('analysis');

  if (loading) {
    return (
      <DashboardLayout title="Domino Effect Analysis">
        <LoadingState label="Tracing potential Domino Effect impact chains..." />
      </DashboardLayout>
    );
  }

  if (error || !analysis) {
    return (
      <DashboardLayout title="Domino Effect Analysis">
        <EmptyState
          icon={Zap}
          title={error || 'No Domino Analysis Available'}
          description="Analyse a client request first to visualize how unresolved items ripple across deliverables."
          actionLabel="Start New Analysis"
          actionTo="/new-analysis"
        />
      </DashboardLayout>
    );
  }

  const chains = analysis.dominoChains || [];

  return (
    <DashboardLayout
      title="Domino Effect Analysis"
      subtitle={`${project?.title || 'Project'} — Potential cascading impacts from unresolved or unclear requirements`}
    >
      <div className="space-y-6">
        <div className="rounded-2xl bg-[#111A35]/70 border border-[#F3C36D]/30 p-4 flex items-start gap-3 text-xs text-[#F3C36D]">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Predictions shown below are <strong>potential downstream impacts</strong> inferred from dependency rules and
            unresolved requirements—not guaranteed outcomes.
          </span>
        </div>

        {chains.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="No Domino Risk Chains Flagged"
            description="All major requirement categories appear resolved in this analysis."
          />
        ) : (
          <div className="space-y-6">
            {chains.map((chain) => (
              <div key={chain.id} className="glass-panel rounded-3xl p-6 sm:p-7 border border-[#9275FF]/25 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#7652EF]/20 border border-[#9275FF]/35 flex items-center justify-center text-[#F3C36D]">
                      <Zap className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs text-[#A9ADC3]">Triggering Unresolved Requirement</div>
                      <h3 className="font-display text-lg font-bold text-white">{chain.triggerRequirement}</h3>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={chain.triggerStatus} />
                    <StatusBadge status={chain.riskLevel} label={`${chain.riskLevel} risk`} />
                    <StatusBadge status={chain.priority} label={`${chain.priority} priority`} />
                  </div>
                </div>

                {/* Visual Cascade Chain */}
                <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
                  {(chain.steps || []).map((step, idx) => (
                    <div key={step} className="flex-1 flex flex-col md:flex-row items-center gap-2">
                      <div
                        className={`w-full rounded-xl p-3.5 border text-center ${
                          idx === 0
                            ? 'bg-rose-500/10 border-rose-500/35 text-rose-200'
                            : idx === chain.steps.length - 1
                            ? 'bg-[#F3C36D]/10 border-[#F3C36D]/35 text-[#F3C36D]'
                            : 'bg-[#080912]/90 border-[#9275FF]/25 text-white'
                        }`}
                      >
                        <div className="text-[10px] uppercase tracking-wider opacity-75">Stage {idx + 1}</div>
                        <div className="text-xs font-semibold mt-1">{step}</div>
                      </div>
                      {idx < chain.steps.length - 1 && (
                        <ArrowDown className="w-4 h-4 text-[#20B9E8] shrink-0 md:-rotate-90" />
                      )}
                    </div>
                  ))}
                </div>

                <div className="grid md:grid-cols-3 gap-4 text-xs">
                  <div className="rounded-xl bg-[#080912]/80 border border-white/10 p-4">
                    <div className="text-[#20B9E8] font-semibold mb-1">Direct Impact</div>
                    <p className="text-[#A9ADC3] leading-relaxed">{chain.directImpact}</p>
                  </div>
                  <div className="rounded-xl bg-[#080912]/80 border border-white/10 p-4">
                    <div className="text-[#9275FF] font-semibold mb-1">Secondary Impact</div>
                    <p className="text-[#A9ADC3] leading-relaxed">{chain.secondaryImpact}</p>
                  </div>
                  <div className="rounded-xl bg-[#080912]/80 border border-white/10 p-4">
                    <div className="text-emerald-300 font-semibold mb-1">Recommended Action</div>
                    <p className="text-[#A9ADC3] leading-relaxed">{chain.recommendedAction}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#A9ADC3]">Potentially Affected Deliverables:</span>
                  {(chain.affectedDeliverables || []).map((del) => (
                    <span
                      key={del}
                      className="px-2.5 py-1 rounded-lg bg-[#111A35] border border-white/10 text-white"
                    >
                      {del}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
