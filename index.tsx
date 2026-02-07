import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { 
  Briefcase, 
  Target, 
  Users, 
  MessageSquare, 
  FileText, 
  ChevronRight, 
  ChevronLeft, 
  Sparkles, 
  Save, 
  Download, 
  Copy, 
  RotateCcw,
  Check,
  Layout,
  TrendingUp,
  Shield,
  Zap,
  Loader2
} from 'lucide-react';

// --- Types ---

interface ProductContext {
  productName: string;
  valueProp: string;
  category: string;
  pricingModel: string;
  outcomeMetric: string;
}

interface TargetMarket {
  industry: string;
  companySize: string;
  region: string;
  buyerType: string;
}

interface ProblemContext {
  pains: string;
  differentiators: string;
  proof: string;
}

interface Constraints {
  tone: string;
  riskTolerance: string;
  mustInclude: string;
  mustAvoid: string;
}

interface WizardState {
  step1: ProductContext;
  step2: TargetMarket;
  step3: ProblemContext;
  step4: Constraints;
  step5: { personas: string[] };
}

// Output Types matching JSON Schema
interface GeneratedICP {
  name: string;
  firmographics: string;
  bestFitSignals: string[];
  buyingTriggers: string[];
  disqualifiers: string[];
  primaryKPI: string;
  topObjections: string[];
}

interface GeneratedPersona {
  name: string;
  role: string;
  dayInLife: string[];
  jtbd: string[];
  pains: string[];
  outcomes: string[];
  objections: string[];
  decisionCriteria: string[];
  influenceMap: string;
}

interface MatrixRow {
  persona: string;
  angle: string;
  hook: string;
  proof: string;
  cta: string;
  channels: string[];
  landingPageSection: string;
  confidenceScore: string;
}

interface GeneratedCopy {
  personaName: string;
  adHooks: string[];
  emailSubjects: string[];
  landingPageHeroes: string[];
  ctas: string[];
}

interface StrategyBrief {
  icp: GeneratedICP;
  personas: GeneratedPersona[];
  matrix: MatrixRow[];
  copy: GeneratedCopy[];
  assumptions: string[];
}

// --- Constants & Demo Data ---

const DEMO_INPUT: WizardState = {
  step1: {
    productName: "Acme Analytics",
    valueProp: "Unified marketing attribution for B2B SaaS",
    category: "B2B SaaS / MarTech",
    pricingModel: "Tiered subscription based on MRE",
    outcomeMetric: "Return on Ad Spend (ROAS)"
  },
  step2: {
    industry: "B2B Technology",
    companySize: "Mid-market (50-500 employees)",
    region: "North America & Europe",
    buyerType: "CMO / VP of Marketing"
  },
  step3: {
    pains: "Attribution data is siloed in ad platforms. Can't see full customer journey. Finance doesn't trust marketing numbers.",
    differentiators: "Server-side tracking (cookies don't matter). One-click integrations with Salesforce.",
    proof: "Used by 500+ companies. SOC2 Compliant. 5-star G2 reviews."
  },
  step4: {
    tone: "Professional but innovative",
    riskTolerance: "Moderate (bold claims backed by data)",
    mustInclude: "Privacy-first, Revenue-focused",
    mustAvoid: "Hack, cheap, magic"
  },
  step5: {
    personas: ["Marketing Ops Manager", "VP of Marketing", "CFO"]
  }
};

const EMPTY_STATE: WizardState = {
  step1: { productName: '', valueProp: '', category: '', pricingModel: '', outcomeMetric: '' },
  step2: { industry: '', companySize: '', region: '', buyerType: '' },
  step3: { pains: '', differentiators: '', proof: '' },
  step4: { tone: 'Professional', riskTolerance: 'Moderate', mustInclude: '', mustAvoid: '' },
  step5: { personas: [] }
};

