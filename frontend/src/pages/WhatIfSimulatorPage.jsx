import { useState } from 'react';
import { Sliders, Play, AlertCircle, Layers, CheckSquare, ShieldAlert } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import { useActiveAnalysisLoader } from '../hooks/useActiveAnalysisLoader';
import { useProjects } from '../context/ProjectContext';
import api from '../services/api';

const PRESET_SCENARIOS = [
  {
    scenarioName: 'Scenario A: Online payment only',
    changedDecision: 'Support online card and wallet payments via Stripe only',
  },
  {
    scenarioName: 'Scenario B: Cash on delivery only',
    changedDecision: 'Support Cash on Delivery only without online payment gateway',
  },
  {
    scenarioName: 'Scenario C: Both payment methods',
    changedDecision: 'Support both online payment via Stripe and Cash on Delivery',
  },
];

export default function WhatIfSimulatorPage() {
  const { loading, error, project, analysis } = useActiveAnalysisLoader('analysis');
  const { scenarios, setScenarios } = useProjects();

  const [scenarioName, setScenarioName] = useState('');
  const [changedDecision, setChangedDecision] = useState('');
  const [running, setRunning] = useState(false);
  const [simError, setSimError] = useState('');

  const runScenario = async (name, decision) => {
    if (!analysis?._id) return;
    setSimError('');
    setRunning(true);
    try {
      const { data } = await api.post(`/analysis/${analysis._id}/simulate`, {
        scenarioName: name,
        changedDecision: decision,
      });
      setScenarios((prev) => [data.scenario, ...prev]);
      setScenarioName('');
      setChangedDecision('');
    } catch (err) {
      setSimError(err.message);
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runScenario(scenarioName, changedDecision);
  };

  if (loading) {
    return (
      <DashboardLayout title="What-If Simulator">
        <LoadingState label="Loading What-If Simulator..." />
      </DashboardLayout>
    );
  }

  if (error || !analysis) {
    return (
      <DashboardLayout title="What-If Simulator">
        <EmptyState
          icon={Sliders}
          title={error || 'No Analysis Loaded'}
          description="Analyse a client request first so scenarios can be evaluated against real project requirements."
          actionLabel="New Analysis"
          actionTo="/new-analysis"
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="What-If Decision Simulator"
      subtitle={`${project?.title || 'Project'} — Compare alternative requirement decisions before committing scope`}
    >
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-5">
          <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#9275FF]" />
              Simulate a Decision Change
            </h2>

            {simError && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-500/30 p-3 text-xs text-rose-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{simError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs text-[#A9ADC3] mb-1">Scenario Name</label>
              <input
                type="text"
                required
                value={scenarioName}
                onChange={(e) => setScenarioName(e.target.value)}
                placeholder="e.g., Scenario A: Online payment only"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#080912] border border-white/15 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-[#A9ADC3] mb-1">Decision Alternative</label>
              <textarea
                rows={3}
                required
                value={changedDecision}
                onChange={(e) => setChangedDecision(e.target.value)}
                placeholder="Describe the requirement or architecture decision to test..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#080912] border border-white/15 text-sm text-white"
              />
            </div>

            <button
              type="submit"
              disabled={running}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#7652EF] to-[#20B9E8] text-sm font-semibold flex items-center justify-center gap-2 shadow-glow"
            >
              <Play className="w-4 h-4" />
              {running ? 'Simulating...' : 'Run What-If Simulation'}
            </button>
          </form>

          <div className="glass-panel rounded-2xl p-6 space-y-3">
            <h3 className="text-sm font-semibold text-white">Quick Comparison Presets</h3>
            <p className="text-xs text-[#A9ADC3]">
              Compare common e-commerce payment decisions side-by-side without guessing cost or delivery hours.
            </p>
            <div className="space-y-2.5">
              {PRESET_SCENARIOS.map((preset) => (
                <button
                  key={preset.scenarioName}
                  type="button"
                  disabled={running}
                  onClick={() => runScenario(preset.scenarioName, preset.changedDecision)}
                  className="w-full text-left p-3 rounded-xl bg-[#080912]/80 border border-white/10 hover:border-[#20B9E8]/50 transition"
                >
                  <div className="text-xs font-semibold text-[#20B9E8]">{preset.scenarioName}</div>
                  <div className="text-[11px] text-[#A9ADC3] mt-0.5">{preset.changedDecision}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          {scenarios.length === 0 ? (
            <EmptyState
              icon={Sliders}
              title="No Scenarios Simulated Yet"
              description="Choose a quick comparison preset or enter your own decision to inspect affected requirements, new dependencies, testing impact, and risks."
            />
          ) : (
            scenarios.map((sc) => (
              <div key={sc._id} className="glass-panel rounded-2xl p-6 border border-[#9275FF]/25 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">{sc.scenarioName}</h3>
                    <p className="text-xs text-[#A9ADC3] mt-0.5">{sc.changedDecision}</p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#7652EF]/20 text-[#9275FF] border border-[#9275FF]/35">
                    Complexity: {sc.scopeComparison?.complexityLevel || 'Medium'}
                  </span>
                </div>

                <div className="text-xs text-[#20B9E8] bg-[#080912] rounded-xl px-3.5 py-2.5 border border-white/10">
                  Scope Comparison: {sc.scopeComparison?.scopeDelta || 'Evaluated against baseline'}
                </div>

                <div className="grid sm:grid-cols-2 gap-4 text-xs">
                  <div className="rounded-xl bg-[#080912]/80 p-4 border border-white/[0.07] space-y-1.5">
                    <div className="font-semibold text-white flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-[#20B9E8]" />
                      Affected &amp; New Dependencies
                    </div>
                    {(sc.dependencyChanges || []).map((dep) => (
                      <div key={dep} className="text-[#A9ADC3]">&bull; {dep}</div>
                    ))}
                  </div>

                  <div className="rounded-xl bg-[#080912]/80 p-4 border border-white/[0.07] space-y-1.5">
                    <div className="font-semibold text-white flex items-center gap-1.5">
                      <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                      Additional Tasks
                    </div>
                    {(sc.additionalTasks || []).map((t) => (
                      <div key={t} className="text-[#A9ADC3]">&bull; {t}</div>
                    ))}
                  </div>

                  <div className="rounded-xl bg-[#080912]/80 p-4 border border-white/[0.07] space-y-1.5">
                    <div className="font-semibold text-[#F3C36D]">Possible Testing Impact</div>
                    {(sc.testingImpact || []).map((ti) => (
                      <div key={ti} className="text-[#A9ADC3]">&bull; {ti}</div>
                    ))}
                  </div>

                  <div className="rounded-xl bg-[#080912]/80 p-4 border border-white/[0.07] space-y-1.5">
                    <div className="font-semibold text-rose-300 flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      Potential Risks
                    </div>
                    {(sc.potentialImpacts || []).map((r) => (
                      <div key={r} className="text-[#A9ADC3]">&bull; {r}</div>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
