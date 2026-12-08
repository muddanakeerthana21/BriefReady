import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  ShieldAlert,
  GitBranch,
  Zap,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  FileCheck2,
  Users,
  Code2,
  Layers,
  ChevronRight,
  Lock,
} from 'lucide-react';
import Navbar from '../components/navbar/Navbar';
import BrandLogo from '../components/common/BrandLogo';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

const CORE_FEATURES = [
  {
    icon: CheckCircle2,
    title: 'Confirmed vs. Unclear vs. Missing',
    desc: 'Every extracted requirement is anchored to an exact phrase from the client message—never mistaking assumptions for fact.',
    accent: 'text-emerald-300 border-emerald-500/25 bg-emerald-500/10',
  },
  {
    icon: AlertTriangle,
    title: 'Vague Term & Contradiction Radar',
    desc: 'Detects subjective terms like "modern" or "quickly" and flags conflicting statements before sprint planning.',
    accent: 'text-[#F3C36D] border-[#F3C36D]/25 bg-[#F3C36D]/10',
  },
  {
    icon: Zap,
    title: 'Domino Effect Prediction',
    desc: 'Traces how a single missing decision—like payment gateway choice—cascades into backend, QA, and launch risks.',
    accent: 'text-[#9275FF] border-[#7652EF]/30 bg-[#7652EF]/15',
  },
  {
    icon: GitBranch,
    title: 'Interactive Dependency Mapping',
    desc: 'Explore upstream prerequisites and downstream deliverables in a live React Flow architecture graph.',
    accent: 'text-[#20B9E8] border-[#20B9E8]/25 bg-[#20B9E8]/10',
  },
  {
    icon: Sliders,
    title: 'What-If Decision Simulator',
    desc: 'Compare online payments vs. Cash on Delivery vs. MVP cuts with transparent task, testing, and risk deltas.',
    accent: 'text-[#9275FF] border-[#9275FF]/25 bg-[#9275FF]/15',
  },
  {
    icon: ShieldAlert,
    title: 'Assumption Firewall & Brief Export',
    desc: 'Separates explicit client facts from developer assumptions and exports a 12-section editable Project Brief PDF.',
    accent: 'text-[#F3C36D] border-[#F3C36D]/25 bg-[#F3C36D]/10',
  },
];