const MOCK_RESULT: StrategyBrief = {
  icp: {
    name: "Growth-Stage B2B SaaS",
    firmographics: "B2B Technology, 50-500 employees, Series A-C funding, spending >$10k/mo on ads",
    bestFitSignals: ["Using Salesforce", "Active LinkedIn Ads", "Hiring for Marketing Ops", "Multi-channel marketing"],
    buyingTriggers: ["New CMO hired", "Raised funding round", "Missed revenue targets", "Expanding to new regions"],
    disqualifiers: ["B2C e-commerce", "No CRM installed", "Monthly ad spend < $5k"],
    primaryKPI: "Return on Ad Spend (ROAS) and CAC Payback",
    topObjections: ["Implementation takes too long", "Data accuracy concerns", "Too expensive for current stage"]
  },
  personas: [
    {
      name: "Performance Patty",
      role: "Head of Growth",
      dayInLife: ["Reviewing ad campaign performance", "Allocating budget across channels", "Reporting CAC to leadership"],
      jtbd: ["Scale revenue efficiently", "Prove marketing ROI", "Automate reporting"],
      pains: ["Can't trust platform data", "Manual spreadsheet reporting", "Wasted budget on bad channels"],
      outcomes: ["Confidence in data", "Faster decision making", "Higher ROAS"],
      objections: ["Is this compliant?", "Will it slow down my site?"],
      decisionCriteria: ["Ease of setup", "Accuracy", "Price"],
      influenceMap: "Influences CMO, blocks Technical implementation"
    },
    {
      name: "Executive Eddie",
      role: "VP of Marketing",
      dayInLife: ["Board meetings", "Strategic planning", "Team management"],
      jtbd: ["Align marketing with revenue", "Manage burn rate", "Hire top talent"],
      pains: ["Can't prove impact to board", "Disconnect between sales and marketing", "Unpredictable pipeline"],
      outcomes: ["Predictable revenue engine", "Aligned teams", "Board confidence"],
      objections: ["Why do we need another tool?", "Does it integrate with our stack?"],
      decisionCriteria: ["Strategic fit", "Time to value", "Scalability"],
      influenceMap: "Decision Maker, Influenced by Ops and Finance"
    }
  ],
  matrix: [
    {
      persona: "Head of Growth",
      angle: "Reliability",
      hook: "Stop guessing which ads work.",
      proof: "99.9% tracking accuracy with server-side pixel.",
      cta: "Start Free Trial",
      channels: ["LinkedIn", "Twitter/X"],
      landingPageSection: "Technical deep dive",
      confidenceScore: "High"
    },
    {
      persona: "VP of Marketing",
      angle: "Revenue Impact",
      hook: "Turn marketing into a profit center.",
      proof: "Customers see 30% ROAS lift in 60 days.",
      cta: "Book Strategy Call",
      channels: ["Email", "Webinars"],
      landingPageSection: "ROI Calculator / Case Studies",
      confidenceScore: "Medium"
    }
  ],
  copy: [
     {
        personaName: "Head of Growth",
        adHooks: ["Stop burning cash on bad ads.", "The truth about your ROAS.", "Attribution that actually works."],
        emailSubjects: ["Your attribution is broken", "Fixing your CAC", "Data you can trust"],
        landingPageHeroes: ["Marketing attribution that actually matches your bank account.", "The single source of truth for growth teams."],
        ctas: ["Get the truth", "See the data"]
     },
     {
        personaName: "VP of Marketing",
        adHooks: ["Prove marketing's value to the board.", "Predictable pipeline starts here."],
        emailSubjects: ["Q3 Revenue Targets", "Marketing efficiency report"],
        landingPageHeroes: ["Scale confidently with unified revenue data."],
        ctas: ["Schedule Demo", "View ROI"]
     }
  ],
  assumptions: ["Assumes the user has a technical resource to install pixels.", "Assumes Salesforce is the primary CRM."]
};

// --- Helpers ---

// Helper to clean potential markdown from JSON response
const cleanAndParseJSON = (text: string): any => {
  try {
    // Remove markdown code blocks if present
    let cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
    // Sometimes the model adds plain markdown text before/after, we try to find the first { and last }
    const firstBrace = cleanText.indexOf('{');
    const lastBrace = cleanText.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
      cleanText = cleanText.substring(firstBrace, lastBrace + 1);
    }
    return JSON.parse(cleanText);
  } catch (e) {
    console.error("JSON Parse Error:", e);
    return null;
  }
};

// Helper to ensure structure exists even if API returns partial data
const sanitizeStrategyData = (data: any): StrategyBrief => {
  if (!data) return MOCK_RESULT;

  return {
    icp: {
      name: data.icp?.name || "Target Customer",
      firmographics: data.icp?.firmographics || "Information not generated.",
      bestFitSignals: Array.isArray(data.icp?.bestFitSignals) ? data.icp.bestFitSignals : [],
      buyingTriggers: Array.isArray(data.icp?.buyingTriggers) ? data.icp.buyingTriggers : [],
      disqualifiers: Array.isArray(data.icp?.disqualifiers) ? data.icp.disqualifiers : [],
      primaryKPI: data.icp?.primaryKPI || "Revenue",
      topObjections: Array.isArray(data.icp?.topObjections) ? data.icp.topObjections : [],
    },
    personas: Array.isArray(data.personas) && data.personas.length > 0 ? data.personas.map((p: any) => ({
      name: p.name || "Persona Name",
      role: p.role || "Role",
      dayInLife: Array.isArray(p.dayInLife) ? p.dayInLife : ["No data generated"],
      jtbd: Array.isArray(p.jtbd) ? p.jtbd : [],
      pains: Array.isArray(p.pains) ? p.pains : [],
      outcomes: Array.isArray(p.outcomes) ? p.outcomes : [],
      objections: Array.isArray(p.objections) ? p.objections : [],
      decisionCriteria: Array.isArray(p.decisionCriteria) ? p.decisionCriteria : [],
      influenceMap: p.influenceMap || "No data generated"
    })) : MOCK_RESULT.personas, // Fallback to mock if completely missing so UI doesn't break
    matrix: Array.isArray(data.matrix) && data.matrix.length > 0 ? data.matrix.map((m: any) => ({
      persona: m.persona || "Persona",
      angle: m.angle || "Angle",
      hook: m.hook || "Hook not generated",
      proof: m.proof || "Proof not generated",
      cta: m.cta || "Learn More",
      channels: Array.isArray(m.channels) ? m.channels : ["Email", "LinkedIn"],
      landingPageSection: m.landingPageSection || "Hero Section",
      confidenceScore: m.confidenceScore || "Medium"
    })) : MOCK_RESULT.matrix, // Fallback to mock matrix if missing
    copy: Array.isArray(data.copy) ? data.copy.map((c: any) => ({
      personaName: c.personaName || "Persona",
      adHooks: Array.isArray(c.adHooks) ? c.adHooks : [],
      emailSubjects: Array.isArray(c.emailSubjects) ? c.emailSubjects : [],
      landingPageHeroes: Array.isArray(c.landingPageHeroes) ? c.landingPageHeroes : [],
      ctas: Array.isArray(c.ctas) ? c.ctas : []
    })) : [],
    assumptions: Array.isArray(data.assumptions) ? data.assumptions : []
  };
};