const HOW_STEPS = [
  {
    step: '01',
    title: 'Paste the Raw Client Request',
    desc: 'Drop in an email thread, Slack message, or discovery note—even if it is only two vague sentences.',
  },
  {
    step: '02',
    title: 'Hybrid NLP & Rule Intelligence',
    desc: 'spaCy, NLTK, deterministic requirement rules, and optional LLM enrichment classify evidence, gaps, and conflicts.',
  },
  {
    step: '03',
    title: 'Inspect Impact & Clarify Early',
    desc: 'Explore Domino chains, dependency maps, What-If scenarios, and send prioritized follow-up questions to your client.',
  },
  {
    step: '04',
    title: 'Lock & Export the Project Brief',
    desc: 'Approve confirmed scope, label unresolved items "To be confirmed", and export a signed-off PDF brief.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#080912] text-white overflow-x-hidden">
      <Navbar />

      {/* HERO SECTION */}
      <section id="hero" className="relative min-h-screen flex items-center pt-24 pb-20 overflow-hidden">
        {/* Cinematic Dark Royal Backdrop */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 left-1/4 w-[640px] h-[640px] rounded-full bg-[#7652EF]/20 blur-[150px]" />
          <div className="absolute top-1/3 -right-24 w-[520px] h-[520px] rounded-full bg-[#20B9E8]/15 blur-[140px]" />
          <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#080912] to-transparent" />
          {/* Subtle architectural grid */}
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #9275FF 1px, transparent 1px), linear-gradient(to bottom, #9275FF 1px, transparent 1px)',
              backgroundSize: '64px 64px',
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <motion.div
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                custom={0}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#111A35]/80 border border-[#9275FF]/30 text-xs font-medium text-[#9275FF] mb-6"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F3C36D]" />
                <span>AI-Powered Requirement Intelligence Platform</span>
              </motion.div>

              <motion.h1
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                custom={1}
                className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]"
              >
                <span className="text-royal-gradient">Your Projects.</span>
                <br />
                <span className="text-white">Your Clarity.</span>
                <br />
                <span className="bg-gradient-to-r from-[#20B9E8] via-[#9275FF] to-[#F3C36D] bg-clip-text text-transparent">
                  Your Confidence.
                </span>
              </motion.h1>

              <motion.p
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                custom={2}
                className="mt-6 text-base sm:text-lg text-[#A9ADC3] max-w-2xl leading-relaxed"
              >
                Transform confusing client requests into intelligent project plans. Discover missing requirements,
                predict project impacts and make smarter decisions before development begins.
              </motion.p>

              <motion.div
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                custom={3}
                className="mt-9 flex flex-wrap items-center gap-4"
              >
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#7652EF] via-[#9275FF] to-[#20B9E8] text-white font-semibold text-sm sm:text-base shadow-glow hover:scale-[1.02] transition-transform"
                >
                  Start Analysing
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#features"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#10111D] border border-[#9275FF]/30 text-white font-semibold text-sm sm:text-base hover:bg-[#111A35] hover:border-[#9275FF]/60 transition"
                >
                  Explore Features
                  <ChevronRight className="w-4 h-4 text-[#20B9E8]" />
                </a>
              </motion.div>

              <motion.div
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                custom={4}
                className="mt-10 grid grid-cols-3 gap-6 max-w-lg pt-8 border-t border-white/10"
              >
                <div>
                  <div className="font-display text-2xl font-bold text-white">100%</div>
                  <div className="text-xs text-[#A9ADC3] mt-0.5">Phrase-Evidenced Claims</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-bold text-[#20B9E8]">14</div>
                  <div className="text-xs text-[#A9ADC3] mt-0.5">Intelligence Modules</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-bold text-[#F3C36D]">PDF</div>
                  <div className="text-xs text-[#A9ADC3] mt-0.5">Client-Ready Briefs</div>
                </div>
              </motion.div>
            </div>

            {/* Right Cinematic Preview Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="lg:col-span-5"
            >
              <div className="relative">
                <div className="absolute -inset-1 rounded-3xl bg-gradient-to-br from-[#7652EF]/40 via-[#20B9E8]/25 to-[#F3C36D]/25 blur-xl opacity-75" />
                <div className="relative glass-panel rounded-3xl p-6 border border-[#9275FF]/25 shadow-2xl space-y-5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div>
                      <span className="text-[11px] uppercase tracking-widest text-[#20B9E8] font-semibold">
                        Live Intelligence Preview
                      </span>
                      <h3 className="text-sm font-semibold text-white mt-0.5">E-Commerce Storefront Request</h3>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F3C36D]/15 text-[#F3C36D] border border-[#F3C36D]/30">
                      Readiness: 42/100
                    </span>
                  </div>

                  <div className="rounded-xl bg-[#080912]/80 border border-white/10 p-3.5 text-xs text-[#A9ADC3] italic leading-relaxed">
                    &ldquo;Build a <span className="text-[#F3C36D] underline decoration-dotted">modern</span> e-commerce
                    website <span className="text-[#F3C36D] underline decoration-dotted">quickly</span> with{' '}
                    <span className="text-emerald-300">user login</span> and{' '}
                    <span className="text-emerald-300">product management</span>...&rdquo;
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-2.5">
                      <div className="text-lg font-bold text-emerald-300">4</div>
                      <div className="text-[11px] text-[#A9ADC3]">Confirmed</div>
                    </div>
                    <div className="rounded-xl bg-[#F3C36D]/10 border border-[#F3C36D]/25 p-2.5">
                      <div className="text-lg font-bold text-[#F3C36D]">3</div>
                      <div className="text-[11px] text-[#A9ADC3]">Unclear</div>
                    </div>
                    <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 p-2.5">
                      <div className="text-lg font-bold text-rose-300">7</div>
                      <div className="text-[11px] text-[#A9ADC3]">Missing</div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#111A35]/70 border border-[#7652EF]/30 p-3.5 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#9275FF]">
                      <Zap className="w-3.5 h-3.5 text-[#F3C36D]" />
                      Domino Effect Alert (Potential Impact)
                    </div>
                    <div className="text-xs text-[#A9ADC3] space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                        Missing Payment Gateway Details
                      </div>
                      <div className="pl-3 text-[11px] text-[#A9ADC3]/80">
                        &darr; Checkout Architecture &amp; Payment QA Remain Pending
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 1. FEATURES SHOWCASE */}
      <section id="features" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#20B9E8]">Core Capabilities</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-3">
              Built to Catch Every Hidden Gap Before Code Starts
            </h2>
            <p className="text-[#A9ADC3] mt-4">
              BriefReady turns unstructured client notes into verifiable scope, dependency maps, and signed-off briefs.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CORE_FEATURES.map((f, idx) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  variants={fadeUp}
                  custom={idx * 0.5}
                  className="glass-panel glass-panel-hover rounded-2xl p-6"
                >
                  <div className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-5 ${f.accent}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white mb-2">{f.title}</h3>
                  <p className="text-sm text-[#A9ADC3] leading-relaxed">{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. HOW BRIEFREADY WORKS */}
      <section id="how-it-works" className="py-24 bg-[#10111D]/60 border-y border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9275FF]">Workflow</span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2">How BriefReady Works</h2>
            </div>
            <p className="text-sm text-[#A9ADC3] max-w-md">
              A deterministic + AI hybrid pipeline designed so nothing is silently assumed or fabricated.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_STEPS.map((s) => (
              <div key={s.step} className="glass-panel rounded-2xl p-6 relative overflow-hidden">
                <span className="font-display text-4xl font-extrabold text-[#7652EF]/25">{s.step}</span>
                <h3 className="font-display text-lg font-semibold text-white mt-3 mb-2">{s.title}</h3>
                <p className="text-sm text-[#A9ADC3] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. REQUIREMENT INTELLIGENCE SHOWCASE */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
              Evidence-First Classification
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-3">
              Zero Hallucinated Requirements. Every Claim Has Proof.
            </h2>
            <p className="text-[#A9ADC3] mt-4 leading-relaxed">
              Unlike generic chat tools that invent project specs, BriefReady enforces an Assumption Firewall. Confirmed
              requirements must cite exact evidence from the client&apos;s words. Ambiguities and missing details are
              surfaced separately for client approval.
            </p>
            <div className="mt-6 space-y-3 text-sm text-[#A9ADC3]">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Separates Explicit Client Statements, AI Interpretations, and Developer Assumptions</span>
              </div>
              <div className="flex items-center gap-3">
                <HelpCircle className="w-4 h-4 text-[#F3C36D] shrink-0" />
                <span>Generates prioritized Critical, Important, and Optional follow-up questions</span>
              </div>
              <div className="flex items-center gap-3">
                <FileCheck2 className="w-4 h-4 text-[#20B9E8] shrink-0" />
                <span>Produces Definition of Done criteria with &ldquo;To be confirmed&rdquo; guards</span>
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 border border-white/10 space-y-4">
            <div className="flex items-center justify-between text-xs text-[#A9ADC3] pb-3 border-b border-white/10">
              <span>Evidence Classification Breakdown</span>
              <span className="text-emerald-300 font-medium">Assumption Firewall Active</span>
            </div>
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-semibold text-white">Product management</span>
                <span className="text-xs text-emerald-300">Confirmed</span>
              </div>
              <p className="text-xs text-[#A9ADC3]">
                Evidence: &ldquo;...with user login and product management.&rdquo;
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F3C36D]/10 border border-[#F3C36D]/25">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-semibold text-white">Vague Term: &ldquo;quickly&rdquo;</span>
                <span className="text-xs text-[#F3C36D]">Unclear</span>
              </div>
              <p className="text-xs text-[#A9ADC3]">
                Needs clarification: Confirm target launch date and whether phased MVP delivery is acceptable.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/25">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-semibold text-white">Payment gateway details</span>
                <span className="text-xs text-rose-300">Missing</span>
              </div>
              <p className="text-xs text-[#A9ADC3]">
                Not stated in original client message. Required before checkout architecture starts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4, 5, 6: DOMINO EFFECT, DEPENDENCY MAPPING & WHAT-IF SIMULATOR */}
      <section className="py-24 bg-[#10111D]/60 border-y border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          {/* Domino Effect Showcase */}
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F3C36D]">
                Signature Feature
              </span>
              <h2 className="font-display text-3xl font-bold mt-2">Domino Effect Analysis</h2>
              <p className="text-[#A9ADC3] mt-4 text-sm leading-relaxed">
                See how one unresolved requirement ripples across backend architecture, integration decisions, QA
                testing, and delivery timelines—clearly labeled as potential downstream impacts so teams act early.
              </p>
            </div>
            <div className="lg:col-span-7 glass-panel rounded-3xl p-6 border border-[#7652EF]/25">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {[
                  'Missing Payment Gateway',
                  'Architecture Unfinalised',
                  'Backend Integration Pending',
                  'QA Blocked',
                ].map((step, i) => (
                  <div key={step} className="flex-1 flex items-center gap-2">
                    <div className="w-full rounded-xl bg-[#080912] border border-[#9275FF]/25 p-3 text-center">
                      <div className="text-[10px] uppercase text-[#F3C36D] font-semibold">Step {i + 1}</div>
                      <div className="text-xs font-medium text-white mt-1">{step}</div>
                    </div>
                    {i < 3 && <ArrowRight className="w-4 h-4 text-[#20B9E8] shrink-0 hidden sm:block" />}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Dependency Mapping & What-If Simulator */}
          <div className="grid md:grid-cols-2 gap-8">
            <div className="glass-panel rounded-3xl p-8 border border-[#20B9E8]/25">
              <div className="w-11 h-11 rounded-xl bg-[#20B9E8]/15 border border-[#20B9E8]/30 flex items-center justify-center text-[#20B9E8] mb-5">
                <GitBranch className="w-5 h-5" />
              </div>
              <h3 className="font-display text-2xl font-bold mb-3">Visual Dependency Mapping</h3>
              <p className="text-sm text-[#A9ADC3] leading-relaxed mb-5">
                Interactive React Flow graphs map upstream prerequisites to downstream deliverables, highlight
                unresolved blockers, and let you review or edit custom dependencies.
              </p>
              <div className="text-xs font-mono text-[#20B9E8] bg-[#080912] rounded-xl p-3.5 border border-white/10">
                Payment Gateway &rarr; Payment Integration &rarr; Transaction Validation &rarr; Payment Testing
              </div>
            </div>

            <div className="glass-panel rounded-3xl p-8 border border-[#9275FF]/25">
              <div className="w-11 h-11 rounded-xl bg-[#7652EF]/20 border border-[#9275FF]/35 flex items-center justify-center text-[#9275FF] mb-5">
                <Sliders className="w-5 h-5" />
              </div>
              <h3 className="font-display text-2xl font-bold mb-3">What-If Decision Simulator</h3>
              <p className="text-sm text-[#A9ADC3] leading-relaxed mb-5">
                Test architecture choices side-by-side—such as Online Payment Only vs. Cash on Delivery vs. Both—and
                inspect new dependencies, QA testing scope, and risk trade-offs without guesswork.
              </p>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-[#080912] p-2.5 border border-white/10 text-[#A9ADC3]">Scenario A: Stripe</div>
                <div className="rounded-lg bg-[#080912] p-2.5 border border-white/10 text-[#A9ADC3]">Scenario B: COD</div>
                <div className="rounded-lg bg-[#7652EF]/20 p-2.5 border border-[#9275FF]/40 text-white font-medium">
                  Scenario C: Both
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. BENEFITS FOR DEVELOPERS, CLIENTS & TEAMS */}
      <section id="benefits" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9275FF]">Who It Helps</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2">
              Alignment Across Every Stakeholder
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Code2,
                title: 'For Freelancers & Developers',
                points: [
                  'Prevent unpaid scope creep from vague adjectives',
                  'Identify technical blockers before writing line one',
                  'Track every client decision with timestamps',
                ],
              },
              {
                icon: Users,
                title: 'For Clients & Founders',
                points: [
                  'Answer focused, jargon-free clarification questions',
                  'Understand how feature choices affect testing & delivery',
                  'Receive a transparent, readable Project Brief PDF',
                ],
              },
              {
                icon: Layers,
                title: 'For Product & Agency Teams',
                points: [
                  'Standardize intake across discovery calls & emails',
                  'Catch requirement contradictions automatically',
                  'Export clear Definition of Done acceptance checklists',
                ],
              },
            ].map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="glass-panel rounded-2xl p-7">
                  <div className="w-11 h-11 rounded-xl bg-[#111A35] border border-[#9275FF]/30 flex items-center justify-center text-[#20B9E8] mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-xl font-bold mb-4">{b.title}</h3>
                  <ul className="space-y-3 text-sm text-[#A9ADC3]">
                    {b.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#9275FF] mt-0.5 shrink-0" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. FINAL CALL TO ACTION */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto relative rounded-3xl overflow-hidden border border-[#9275FF]/30 bg-gradient-to-br from-[#111A35] via-[#10111D] to-[#080912] p-10 sm:p-16 text-center shadow-glow">
          <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-[#7652EF]/25 blur-[110px]" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-[#F3C36D] mb-5">
              <Lock className="w-3.5 h-3.5" />
              <span>Private Project Workspace • Real MongoDB Persistence</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold">
              Ready to Turn Vague Requests Into Clear Plans?
            </h2>
            <p className="text-[#A9ADC3] max-w-2xl mx-auto mt-4">
              Create your BriefReady account, paste your next client message, and generate an evidence-backed project
              brief in seconds.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#7652EF] to-[#20B9E8] text-white font-semibold shadow-glow hover:opacity-95 transition"
              >
                Start Analysing Free
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl border border-white/15 bg-white/5 text-white font-semibold hover:bg-white/10 transition"
              >
                Sign In to Workspace
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 9. PROFESSIONAL FOOTER */}
      <footer className="border-t border-white/[0.06] bg-[#080912] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <BrandLogo showTagline />
          <div className="flex flex-wrap items-center gap-6 text-sm text-[#A9ADC3]">
            <a href="#features" className="hover:text-white transition">Features</a>
            <a href="#how-it-works" className="hover:text-white transition">How It Works</a>
            <a href="#benefits" className="hover:text-white transition">About</a>
            <Link to="/login" className="hover:text-white transition">Login</Link>
            <Link to="/signup" className="hover:text-white transition">Get Started</Link>
          </div>
          <p className="text-xs text-[#A9ADC3]/70">
            &copy; {new Date().getFullYear()} BriefReady. Built for clear software planning.
          </p>
        </div>
      </footer>
    </div>
  );
}