// --- Components ---

const Header = ({ goHome, hasApiKey }: { goHome: () => void, hasApiKey: boolean }) => (
  <header className="border-b border-slate-200 bg-white sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
      <div onClick={goHome} className="flex items-center gap-2 cursor-pointer group">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-sm group-hover:bg-indigo-700 transition-colors">
          <Target className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold text-xl tracking-tight text-slate-900">Persona<span className="text-indigo-600">Lab</span></span>
      </div>
      <div className="flex items-center gap-4 text-sm text-slate-600">
        {hasApiKey ? (
           <span className="flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 px-2 py-1 rounded-full border border-green-100">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              Gemini Active
           </span>
        ) : (
           <span className="flex items-center gap-1.5 text-xs font-medium text-amber-700 bg-amber-50 px-2 py-1 rounded-full border border-amber-100" title="Add API_KEY to environment variables to enable AI">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              Demo Mode
           </span>
        )}
        <span className="hidden sm:inline">Marketing Strategy Generator</span>
        <a href="#" className="hover:text-indigo-600 font-medium">Documentation</a>
      </div>
    </div>
  </header>
);

const LandingPage = ({ onStart, onDemo }: { onStart: () => void, onDemo: () => void }) => (
  <div className="min-h-[calc(100vh-64px)] bg-slate-50 flex flex-col">
    <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-20 flex flex-col items-center text-center">
      <div className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-sm font-medium mb-8 border border-indigo-100">
        <Sparkles className="w-4 h-4 mr-2" />
        AI-Powered Strategy Briefs
      </div>
      
      <h1 className="text-5xl sm:text-6xl font-extrabold text-slate-900 tracking-tight mb-6 max-w-4xl leading-tight">
        Turn product context into <span className="text-indigo-600">ICPs, Personas,</span> and <span className="text-indigo-600">High-Converting Copy</span>
      </h1>
      
      <p className="text-xl text-slate-600 max-w-2xl mb-10 leading-relaxed">
        Stop debating "who we are targeting." Generate a complete Go-To-Market strategy matrix, buyer personas, and ad hooks in minutes.
      </p>
      
      <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
        <button 
          onClick={onStart}
          className="px-8 py-4 bg-indigo-600 text-white rounded-xl font-semibold text-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 hover:shadow-indigo-300 flex items-center justify-center gap-2"
        >
          Generate Personas
          <ChevronRight className="w-5 h-5" />
        </button>
        <button 
          onClick={onDemo}
          className="px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-xl font-semibold text-lg hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
        >
          View Sample Output
        </button>
      </div>

      <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl text-left">
        {[
          { icon: Users, title: "Deep Personas", desc: "Jobs-to-be-done, pain points, and influence maps for every stakeholder." },
          { icon: Layout, title: "Messaging Matrix", desc: "The perfect angle, hook, and proof point for each segment." },
          { icon: Zap, title: "Instant Copy", desc: "Ad hooks, email subject lines, and landing page headers ready to test." }
        ].map((feat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="w-12 h-12 bg-indigo-50 rounded-lg flex items-center justify-center mb-4 text-indigo-600">
              <feat.icon className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg mb-2 text-slate-900">{feat.title}</h3>
            <p className="text-slate-600">{feat.desc}</p>
          </div>
        ))}
      </div>
    </main>
    <footer className="py-8 border-t border-slate-200 text-center text-slate-500 text-sm">
      <p>© 2025 PersonaLab. Demo Application. Data stored locally.</p>
    </footer>
  </div>
);

// --- Wizard Components ---

const InputField = ({ label, value, onChange, placeholder, type = "text", hint }: any) => (
  <div className="mb-6">
    <label className="block text-sm font-medium text-slate-700 mb-2">{label}</label>
    {type === 'textarea' ? (
      <textarea 
        className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all min-h-[100px]"
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
      />
    ) : (
      <input 
        type={type}
        className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
      />
    )}
    {hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
  </div>
);

const StepWizard = ({ 
  state, 
  updateState, 
  onComplete, 
  onCancel, 
  loading 
}: { 
  state: WizardState, 
  updateState: (s: WizardState) => void, 
  onComplete: () => void, 
  onCancel: () => void, 
  loading: boolean 
}) => {
  const [step, setStep] = useState(1);
  const [loadingText, setLoadingText] = useState("Thinking...");

  const next = () => setStep(s => Math.min(s + 1, 5));
  
  // Logic to handle going back to home if on step 1, otherwise go back a step
  const back = () => {
    if (step === 1) {
      onCancel();
    } else {
      setStep(s => Math.max(s - 1, 1));
    }
  };

  const updateStep = (stepKey: keyof WizardState, field: string, value: any) => {
    updateState({
      ...state,
      [stepKey]: {
        ...state[stepKey],
        [field]: value
      }
    });
  };

  // Rotating loading messages
  useEffect(() => {
    if (loading) {
      const messages = [
        "Analyzing product context...",
        "Identifying best-fit customers...",
        "Drafting buyer personas...",
        "Constructing message matrix...",
        "Writing high-converting copy...",
        "Finalizing strategy brief..."
      ];
      let i = 0;
      setLoadingText(messages[0]);
      const interval = setInterval(() => {
        i = (i + 1) % messages.length;
        setLoadingText(messages[i]);
      }, 2500); // Rotate every 2.5 seconds
      return () => clearInterval(interval);
    }
  }, [loading]);

  const steps = [
    { id: 1, title: "Product Basics", icon: Briefcase },
    { id: 2, title: "Target Market", icon: Target },
    { id: 3, title: "Problem & Diff", icon: Shield },
    { id: 4, title: "Tone & Style", icon: MessageSquare },
    { id: 5, title: "Review & Personas", icon: Users },
  ];

  const handlePersonaToggle = (p: string) => {
    const current = state.step5.personas;
    const newPersonas = current.includes(p) 
      ? current.filter(x => x !== p)
      : [...current, p].slice(0, 3); // Max 3
    updateStep('step5', 'personas', newPersonas);
  };

  const SUGGESTED_PERSONAS = [
    "Head of Marketing", "Growth Product Manager", "CTO / VP Engineering", 
    "Founder / CEO", "Sales Director", "Customer Success Lead"
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      {/* Progress */}
      <div className="mb-12">
        <div className="flex justify-between items-center mb-4">
          {steps.map((s, i) => (
            <div key={s.id} className={`flex flex-col items-center ${i + 1 === step ? 'text-indigo-600' : 'text-slate-400'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 mb-2 transition-colors ${
                i + 1 < step ? 'bg-indigo-600 border-indigo-600 text-white' : 
                i + 1 === step ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 bg-white'
              }`}>
                {i + 1 < step ? <Check className="w-5 h-5" /> : <s.icon className="w-5 h-5" />}
              </div>
              <span className="text-xs font-medium hidden sm:block">{s.title}</span>
            </div>
          ))}
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-indigo-600 transition-all duration-500 ease-out"
            style={{ width: `${((step - 1) / 4) * 100}%` }}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 min-h-[400px]">
        {step === 1 && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold mb-6 text-slate-900">Tell us about your product</h2>
            <InputField 
              label="Product Name" 
              value={state.step1.productName} 
              onChange={(v: string) => updateStep('step1', 'productName', v)}
              placeholder="e.g. Acme Analytics"
            />
            <InputField 
              label="Category" 
              value={state.step1.category} 
              onChange={(v: string) => updateStep('step1', 'category', v)}
              placeholder="e.g. B2B SaaS, Marketplace, API"
            />
            <InputField 
              label="One-line Value Proposition" 
              type="textarea"
              value={state.step1.valueProp} 
              onChange={(v: string) => updateStep('step1', 'valueProp', v)}
              placeholder="What is the main benefit?"
            />
          </div>
        )}

        {step === 2 && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold mb-6 text-slate-900">Who is it for?</h2>
            <InputField 
              label="Industry" 
              value={state.step2.industry} 
              onChange={(v: string) => updateStep('step2', 'industry', v)}
              placeholder="e.g. Healthcare, Fintech, E-commerce"
            />
             <div className="grid grid-cols-2 gap-4">
              <InputField 
                label="Company Size" 
                value={state.step2.companySize} 
                onChange={(v: string) => updateStep('step2', 'companySize', v)}
                placeholder="e.g. Enterprise, SMB"
              />
              <InputField 
                label="Region" 
                value={state.step2.region} 
                onChange={(v: string) => updateStep('step2', 'region', v)}
                placeholder="e.g. Global, US-only"
              />
            </div>
            <InputField 
              label="Primary Buyer Role" 
              value={state.step2.buyerType} 
              onChange={(v: string) => updateStep('step2', 'buyerType', v)}
              placeholder="Who signs the check?"
            />
          </div>
        )}

        {step === 3 && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold mb-6 text-slate-900">Why do you win?</h2>
            <InputField 
              label="Customer Pains (Top 3)" 
              type="textarea"
              value={state.step3.pains} 
              onChange={(v: string) => updateStep('step3', 'pains', v)}
              placeholder="What keeps them up at night?"
            />
            <InputField 
              label="Key Differentiators" 
              type="textarea"
              value={state.step3.differentiators} 
              onChange={(v: string) => updateStep('step3', 'differentiators', v)}
              placeholder="How are you different from competitors?"
            />
            <InputField 
              label="Social Proof / Trust Assets" 
              value={state.step3.proof} 
              onChange={(v: string) => updateStep('step3', 'proof', v)}
              placeholder="e.g. SOC2, 500+ customers, G2 High Performer"
            />
          </div>
        )}

        {step === 4 && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold mb-6 text-slate-900">Tone & Constraints</h2>
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">Tone of Voice</label>
              <select 
                className="w-full px-4 py-3 rounded-lg border border-slate-300"
                value={state.step4.tone}
                onChange={(e) => updateStep('step4', 'tone', e.target.value)}
              >
                <option>Professional & Trustworthy</option>
                <option>Direct & Performance-Oriented</option>
                <option>Playful & Casual</option>
                <option>Technical & Authoritative</option>
              </select>
            </div>
            <InputField 
              label="Must-include Keywords" 
              value={state.step4.mustInclude} 
              onChange={(v: string) => updateStep('step4', 'mustInclude', v)}
              placeholder="Specific terms to use"
            />
             <InputField 
              label="Must-avoid Words" 
              value={state.step4.mustAvoid} 
              onChange={(v: string) => updateStep('step4', 'mustAvoid', v)}
              placeholder="Words to blacklist"
            />
          </div>
        )}

        {step === 5 && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold mb-4 text-slate-900">Select Target Personas</h2>
            <p className="text-slate-600 mb-6">Choose up to 3 personas to generate strategies for.</p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
              {SUGGESTED_PERSONAS.map(p => (
                <div 
                  key={p}
                  onClick={() => handlePersonaToggle(p)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    state.step5.personas.includes(p) 
                      ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600' 
                      : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                  }`}
                >
                  <span className={`font-medium ${state.step5.personas.includes(p) ? 'text-indigo-900' : 'text-slate-700'}`}>{p}</span>
                  {state.step5.personas.includes(p) && <Check className="w-5 h-5 text-indigo-600" />}
                </div>
              ))}
            </div>

            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 mb-6">
               <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-2">Review Summary</h3>
               <p className="text-sm text-slate-600"><span className="font-medium">Product:</span> {state.step1.productName || "(Not set)"}</p>
               <p className="text-sm text-slate-600"><span className="font-medium">Target:</span> {state.step2.industry || "(Not set)"}</p>
            </div>
          </div>
        )}

        <div className="flex justify-between mt-8 pt-6 border-t border-slate-100">
          <button 
            onClick={back} 
            disabled={loading}
            className="px-6 py-2 rounded-lg font-medium transition-colors text-slate-600 hover:bg-slate-100 flex items-center gap-2"
          >
            {step === 1 ? <><ChevronLeft className="w-4 h-4"/> Home</> : "Back"}
          </button>
          
          {step < 5 ? (
             <button 
             onClick={next}
             className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2"
           >
             Next Step
             <ChevronRight className="w-4 h-4" />
           </button>
          ) : (
            <button 
              onClick={onComplete}
              disabled={loading}
              className="px-8 py-3 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 hover:shadow-indigo-300 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {loadingText}
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Brief
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Results Components ---

const ResultsDashboard = ({ data, onReset }: { data: StrategyBrief, onReset: () => void }) => {
  const [activeTab, setActiveTab] = useState<'icp' | 'personas' | 'matrix' | 'copy'>('icp');
  const [activePersonaIdx, setActivePersonaIdx] = useState(0);

  const downloadBrief = () => {
    const element = document.createElement("a");
    const file = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
    element.href = URL.createObjectURL(file);
    element.download = "PersonalLab_Strategy_Brief.json";
    document.body.appendChild(element); 
    element.click();
    document.body.removeChild(element);
    alert("Brief downloaded as JSON! (PDF export simulated)");
  };

  if (!data) return <div className="p-8 text-center">No Data</div>;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="bg-white border-b border-slate-200 px-4 py-4 sm:px-8 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button onClick={onReset} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 tooltip" title="Start Over">
               <RotateCcw className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Strategy Brief</h1>
              <span className="hidden sm:inline-block bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full font-medium ml-2">Generated</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <button onClick={downloadBrief} className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
               <Download className="w-4 h-4" />
               Export
             </button>
             <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-sm transition-colors">
               <Save className="w-4 h-4" />
               Save Project
             </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-8 py-8 flex-1">
        {/* Tabs */}
        <div className="flex overflow-x-auto gap-2 mb-8 border-b border-slate-200 pb-1 scrollbar-hide">
          {[
            { id: 'icp', label: 'ICP Definition', icon: Target },
            { id: 'personas', label: 'Buyer Personas', icon: Users },
            { id: 'matrix', label: 'Message Matrix', icon: Layout },
            { id: 'copy', label: 'Copy Assets', icon: FileText },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'border-indigo-600 text-indigo-600 font-medium' 
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="animate-fade-in pb-20">
          {activeTab === 'icp' && (
             data.icp ? (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-indigo-600" />
                    Firmographics
                  </h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <p className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-1">Company Profile</p>
                      <p className="text-slate-800" contentEditable>{data.icp.firmographics}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-2">Best Fit Signals</p>
                      <ul className="list-disc pl-5 space-y-1 text-slate-700">
                        {(data.icp.bestFitSignals || []).map((s, i) => <li key={i} contentEditable>{s}</li>)}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-indigo-600" />
                    Buying Context
                  </h3>
                   <div className="space-y-6">
                     <div>
                      <p className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-2">Buying Triggers</p>
                      <div className="flex flex-wrap gap-2">
                        {(data.icp.buyingTriggers || []).map((t, i) => (
                          <span key={i} className="px-3 py-1 bg-green-50 text-green-700 text-sm rounded-full border border-green-100">{t}</span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-2">Disqualifiers</p>
                      <div className="flex flex-wrap gap-2">
                        {(data.icp.disqualifiers || []).map((t, i) => (
                          <span key={i} className="px-3 py-1 bg-red-50 text-red-700 text-sm rounded-full border border-red-100">{t}</span>
                        ))}
                      </div>
                    </div>
                     <div>
                      <p className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-2">Primary KPI</p>
                      <p className="text-lg font-medium text-slate-900" contentEditable>{data.icp.primaryKPI}</p>
                    </div>
                   </div>
                </div>
             </div>
             ) : (
                <div className="text-center py-12 text-slate-500 bg-slate-100 rounded-xl border border-slate-200 border-dashed">
                    No ICP definition generated. Try regenerating.
                </div>
             )
          )}

          {activeTab === 'personas' && (
            <div className="flex flex-col md:flex-row gap-6">
              {data.personas && data.personas.length > 0 ? (
              <>
              {/* Persona Selector Sidebar */}
              <div className="w-full md:w-64 flex flex-col gap-2">
                {data.personas.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActivePersonaIdx(idx)}
                    className={`text-left p-4 rounded-lg border transition-all ${
                      activePersonaIdx === idx 
                        ? 'bg-indigo-50 border-indigo-200 shadow-sm ring-1 ring-indigo-200' 
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-bold text-slate-900 truncate">{p.name}</div>
                    <div className="text-xs text-slate-500 truncate">{p.role}</div>
                  </button>
                ))}
              </div>

              {/* Persona Details */}
              <div className="flex-1 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                 {data.personas[activePersonaIdx] && (
                 <>
                 <div className="flex justify-between items-start mb-6 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900" contentEditable>{data.personas[activePersonaIdx].name}</h2>
                      <p className="text-slate-500" contentEditable>{data.personas[activePersonaIdx].role}</p>
                    </div>
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-sm font-medium">Primary Persona</span>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <h4 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                        <Target className="w-4 h-4 text-indigo-500" /> Jobs to be Done
                      </h4>
                      <ul className="space-y-2 mb-6">
                        {(data.personas[activePersonaIdx].jtbd || []).map((item, i) => (
                          <li key={i} className="flex gap-2 text-sm text-slate-700">
                            <span className="text-indigo-400 mt-1">•</span>
                            <span contentEditable>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <h4 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-red-500" /> Pain Points
                      </h4>
                      <ul className="space-y-2">
                        {(data.personas[activePersonaIdx].pains || []).map((item, i) => (
                          <li key={i} className="flex gap-2 text-sm text-slate-700">
                             <span className="text-red-400 mt-1">•</span>
                             <span contentEditable>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-green-500" /> Desired Outcomes
                      </h4>
                      <ul className="space-y-2 mb-6">
                        {(data.personas[activePersonaIdx].outcomes || []).map((item, i) => (
                          <li key={i} className="flex gap-2 text-sm text-slate-700">
                             <span className="text-green-400 mt-1">•</span>
                             <span contentEditable>{item}</span>
                          </li>
                        ))}
                      </ul>

                       <h4 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                        <Users className="w-4 h-4 text-orange-500" /> Influence Map
                      </h4>
                      <p className="text-sm text-slate-700 bg-orange-50 p-3 rounded-lg border border-orange-100" contentEditable>
                        {data.personas[activePersonaIdx].influenceMap}
                      </p>
                    </div>
                 </div>
                 </>
                 )}
              </div>
              </>
              ) : (
                <div className="w-full text-center py-12 text-slate-500 bg-slate-100 rounded-xl border border-slate-200 border-dashed">
                    No Personas generated.
                </div>
              )}
            </div>
          )}

          {activeTab === 'matrix' && (
            data.matrix && data.matrix.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm bg-white">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 w-48">Persona</th>
                    <th className="px-6 py-4 w-48">Core Angle</th>
                    <th className="px-6 py-4 w-64">Hook (One-liner)</th>
                    <th className="px-6 py-4 w-48">Proof Point</th>
                    <th className="px-6 py-4 w-48">CTA</th>
                    <th className="px-6 py-4 w-32">Channels</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.matrix.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4 font-medium text-slate-900">{row.persona}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex px-2 py-1 bg-indigo-50 text-indigo-700 rounded text-xs font-medium border border-indigo-100">
                          {row.angle}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600 italic" contentEditable>{row.hook}</td>
                      <td className="px-6 py-4 text-slate-600" contentEditable>{row.proof}</td>
                      <td className="px-6 py-4 text-slate-600 font-medium" contentEditable>{row.cta}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {(row.channels || []).map((c, ci) => (
                            <span key={ci} className="text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-600 border border-slate-200">{c}</span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            ) : (
                <div className="text-center py-12 text-slate-500 bg-slate-100 rounded-xl border border-slate-200 border-dashed">
                    No Matrix data available.
                </div>
            )
          )}

          {activeTab === 'copy' && (
             data.copy && data.copy.length > 0 ? (
             <div className="grid grid-cols-1 gap-8">
               {data.copy.map((c, i) => (
                 <div key={i} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="bg-slate-50 px-6 py-3 border-b border-slate-200 flex justify-between items-center">
                      <h3 className="font-bold text-slate-900">{c.personaName}</h3>
                      <button className="text-xs text-indigo-600 font-medium flex items-center gap-1 hover:underline">
                        <Copy className="w-3 h-3" /> Copy All
                      </button>
                    </div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="space-y-4">
                         <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ad Hooks</h4>
                         <div className="space-y-3">
                           {(c.adHooks || []).map((h, hi) => (
                             <div key={hi} className="p-3 bg-slate-50 border border-slate-100 rounded text-sm text-slate-700" contentEditable>
                               {h}
                             </div>
                           ))}
                         </div>
                      </div>
                      <div className="space-y-4">
                         <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email Subject Lines</h4>
                         <div className="space-y-3">
                           {(c.emailSubjects || []).map((h, hi) => (
                             <div key={hi} className="p-3 bg-white border border-slate-200 rounded text-sm text-slate-700 hover:border-indigo-300 transition-colors cursor-text" contentEditable>
                               {h}
                             </div>
                           ))}
                         </div>
                      </div>
                      <div className="space-y-4">
                         <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Landing Page Hero</h4>
                         <div className="space-y-3">
                           {(c.landingPageHeroes || []).map((h, hi) => (
                             <div key={hi} className="p-4 bg-indigo-50 border border-indigo-100 rounded text-sm text-indigo-900" contentEditable>
                               <span className="font-bold block mb-1">Headline Variant {hi + 1}</span>
                               {h}
                             </div>
                           ))}
                         </div>
                      </div>
                      <div className="space-y-4">
                         <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Calls to Action</h4>
                         <div className="space-y-3">
                           {(c.ctas || []).map((h, hi) => (
                             <div key={hi} className="p-3 bg-green-50 border border-green-100 rounded text-sm text-green-800 font-medium text-center cursor-pointer hover:shadow-sm" contentEditable>
                               {h}
                             </div>
                           ))}
                         </div>
                      </div>
                    </div>
                 </div>
               ))}
             </div>
             ) : (
                <div className="text-center py-12 text-slate-500 bg-slate-100 rounded-xl border border-slate-200 border-dashed">
                    No Copy Assets generated.
                </div>
             )
          )}
        </div>
      </div>
    </div>
  );
};

// --- Main App Logic ---

const App = () => {
  const [view, setView] = useState<'landing' | 'wizard' | 'results'>('landing');
  const [wizardState, setWizardState] = useState<WizardState>(EMPTY_STATE);
  const [results, setResults] = useState<StrategyBrief | null>(null);
  const [loading, setLoading] = useState(false);

  // Initialize from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('personaLab_project');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setWizardState(parsed);
      } catch (e) {
        console.error("Failed to load saved state", e);
      }
    }
  }, []);

  // Autosave
  useEffect(() => {
    if (view === 'wizard') {
      localStorage.setItem('personaLab_project', JSON.stringify(wizardState));
    }
  }, [wizardState, view]);

  const generateStrategy = async () => {
    setLoading(true);
    
    // Fallback if no API key is present
    if (!process.env.API_KEY) {
      console.warn("No API Key found. Using mock generation.");
      
      // Simulate network request delay
      await new Promise(r => setTimeout(r, 2000));
      
      setResults(MOCK_RESULT);
      setView('results');
      setLoading(false);
      return;
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      const prompt = `
        Act as a world-class Product Marketing Manager and GTM Strategist.
        Generate a complete Go-To-Market strategy brief based on the following product context.
        
        CONTEXT:
        Product: ${wizardState.step1.productName}
        Category: ${wizardState.step1.category}
        Value Prop: ${wizardState.step1.valueProp}
        Target Market: ${wizardState.step2.industry}, ${wizardState.step2.companySize}, ${wizardState.step2.region}
        Buyer: ${wizardState.step2.buyerType}
        Problems: ${wizardState.step3.pains}
        Differentiators: ${wizardState.step3.differentiators}
        Proof: ${wizardState.step3.proof}
        Tone: ${wizardState.step4.tone}
        Constraints: Include: ${wizardState.step4.mustInclude}, Avoid: ${wizardState.step4.mustAvoid}
        Target Personas: ${wizardState.step5.personas.join(', ')}

        REQUIREMENTS:
        1. Analyze the context deeply.
        2. Create an ICP definition.
        3. Create detailed profiles for the selected personas.
        4. Build a message-market fit matrix (one row per persona).
        5. Write high-converting copy starters matching the tone.
        
        STRICT OUTPUT FORMAT:
        - You must output PURE valid JSON. 
        - Do NOT wrap the JSON in Markdown code blocks (e.g. no \`\`\`json).
        - Ensure all arrays are populated. 
        - Do not leave fields blank. If data is unknown, infer a reasonable assumption based on the persona.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              icp: {
                type: Type.OBJECT,
                description: "Ideal Customer Profile definition.",
                properties: {
                  name: { type: Type.STRING, description: "Name of the ICP segment." },
                  firmographics: { type: Type.STRING, description: "Description of company size, industry, revenue, etc." },
                  bestFitSignals: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of signals indicating a good fit." },
                  buyingTriggers: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Events that trigger a purchase." },
                  disqualifiers: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Red flags that indicate a bad fit." },
                  primaryKPI: { type: Type.STRING, description: "The main metric the buyer cares about." },
                  topObjections: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Common reasons for saying no." },
                },
                required: ["name", "firmographics", "bestFitSignals", "primaryKPI"]
              },
              personas: {
                type: Type.ARRAY,
                description: "List of detailed buyer personas. MUST include at least one.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    role: { type: Type.STRING },
                    dayInLife: { type: Type.ARRAY, items: { type: Type.STRING } },
                    jtbd: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Jobs to be Done." },
                    pains: { type: Type.ARRAY, items: { type: Type.STRING } },
                    outcomes: { type: Type.ARRAY, items: { type: Type.STRING } },
                    objections: { type: Type.ARRAY, items: { type: Type.STRING } },
                    decisionCriteria: { type: Type.ARRAY, items: { type: Type.STRING } },
                    influenceMap: { type: Type.STRING },
                  },
                  required: ["name", "role", "pains", "outcomes"]
                }
              },
              matrix: {
                type: Type.ARRAY,
                description: "Message-Market Fit Matrix. MUST correspond to the generated personas.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    persona: { type: Type.STRING },
                    angle: { type: Type.STRING, description: "The core psychological angle (e.g. Speed, Safety)." },
                    hook: { type: Type.STRING, description: "A punchy one-liner." },
                    proof: { type: Type.STRING, description: "Evidence supporting the claim." },
                    cta: { type: Type.STRING, description: "Call to action." },
                    channels: { type: Type.ARRAY, items: { type: Type.STRING } },
                    landingPageSection: { type: Type.STRING },
                    confidenceScore: { type: Type.STRING },
                  },
                  required: ["persona", "angle", "hook", "cta"]
                }
              },
              copy: {
                type: Type.ARRAY,
                description: "Copywriting assets for each persona.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    personaName: { type: Type.STRING },
                    adHooks: { type: Type.ARRAY, items: { type: Type.STRING } },
                    emailSubjects: { type: Type.ARRAY, items: { type: Type.STRING } },
                    landingPageHeroes: { type: Type.ARRAY, items: { type: Type.STRING } },
                    ctas: { type: Type.ARRAY, items: { type: Type.STRING } },
                  }
                }
              },
              assumptions: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["icp", "personas", "matrix", "copy"]
          }
        }
      });

      const jsonText = response.text;
      const parsedData = cleanAndParseJSON(jsonText || "{}");
      
      if (parsedData && Object.keys(parsedData).length > 0) {
        // Sanitize ensures that we merge with defaults so no field is missing
        const safeData = sanitizeStrategyData(parsedData);
        setResults(safeData);
        setView('results');
      } else {
        throw new Error("Empty or invalid JSON response");
      }
    } catch (err) {
      console.error(err);
      // Automatically fallback to mock data on failure to prevent broken UI
      alert("AI Generation failed to produce valid data. Loading demo data instead.");
      setResults(MOCK_RESULT);
      setView('results');
    } finally {
      setLoading(false);
    }
  };

  const startDemo = () => {
    setWizardState(DEMO_INPUT);
    setView('wizard');
  };

  return (
    <>
      <Header goHome={() => setView('landing')} hasApiKey={!!process.env.API_KEY} />
      {view === 'landing' && <LandingPage onStart={() => { setWizardState(EMPTY_STATE); setView('wizard'); }} onDemo={startDemo} />}
      {view === 'wizard' && (
        <StepWizard 
          state={wizardState} 
          updateState={setWizardState} 
          onComplete={generateStrategy}
          onCancel={() => setView('landing')}
          loading={loading}
        />
      )}
      {view === 'results' && results && (
        <ResultsDashboard data={results} onReset={() => setView('wizard')} />
      )}
    </>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);