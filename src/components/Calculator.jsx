import React, { useState, useEffect } from 'react';
import { 
  Calculator, 
  TrendingUp, 
  Users, 
  Bot, 
  FileText, 
  PieChart, 
  Settings2,
  DollarSign,
  BarChart3,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  LayoutDashboard,
  AlertCircle,
  Info,
  ArrowRight,
  Target,
  Filter,
  Briefcase,
  Award,
  Table,
  Layers,
  Zap,
  CheckCircle2,
  Clock,
  AlertTriangle,
  HelpCircle,
  Scale,
  Unlock,
  Coins,
  List,
  Activity,
  Repeat
} from 'lucide-react';

// --- UI Components ---

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 ${children ? '' : 'min-h-[100px]'} ${className}`}>
    {children}
  </div>
);

const SectionHeader = ({ icon: Icon, title }) => (
  <div className="flex items-center gap-2 mb-4 text-slate-800 font-semibold border-b border-slate-100 pb-2">
    {Icon && <Icon className="w-5 h-5 text-indigo-600" />}
    <h3>{title}</h3>
  </div>
);

// Enhanced Tooltip with Formula Support
const InfoTooltip = ({ text, formula = null, placement = 'top' }) => {
  const [isVisible, setIsVisible] = useState(false);
  
  const isTop = placement === 'top';

  return (
    <div className="relative inline-flex items-center ml-1.5 group z-40">
      <Info 
        className="w-4 h-4 text-slate-400 hover:text-indigo-600 cursor-help transition-colors"
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
      />
      {isVisible && (
        <div className={`absolute left-1/2 transform -translate-x-1/2 w-72 p-4 bg-slate-800 text-white text-xs leading-relaxed rounded-lg shadow-xl pointer-events-none z-50 ${isTop ? 'bottom-full mb-2' : 'top-full mt-2'}`}>
          <p className="mb-2 font-medium">{text}</p>
          {formula && (
             <div className="pt-2 border-t border-slate-600 text-slate-300 font-mono text-[10px] mt-1">
               <span className="text-emerald-400 font-bold block mb-0.5">Math:</span> {formula}
             </div>
          )}
          <div className={`absolute left-1/2 transform -translate-x-1/2 border-8 border-transparent ${isTop ? 'top-full border-t-slate-800' : 'bottom-full border-b-slate-800'}`}></div>
        </div>
      )}
    </div>
  );
};

const PlRow = ({ label, human, ai, format = (val) => val, type = 'neutral', indent = false, isTotal = false, tooltip = null, highlightAi = false, highlightHuman = false, warning = null }) => {
  const diff = ai - human;
  const pct = human !== 0 ? (diff / human) * 100 : 0;
  
  let diffColor = 'text-slate-400';
  let bgBadge = 'bg-slate-100 text-slate-500';
  
  if (type === 'cost') {
    if (diff < 0) { diffColor = 'text-emerald-600'; bgBadge = 'bg-emerald-100 text-emerald-700'; }
    else if (diff > 0) { diffColor = 'text-rose-600'; bgBadge = 'bg-rose-100 text-rose-700'; }
  } else if (type === 'revenue' || type === 'profit' || type === 'margin') {
    if (diff > 0) { diffColor = 'text-emerald-600'; bgBadge = 'bg-emerald-100 text-emerald-700'; }
    else if (diff < 0) { diffColor = 'text-rose-600'; bgBadge = 'bg-rose-100 text-rose-700'; }
  }

  return (
    <div className={`grid grid-cols-12 gap-2 py-2.5 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors ${isTotal ? 'bg-slate-50 font-bold' : ''}`}>
      <div className={`col-span-5 flex items-center ${indent ? 'pl-6' : ''}`}>
        <span className={`text-sm ${isTotal ? 'text-slate-900' : 'text-slate-600'}`}>{label}</span>
        {tooltip && <InfoTooltip text={tooltip.text} formula={tooltip.formula} />}
      </div>
      <div className={`col-span-3 text-right font-mono text-sm flex items-center justify-end ${highlightHuman ? 'text-emerald-700 font-bold' : 'text-slate-600'}`}>
        {warning && <AlertTriangle className="w-3 h-3 text-amber-500 mr-1.5" />}
        <span className={warning ? 'text-amber-600 font-bold' : ''}>{format(human)}</span>
        {highlightHuman && <Unlock className="w-3 h-3 ml-1 text-emerald-500" />}
      </div>
      <div className={`col-span-4 text-right font-mono text-sm font-bold flex items-center justify-end gap-2 ${diffColor}`}>
        <span className={highlightAi ? 'text-indigo-700' : ''}>{format(ai)}</span>
        {highlightAi && <Unlock className="w-3 h-3 text-indigo-500" />}
        {!isTotal && pct !== 0 && Math.abs(pct) > 0.1 && (
           <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${bgBadge} min-w-[3rem] text-center`}>
             {diff > 0 ? '+' : ''}{pct.toFixed(1)}%
           </span>
        )}
      </div>
    </div>
  );
};

// --- Main Application ---

export default function CollectionDashboard({ config, setConfig }) {
  const [activeTab, setActiveTab] = useState('dashboard'); 
  const [activeBucketId, setActiveBucketId] = useState('b_x'); 
  const [showCostBreakdown, setShowCostBreakdown] = useState(false);

  // --- Strategy States ---
  const [rampMonth, setRampMonth] = useState(6); 
  const [conservativeMode, setConservativeMode] = useState(false); 
  const [strategyMode, setStrategyMode] = useState('displacement');

  // --- Configuration State ---
  const defaults = {
    // Portfolio Buckets - REALISTIC sizing
    buckets: [
      { 
        id: 'b_x', 
        name: 'Bucket X (0-30 DPD)', 
        accountCount: 35000, // Right-sized to show peak pressure but not catastrophic
        avgEmi: 3500, // Average EMI per account (Collectible)
        avgDebt: 22000, // Average Total Outstanding (POS)
        recoveryRate: 95.0, // % of collectible EMI actually collected
        connectRate: 35.0, 
        tiers: [
          { ceiling: 90.0, fee: 4.0 }, 
          { ceiling: 94.0, fee: 6.0 }, 
          { ceiling: 100.0, fee: 8.0 }
        ] 
      },
      { 
        id: 'b_1', 
        name: 'Bucket 1 (31-60 DPD)', 
        accountCount: 18000, 
        avgEmi: 7000, // 2 EMIs pending
        avgDebt: 42000, 
        recoveryRate: 72.0, 
        connectRate: 25.0, 
        tiers: [
          { ceiling: 60.0, fee: 6.0 }, 
          { ceiling: 70.0, fee: 8.0 }, 
          { ceiling: 100.0, fee: 10.0 }
        ] 
      },
      { 
        id: 'b_2', 
        name: 'Bucket 2 (61-90 DPD)', 
        accountCount: 12000, 
        avgEmi: 10500, // 3 EMIs pending
        avgDebt: 65000, 
        recoveryRate: 52.0, 
        connectRate: 18.0, 
        tiers: [
          { ceiling: 40.0, fee: 12.0 }, 
          { ceiling: 50.0, fee: 15.0 }, 
          { ceiling: 100.0, fee: 18.0 }
        ] 
      },
      { 
        id: 'npa', 
        name: 'NPA / Write-Off (90+)', 
        accountCount: 80000, // Large volume scenario
        avgEmi: 25500, // 7-8 EMIs or settlement target
        avgDebt: 85000, 
        recoveryRate: 6.0, 
        connectRate: 8.0, 
        tiers: [
          { ceiling: 2.0, fee: 20.0 }, 
          { ceiling: 5.0, fee: 25.0 }, 
          { ceiling: 100.0, fee: 30.0 }
        ] 
      },
    ],

    // Human Costs - Vendor Reality
    agentCount: 30, // Right-sized for 35k accounts (realistic ~1,200 accounts/agent)
    hSalary: 18000, // Base salary (adjustable based on geography)
    hIncentive: 8000, // Average monthly incentive
    hPfEsi: 2500, // ESI + PF combined
    hHiring: 0, // Amortized, minimal for vendors
    hTraining: 0, // Minimal for vendors
    hInfra: 2000, // Laptop amortized cost
    hRental: 2500, // Per seat cost
    hTelecom: 0, // NO fixed telecom - only variable
    hQa: 0, // Not separately tracked by vendors
    hAbsenteeism: 0, // Factored into incentive structure
    hCompliance: 0, // Not separately allocated
    hTelecomRate: 0.20, // Variable Cloud Telephony ONLY

    // Human Productivity - WITH MONTHLY CYCLE REALITY
    hProductiveHours: 160, 
    hConnectsPerHour: 12,
    
    // Monthly Work Distribution (Collections Reality)
    peakPeriodDays: 10, // Days 1-10 of month (most EMIs due)
    peakWorkloadPct: 75, // 75% of work happens in first 10 days
    
    // Human Fatigue Factors (Monthly Cycle) - REALISTIC based on BPO data
    ultraEarlyFatigue: 0.60, // Days 1-3: Exhausted from last month (60% productivity)
    earlyMonthFatigue: 0.85, // Days 4-7: Recovering (85% productivity)
    peakMonthFatigue: 0.97,  // Days 8-10: Nearly back to normal (97% productivity)
    midMonthFatigue: 1.0,    // Days 11-20: Full productivity
    endMonthFatigue: 1.10,   // Days 21-30: Overtime push (but low volume)

    // AI Assumptions - CONSERVATIVE estimates
    aiRatePerMinute: 4.5, 
    aiTelecomRate: 0.20, 
    aiQaCost: 0.30,      
    aiAvgTalkDuration: 2.2, 
    aiMaxRecoveryCap: 95.0, // Deprecated - using bucketRecoveryCaps instead
    aiRetryAttempts: 3, // Attempts on NC cases
    
    // Fixed AI Costs (REALISTIC - often missing from calculations!)
    aiPlatformFee: 50000,      // Monthly platform/licensing fee
    aiSupervisionAgents: 2,    // Human supervisors monitoring AI
    aiSupervisionSalary: 25000, // ₹25k per supervisor/month
    aiSetupCost: 200000,       // One-time integration/setup
    aiSetupAmortizationMonths: 12, // Amortize over 12 months
    
    // Funnel - Conservative baselines
    connectRateGlobal: 15, 
    ptpConversionGlobal: 45,
    
    // AI Uplifts - CONSERVATIVE, provable gains
    connectUplift: 20, // Reduced from 30%
    ptpUplift: 10, // Reduced from 20%
    
    // AI Recovery Caps by Bucket (Industry Maximums)
    bucketRecoveryCaps: {
      b_x: 98,   // 0-30 DPD: Responsive customers, early intervention
      b_1: 85,   // 31-60 DPD: Some difficulty, but recoverable
      b_2: 70,   // 61-90 DPD: Harder cases, settlements
      npa: 15    // 90+ DPD: Very difficult, mostly write-offs
    },
    
    // AI Analytics & Memory Advantages (NEW)
    aiAnalyticsEnabled: true,
    aiMemoryEnabled: true,
    
    // ML Prediction Engine (NEW)
    aiPredictionsEnabled: true,
    
    // PTP Follow-up Efficiency
    humanPtpFollowupRate: 0.60, // Humans forget/miss 40% of PTPs
    aiPtpFollowupRate: 0.95,    // AI tracks 95% methodically
    
    // Longitudinal Customer Intelligence
    humanContextRetention: 0.30, // Humans remember 30% of past interactions
    aiContextRetention: 1.0,     // AI remembers 100% of history
    
    // Strategy Matching (Right approach for right customer)
    humanStrategyAccuracy: 0.50, // 50% chance of using right approach
    aiStrategyAccuracy: 0.85,    // 85% matches optimal strategy to customer
    
    // ML Prediction Accuracy & Capabilities
    aiPaymentPredictionAccuracy: 0.82, // 82% accuracy predicting who will pay
    aiPriorityScoring: true,           // Auto-prioritize high-probability accounts
    aiChurnPrediction: true,           // Predict which accounts will default
    
    // Augmentation Strategy Split (when not overloaded)
    augmentationHumanPct: 70,          // % of accounts handled by humans in hybrid mode
    
    // Intelligent Triage & Queue Management (NEW)
    aiTriageEnabled: true,             // Smart routing to human vs AI
    aiComplexityScoringEnabled: true,  // Identify "hard" customers needing human touch
    humanQueueOptimization: true,      // Optimize human agent queues with ML
    
    // Triage Efficiency Gains
    humanTriageAccuracy: 0.40,         // Humans guess wrong 60% of time on difficulty
    aiTriageAccuracy: 0.88,            // AI correctly identifies complex cases 88% of time
    
    // Escalation Matrix & Persona Matching (NEW)
    aiEscalationEnabled: true,         // Dynamic escalation strategies
    aiPersonaMatchingEnabled: true,    // Match AI voice/tone to customer psychology
    
    // Available AI Personas
    aiPersonas: {
      empathetic: { name: "Empathetic Female", tone: "Soft, understanding", successRate: 0.78 },
      authoritative: { name: "Authoritative Male", tone: "Firm, direct", successRate: 0.72 },
      neutral: { name: "Professional Neutral", tone: "Balanced", successRate: 0.65 },
      managerial: { name: "Senior Manager", tone: "Authority figure", successRate: 0.81 }
    },
    
    // Escalation Strategy Impact
    escalationEffectivenessGain: 0.12, // 12% better conversion with smart escalation
    
    // Analytics ROI (Separate value stream)
    analyticsCallsPerMonth: 10000, // Calls to analyze
    analyticsCostPerCall: 0.50,    // ₹0.50 per call for AI transcription + analysis
    analyticsRecoveryUplift: 0.05, // 5% improvement from insights (conservative) 
  };

  useEffect(() => {
    if (!config) {
      setConfig(defaults);
    }
  }, []);

  // If state hasn't been initialized yet by the parent, show a loading indicator
  if (!config) {
    return <div className="flex items-center justify-center h-full">Initializing Calculator...</div>;
  }

  // --- Handlers ---
  const handleReset = () => {
    setConfig(defaults);
    setRampMonth(6);
    setConservativeMode(false);
    setStrategyMode('displacement');
  };
  
  const updateConfig = (key, value) => {
    if (value === '') { setConfig(prev => ({ ...prev, [key]: '' })); return; }
    // Handle boolean values (checkboxes)
    if (typeof value === 'boolean') { 
      setConfig(prev => ({ ...prev, [key]: value })); 
      return;
    }
    const floatVal = parseFloat(value);
    if (!isNaN(floatVal)) { setConfig(prev => ({ ...prev, [key]: floatVal })); }
  };

  const updateBucket = (bucketId, field, value) => {
     if (value === '') {
        setConfig(prev => ({ ...prev, buckets: prev.buckets.map(b => b.id === bucketId ? { ...b, [field]: '' } : b) }));
        return;
     }
     const floatVal = parseFloat(value);
     if (!isNaN(floatVal)) {
      setConfig(prev => ({ ...prev, buckets: prev.buckets.map(b => b.id === bucketId ? { ...b, [field]: floatVal } : b) }));
    }
  };

  const updateBucketTier = (bucketId, tierIndex, field, value) => {
    if (value === '') {
       setConfig(prev => ({ ...prev, buckets: prev.buckets.map(b => { if (b.id !== bucketId) return b; const newTiers = [...b.tiers]; newTiers[tierIndex] = { ...newTiers[tierIndex], [field]: '' }; return { ...b, tiers: newTiers }; }) }));
       return;
    }
    const floatVal = parseFloat(value);
    if (isNaN(floatVal)) return;
    setConfig(prev => ({ ...prev, buckets: prev.buckets.map(b => { if (b.id !== bucketId) return b; const newTiers = [...b.tiers]; newTiers[tierIndex] = { ...newTiers[tierIndex], [field]: floatVal }; return { ...b, tiers: newTiers }; }) }));
  };

  const activeBucket = config.buckets.find(b => b.id === activeBucketId) || config.buckets[0];

  // --- Calculations ---
  
  /* ========================================================================
   * UPDATED MODEL - Key Fixes Applied (Based on BPO Owner Review)
   * ========================================================================
   * 1. ✅ Peak Period Fatigue: Now uses 3-tier model (60%/85%/97% vs old 87%/97%)
   * 2. ✅ Non-linear Coverage: Coverage < 100% now has exponential penalty (not linear)
   * 3. ✅ Retry Boost: Diminishing returns (5%/2%/1% vs old 5%/5%/5%)
   * 4. ✅ AI Performance Floor: Maturity-based (60% in M1 → 95% in M6)
   * 5. ✅ Analytics ROI: Now applies to MISSED collections (not already-collected)
   * 6. ✅ Missed Revenue: Uses 35% recovery rate for late-contacted accounts
   * 7. ✅ Conservative Mode: Uses MIN(human, AI) fee instead of locking to human
   * 8. ✅ Augmentation Split: Now configurable (default 70/30, adjustable)
   * 9. ✅ Sanity Checks: Added cost ratio, maturity, productivity warnings
   * 10. ✅ Critical Bug Fix: totalHumanCapacityConnects → totalMonthlyCapacity
   * ======================================================================== */
  
  const fmtCurrency = (val) => `₹${Math.round(val || 0).toLocaleString('en-IN')}`;
  const fmtPrecise = (val) => `₹${(val || 0).toFixed(2)}`;
  const fmtNum = (val) => Math.round(val || 0).toLocaleString('en-IN');
  const fmtPct = (val) => `${(val || 0).toFixed(1)}%`;

  // 1. Human Costs - CORRECTED based on Puneet's feedback
  const humanFixedCostPerAgent = 
    (config.hSalary || 0) + 
    (config.hIncentive || 0) + 
    (config.hPfEsi || 0) + 
    (config.hHiring || 0) + 
    (config.hTraining || 0) + 
    (config.hInfra || 0) + 
    (config.hRental || 0) + 
    (config.hTelecom || 0) + 
    (config.hQa || 0) + 
    (config.hAbsenteeism || 0) + 
    (config.hCompliance || 0);

  // 2. Capacity & Coverage Logic - WITH MONTHLY CYCLE REALITY
  const accountCount = activeBucket.accountCount || 0;
  const totalCollectibleEmi = accountCount * (activeBucket.avgEmi || 0);
  const totalPosOutstanding = accountCount * (activeBucket.avgDebt || 0);
  
  const baseConnectRate = activeBucket.connectRate !== undefined ? activeBucket.connectRate : config.connectRateGlobal;
  
  // PEAK PERIOD CALCULATION (Days 1-10: When most EMIs are due)
  const peakWorkload = accountCount * ((config.peakWorkloadPct || 75) / 100);
  const midWorkload = accountCount * ((25) / 100); // Days 11-30
  
  const peakDays = config.peakPeriodDays || 10;
  const monthlyHours = config.hProductiveHours || 160;
  
  // Human capacity during peak (with realistic fatigue curve)
  const ultraEarlyHours = (monthlyHours * (3 / 30)) * (config.ultraEarlyFatigue || 0.60); // Days 1-3
  const earlyPeakHours = (monthlyHours * (4 / 30)) * (config.earlyMonthFatigue || 0.85);  // Days 4-7
  const latePeakHours = (monthlyHours * (3 / 30)) * (config.peakMonthFatigue || 0.97);    // Days 8-10
  const totalPeakHoursPerAgent = ultraEarlyHours + earlyPeakHours + latePeakHours;
  
  const peakCapacityPerAgent = totalPeakHoursPerAgent * (config.hConnectsPerHour || 12);
  const totalPeakCapacity = peakCapacityPerAgent * (config.agentCount || 0);
  
  // Mid/End month capacity (Days 11-30)
  const midHours = (monthlyHours * (20 / 30)) * (config.midMonthFatigue || 1.0);
  const midCapacityPerAgent = midHours * (config.hConnectsPerHour || 12);
  const totalMidCapacity = midCapacityPerAgent * (config.agentCount || 0);
  
  // Check peak period overload (THIS IS THE REAL BOTTLENECK)
  const peakUtilization = (peakWorkload / totalPeakCapacity) * 100;
  const isPeakOverloaded = peakUtilization > 100;
  const peakCoverageFactor = isPeakOverloaded ? (totalPeakCapacity / peakWorkload) : 1.0;
  
  // Mid period is usually fine
  const midUtilization = (midWorkload / totalMidCapacity) * 100;
  const midCoverageFactor = midUtilization > 100 ? (totalMidCapacity / midWorkload) : 1.0;
  
  // Weighted average coverage (peak matters more!)
  const volumeCoverageFactor = (
    (config.peakWorkloadPct / 100) * peakCoverageFactor +
    (1 - config.peakWorkloadPct / 100) * midCoverageFactor
  );
  
  // Overall capacity (for display)
  const totalMonthlyCapacity = totalPeakCapacity + totalMidCapacity;
  const attemptsNeeded = accountCount;
  const capacityUtilization = (attemptsNeeded / totalMonthlyCapacity) * 100;
  const isOverloaded = isPeakOverloaded; // Peak overload is what matters!
  
  // Actual accounts worked on (considering peak bottleneck)
  const humanAccountsCovered = accountCount * volumeCoverageFactor;
  
  // Successful connects
  const humanActualConnects = humanAccountsCovered * (baseConnectRate / 100);
  
  const avgTalkDuration = config.aiAvgTalkDuration || 2.2;
  const totalHumanSpokenMinutes = humanActualConnects * avgTalkDuration;
  
  const humanVariableTelecomCost = totalHumanSpokenMinutes * (config.hTelecomRate || 0);
  const totalHumanFixedCost = (config.agentCount || 0) * humanFixedCostPerAgent;
  const totalHumanCost = totalHumanFixedCost + humanVariableTelecomCost;

  const humanCostPerSpokenMinute = totalHumanSpokenMinutes > 0 ? totalHumanCost / totalHumanSpokenMinutes : 0;
  const humanCPA = accountCount > 0 ? totalHumanCost / accountCount : 0;

  const humanCoveragePct = Math.min(volumeCoverageFactor * 100, 100);

  // 3. Revenue Helpers
  const getFeeRate = (recoveryRate, bucket) => {
     const sortedTiers = [...bucket.tiers].sort((a, b) => (parseFloat(a.ceiling)||0) - (parseFloat(b.ceiling)||0));
     for (let tier of sortedTiers) {
       const ceil = parseFloat(tier.ceiling) || 0;
       if (ceil > 0 && recoveryRate <= ceil) return parseFloat(tier.fee) || 0;
     }
     return parseFloat(sortedTiers[sortedTiers.length - 1].fee) || 0;
  };

  const getTierLevel = (recoveryRate, bucket) => {
    const sortedTiers = [...bucket.tiers].sort((a, b) => (parseFloat(a.ceiling)||0) - (parseFloat(b.ceiling)||0));
    let level = 1;
    for (let tier of sortedTiers) {
       const ceil = parseFloat(tier.ceiling) || 0;
       if (ceil > 0 && recoveryRate <= ceil) return { level, ...tier };
       level++;
    }
    return { level: sortedTiers.length, ...sortedTiers[sortedTiers.length - 1] };
  };

  // 4. Human P&L (Baseline) - Using NON-LINEAR coverage logic
  // CRITICAL FIX: Coverage doesn't scale linearly with recovery
  // 80% coverage ≠ 80% recovery rate (you miss high-quality accounts)
  let coveragePenalty = 1.0;
  if (volumeCoverageFactor < 1.0) {
    // Exponential penalty for missing coverage (0.6 exponent = realistic curve)
    coveragePenalty = Math.pow(volumeCoverageFactor, 0.6);
  }
  const humanEffectiveRecoveryRate = (activeBucket.recoveryRate || 0) * coveragePenalty;
  const humanCollectedEmi = totalCollectibleEmi * (humanEffectiveRecoveryRate / 100);
  const humanAppliedFee = getFeeRate(humanEffectiveRecoveryRate, activeBucket);
  const humanRevenue = humanCollectedEmi * (humanAppliedFee / 100);
  const humanProfit = humanRevenue - totalHumanCost;
  const humanMargin = humanRevenue > 0 ? (humanProfit / humanRevenue) * 100 : 0;
  const humanTierInfo = getTierLevel(humanEffectiveRecoveryRate, activeBucket);

  // 5. AI Logic & Ramp Up - REALISTIC maturity curve
  // Month 1: Integration issues, script tuning needed (45% of full potential)
  // Month 2-3: Rapid learning and optimization (65% → 82%)
  // Month 4-5: Fine-tuning and diminishing returns (93% → 98%)
  // Month 6: Steady state, fully optimized (100%)
  const maturityFactors = { 1: 0.45, 2: 0.65, 3: 0.82, 4: 0.93, 5: 0.98, 6: 1.0 };
  const currentMaturity = maturityFactors[rampMonth] || 1.0;

  // FIXED: Retry boost with diminishing returns
  // Retry 1: +5% (calling at different time works)
  // Retry 2: +2% (diminishing returns - persistent non-responders)
  // Retry 3: +1% (minimal gain)
  const retryBoostFactors = { 1: 5, 2: 2, 3: 1 };
  let retryBoost = 0;
  for (let i = 1; i <= Math.min(config.aiRetryAttempts || 0, 3); i++) {
    retryBoost += retryBoostFactors[i] || 0;
  } 
  
  const aiConnectRateRaw = (baseConnectRate || 0) * (1 + (config.connectUplift + retryBoost) / 100 * currentMaturity);
  const aiConnectRate = Math.min(aiConnectRateRaw, 100); 
  
  const aiPtpRateRaw = (config.ptpConversionGlobal || 0) * (1 + (config.ptpUplift || 0) / 100 * currentMaturity);
  const aiPtpRate = Math.min(aiPtpRateRaw, 100);

  const humanBaseEffectiveConversion = ((baseConnectRate || 0)/100) * ((config.ptpConversionGlobal || 0)/100);
  const aiEffectiveConversion = (aiConnectRate/100) * (aiPtpRate/100);
  const effectivenessMultiplier = humanBaseEffectiveConversion > 0 ? aiEffectiveConversion / humanBaseEffectiveConversion : 1;

  // AI Recovery Rate Calculation - WITH MEMORY & ANALYTICS BOOST
  // AI improves through multiple factors:
  // 1. Better connect rate (retries)
  // 2. Better PTP conversion
  // 3. Perfect PTP follow-up (doesn't forget)
  // 4. Longitudinal customer memory (knows what worked before)
  // 5. Strategy matching (right approach for each customer)
  
  let aiRecoveryRate;
  
  // Get bucket-specific recovery cap (industry maximum for this bucket)
  const bucketRecoveryCap = config.bucketRecoveryCaps?.[activeBucket.id] || config.aiMaxRecoveryCap || 95;
  
  // Memory Boost (for Bucket X where customers repeat monthly)
  // IMPORTANT: Different features boost DIFFERENT stages, not all the same thing
  let memoryMultiplierBoost = 0;
  if (config.aiMemoryEnabled && activeBucket.id === 'b_x') {
    // STAGE 1: Connect Rate Improvements
    // Memory helps with TIMING (when to call)
    const timingBoost = (config.aiContextRetention - config.humanContextRetention) * 0.02; // 1.4% to connect rate
    
    // STAGE 2: PTP Conversion Improvements  
    // Strategy, Escalation, and Memory all improve PTP - but they OVERLAP
    // Take the MAX of these, not the SUM (they're alternative approaches, not cumulative)
    const strategyGain = (config.aiStrategyAccuracy - config.humanStrategyAccuracy) * 0.08; // 2.8%
    const escalationGain = config.aiEscalationEnabled && config.aiPersonaMatchingEnabled 
      ? config.escalationEffectivenessGain * 0.5 // 6% (half of full 12% since it overlaps with strategy)
      : 0;
    const ptpBoost = Math.max(strategyGain, escalationGain); // Take best, not both
    
    // STAGE 3: PTP Follow-through
    // This is a SEPARATE multiplier on collection, not on initial conversion
    // We'll handle this in the final recovery calculation
    const followupGain = (config.aiPtpFollowupRate - config.humanPtpFollowupRate) * 0.08; // 2.8%
    
    // STAGE 4: ML Prediction Efficiency
    // ML doesn't increase conversion, it increases EFFICIENCY
    // This affects cost/time, not recovery rate
    // For now, we'll add a small boost to represent better resource allocation
    const mlEfficiencyBoost = config.aiPredictionsEnabled 
      ? ((config.aiPaymentPredictionAccuracy - 0.50) * 0.05) // 1.6% from working smart
      : 0;
    
    // TRIAGE: Only applies in augmentation mode (handled separately)
    const triageBoost = 0; // Not added here
    
    // TOTAL BOOST (now realistic: ~8-12% instead of 35%)
    memoryMultiplierBoost = timingBoost + ptpBoost + followupGain + mlEfficiencyBoost;
    // Result: 1.4% + 6% + 2.8% + 1.6% = ~11.8%
  }
  
  // Total effectiveness multiplier (includes memory)
  const totalEffectivenessMultiplier = effectivenessMultiplier + memoryMultiplierBoost;
  
  if (strategyMode === 'displacement') {
    const aiTargetRecovery = (activeBucket.recoveryRate || 0) * totalEffectivenessMultiplier;
    
    // Apply BUCKET-SPECIFIC realistic cap (not universal 95%)
    // Bucket X can reach 98%, NPA might only reach 15%
    aiRecoveryRate = Math.min(aiTargetRecovery, bucketRecoveryCap);
    
    // FIXED: Maturity-based floor (Month 1 AI is NOT 95% of human!)
    const maturityFloors = {
      1: 0.60, // Month 1: 60% of human (learning, bugs)
      2: 0.75, // Month 2: 75% of human
      3: 0.85, // Month 3: 85% of human
      4: 0.92, // Month 4: 92% of human
      5: 0.97, // Month 5: 97% of human
      6: 0.95  // Month 6: 95% of human (steady state)
    };
    const aiFloor = activeBucket.recoveryRate * (maturityFloors[rampMonth] || 0.95);
    aiRecoveryRate = Math.max(aiRecoveryRate, aiFloor);
    
  } else {
    // Augmentation mode
    aiRecoveryRate = Math.min(
      (activeBucket.recoveryRate || 0) * totalEffectivenessMultiplier,
      bucketRecoveryCap
    );
  }
  
  // STRATEGY SPLIT: Displacement vs Augmentation
  let targetCollectedEmi = 0;
  let targetRevenue = 0;
  let targetTotalCost = 0;
  let targetProfit = 0;
  let targetMargin = 0;
  let targetFeeRate = 0;
  let targetTierInfo = { level: 1, fee: 0 };
  let targetAccountsCount = 0;
  let aiTotalMinutes = 0; 
  let aiEffectiveRatePerMin = 0;

  if (strategyMode === 'displacement') {
      targetCollectedEmi = totalCollectibleEmi * (aiRecoveryRate / 100);
      
      const calculatedFee = getFeeRate(aiRecoveryRate, activeBucket);
      // FIXED: Conservative = use LOWER of human or AI fee
      const conservativeFee = Math.min(humanAppliedFee, calculatedFee);
      const appliedFee = conservativeMode ? conservativeFee : calculatedFee;
      
      targetRevenue = targetCollectedEmi * (appliedFee / 100);
      targetFeeRate = appliedFee;
      targetTierInfo = getTierLevel(aiRecoveryRate, activeBucket);
      
      targetAccountsCount = accountCount;
      const aiConnectedAccounts = accountCount * (aiConnectRate / 100);
      aiTotalMinutes = aiConnectedAccounts * (config.aiAvgTalkDuration || 0);
      
      // AI Variable Costs
      aiEffectiveRatePerMin = (config.aiRatePerMinute || 0) + (config.aiTelecomRate || 0) + (config.aiQaCost || 0);
      const aiVariableCost = aiTotalMinutes * aiEffectiveRatePerMin;
      
      // AI Fixed Costs (monthly - REALISTIC!)
      const aiPlatformFee = config.aiPlatformFee || 0;
      const aiSupervisionCost = (config.aiSupervisionAgents || 0) * (config.aiSupervisionSalary || 0);
      const aiSetupAmortized = (config.aiSetupCost || 0) / (config.aiSetupAmortizationMonths || 12);
      const aiFixedCosts = aiPlatformFee + aiSupervisionCost + aiSetupAmortized;
      
      // Total AI Cost
      targetTotalCost = aiVariableCost + aiFixedCosts;
      
      targetProfit = targetRevenue - targetTotalCost;
      targetMargin = targetRevenue > 0 ? (targetProfit / targetRevenue) * 100 : 0;

  } else {
      // Augmentation Strategy - AI assists humans
      // Two scenarios:
      // A. Overloaded: AI handles the overflow
      // B. Not overloaded: AI handles X% to let humans focus on quality/other buckets
      
      let humanAccountCount, aiAccountCount;
      
      if (isOverloaded) {
        // Humans work on what they CAN handle
        humanAccountCount = accountCount * volumeCoverageFactor;
        aiAccountCount = accountCount * (1 - volumeCoverageFactor);
      } else {
        // Not overloaded: Use configured split ratio (default 70/30)
        const humanPct = (config.augmentationHumanPct || 70) / 100;
        humanAccountCount = accountCount * humanPct;
        aiAccountCount = accountCount * (1 - humanPct);
      }
      
      const humanCollectibleEmi = humanAccountCount * (activeBucket.avgEmi || 0);
      const aiCollectibleEmi = aiAccountCount * (activeBucket.avgEmi || 0);
      
      // Human portion maintains baseline recovery
      const humanCollectedPortion = humanCollectibleEmi * (activeBucket.recoveryRate / 100);
      // AI portion uses enhanced recovery
      const aiCollectedPortion = aiCollectibleEmi * (aiRecoveryRate / 100);
      
      const totalCollected_Hybrid = humanCollectedPortion + aiCollectedPortion;
      const blendedRecRate = totalCollectibleEmi > 0 ? (totalCollected_Hybrid / totalCollectibleEmi) * 100 : 0;
      
      const hybridFee = getFeeRate(blendedRecRate, activeBucket);
      // FIXED: Conservative = use LOWER of human or hybrid fee
      const conservativeFee = Math.min(humanAppliedFee, hybridFee);
      const appliedFee = conservativeMode ? conservativeFee : hybridFee;
      
      targetRevenue = totalCollected_Hybrid * (appliedFee / 100);
      targetCollectedEmi = totalCollected_Hybrid;
      targetFeeRate = appliedFee;
      targetTierInfo = getTierLevel(blendedRecRate, activeBucket);

      // AI cost calculation
      const aiConnectedAccounts_Augment = aiAccountCount * (aiConnectRate / 100);
      aiTotalMinutes = aiConnectedAccounts_Augment * (config.aiAvgTalkDuration || 0);
      aiEffectiveRatePerMin = (config.aiRatePerMinute || 0) + (config.aiTelecomRate || 0) + (config.aiQaCost || 0);
      const aiVariableCost_Augment = aiTotalMinutes * aiEffectiveRatePerMin;
      
      // AI Fixed Costs (same in augmentation mode)
      const aiPlatformFee = config.aiPlatformFee || 0;
      const aiSupervisionCost = (config.aiSupervisionAgents || 0) * (config.aiSupervisionSalary || 0);
      const aiSetupAmortized = (config.aiSetupCost || 0) / (config.aiSetupAmortizationMonths || 12);
      const aiFixedCosts = aiPlatformFee + aiSupervisionCost + aiSetupAmortized;
      
      const aiCost_Augment = aiVariableCost_Augment + aiFixedCosts;
      
      targetTotalCost = totalHumanCost + aiCost_Augment; 
      targetProfit = targetRevenue - targetTotalCost;
      targetMargin = targetRevenue > 0 ? (targetProfit / targetRevenue) * 100 : 0;
      targetAccountsCount = accountCount; 
  }

  const targetCPA = targetAccountsCount > 0 ? targetTotalCost / targetAccountsCount : 0;
  
  const profitUplift = targetProfit - humanProfit;
  const isAiBetter = profitUplift > 0;
  const costOfInaction = Math.abs(profitUplift);
  
  const savingsPct = totalHumanCost > 0 ? ((totalHumanCost - targetTotalCost) / totalHumanCost) * 100 : 0;
  
  const isTierImproved = targetTierInfo.level > humanTierInfo.level;
  
  // Business Logic Check: AI recovery vs Human recovery
  const aiRecoveryLower = strategyMode === 'displacement' && aiRecoveryRate < humanEffectiveRecoveryRate;
  const recoveryGap = humanEffectiveRecoveryRate - aiRecoveryRate;
  
  // Sanity Checks (flag unrealistic scenarios)
  const peakUtilizationWarning = peakUtilization > 200; // Catastrophic overload
  const underutilizationWarning = capacityUtilization < 50; // Over-staffed
  const upliftTooHighWarning = profitUplift > humanProfit * 5; // >500% gain seems unrealistic
  const recoveryTooHighWarning = aiRecoveryRate > 99; // Impossible in real world
  const tierJumpWarning = isTierImproved && (targetTierInfo.level - humanTierInfo.level) > 1; // Jumping 2+ tiers at once
  
  // ADDITIONAL SANITY CHECKS
  const costPerCollectedRupee = humanCollectedEmi > 0 ? totalHumanCost / humanCollectedEmi : 0;
  const costRatioWarning = costPerCollectedRupee > 0.15; // Operating at >15% cost ratio
  
  const maturityPerformanceWarning = rampMonth <= 2 && aiRecoveryRate > humanEffectiveRecoveryRate;
  
  const connectsPerAgentPerDay = (config.hConnectsPerHour * config.hProductiveHours) / 22;
  const productivityWarning = connectsPerAgentPerDay < 40 || connectsPerAgentPerDay > 100;
  
  // ANALYTICS ROI (Separate Value Stream) - FIXED
  const analyticsEnabled = config.aiAnalyticsEnabled;
  const analyticsMonthlyCost = (config.analyticsCallsPerMonth || 0) * (config.analyticsCostPerCall || 0);
  
  // FIXED: Analytics improves recovery on MISSED collections (gap opportunity)
  const missedCollections = totalCollectibleEmi - humanCollectedEmi;
  const analyticsRecoveryGain = analyticsEnabled 
    ? missedCollections * (config.analyticsRecoveryUplift || 0)
    : 0;
    
  const analyticsRevenueGain = analyticsRecoveryGain * (humanAppliedFee / 100);
  const analyticsNetProfit = analyticsRevenueGain - analyticsMonthlyCost;
  const analyticsROI = analyticsMonthlyCost > 0 ? (analyticsNetProfit / analyticsMonthlyCost) * 100 : 0;

  // Missed Revenue from overload - FIXED
  const accountsMissed = isOverloaded ? accountCount * (1 - volumeCoverageFactor) : 0;
  const missedCollectibleEmi = accountsMissed * activeBucket.avgEmi;
  // FIXED: Late-contacted accounts have much lower recovery (30-40% of baseline)
  const lateContactRecoveryRate = activeBucket.recoveryRate * 0.35;
  const potentialCollectedOnMissed = missedCollectibleEmi * (lateContactRecoveryRate / 100);
  const missedRevenueVal = potentialCollectedOnMissed * (getFeeRate(lateContactRecoveryRate, activeBucket) / 100);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
      
      {/* Top Navigation & Controls */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-3 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <LayoutDashboard className="w-5 h-5 text-white" />
            </div>
            <div>
               <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-700 to-indigo-500 bg-clip-text text-transparent leading-none">
                AI Collections ROI Calculator
              </h1>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                Build Your Business Case • {strategyMode === 'displacement' ? 'Full AI Replacement' : 'Hybrid Augmentation'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
             {/* Strategy Selector */}
             <div className="flex items-center bg-slate-100 rounded-lg p-1 border border-slate-200">
                <button 
                  onClick={() => setStrategyMode('displacement')}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${strategyMode === 'displacement' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  🔄 Replace Team
                </button>
                <button 
                  onClick={() => setStrategyMode('augmentation')}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${strategyMode === 'augmentation' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  ➕ Add AI Support
                </button>
             </div>

             <div className="h-6 w-px bg-slate-200"></div>

             {/* Ramp Up Slider with clearer labeling */}
             <div className="flex flex-col w-40">
                <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase mb-1">
                   <span>AI Maturity</span>
                   <span className="text-indigo-600">
                     {rampMonth === 1 && "Learning"}
                     {rampMonth === 2 && "Improving"}
                     {rampMonth === 3 && "Optimizing"}
                     {rampMonth === 4 && "Refined"}
                     {rampMonth === 5 && "Mature"}
                     {rampMonth === 6 && "Peak"}
                   </span>
                </div>
                <input 
                  type="range" min="1" max="6" step="1" 
                  value={rampMonth} 
                  onChange={(e) => setRampMonth(parseInt(e.target.value))}
                  className="h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="flex justify-between text-[9px] text-slate-400 mt-1">
                  <span>M1</span>
                  <span>M6</span>
                </div>
             </div>

             {/* AI Features Toggle */}
             <div className="flex flex-col gap-2">
               <label className="flex items-center gap-2 text-xs cursor-pointer">
                 <input 
                   type="checkbox" 
                   checked={config.aiMemoryEnabled}
                   onChange={(e) => updateConfig('aiMemoryEnabled', e.target.checked)}
                   className="w-4 h-4 accent-purple-600"
                 />
                 <span className="text-slate-600">
                   <span className="font-bold text-purple-600">🧠 Memory</span>
                 </span>
               </label>
               <label className="flex items-center gap-2 text-xs cursor-pointer">
                 <input 
                   type="checkbox" 
                   checked={config.aiPredictionsEnabled}
                   onChange={(e) => updateConfig('aiPredictionsEnabled', e.target.checked)}
                   className="w-4 h-4 accent-violet-600"
                 />
                 <span className="text-slate-600">
                   <span className="font-bold text-violet-600">🤖 ML</span>
                 </span>
               </label>
               <label className="flex items-center gap-2 text-xs cursor-pointer">
                 <input 
                   type="checkbox" 
                   checked={config.aiAnalyticsEnabled}
                   onChange={(e) => updateConfig('aiAnalyticsEnabled', e.target.checked)}
                   className="w-4 h-4 accent-cyan-600"
                 />
                 <span className="text-slate-600">
                   <span className="font-bold text-cyan-600">📊 Analytics</span>
                 </span>
               </label>
             </div>

             <div className="h-6 w-px bg-slate-200"></div>

             {/* Conservative Toggle with tooltip */}
             <div className="flex items-center gap-1">
               <div className="flex items-center gap-2 cursor-pointer" onClick={() => setConservativeMode(!conservativeMode)}>
                  <div className={`w-8 h-4 rounded-full relative transition-colors ${conservativeMode ? 'bg-amber-500' : 'bg-slate-300'}`}>
                     <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow-sm transition-all ${conservativeMode ? 'left-4.5' : 'left-0.5'}`}></div>
                  </div>
                  <span className="text-[10px] font-bold uppercase text-slate-500">Conservative</span>
               </div>
               <InfoTooltip placement="bottom" text="Conservative mode uses the LOWER of human tier or AI tier. Protects against over-optimistic projections while still showing gains." />
             </div>

             <button 
               onClick={() => setActiveTab(activeTab === 'dashboard' ? 'config' : 'dashboard')}
               className="ml-2 px-4 py-2 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-lg border border-indigo-200 hover:bg-indigo-100 transition-colors"
             >
               {activeTab === 'dashboard' ? '⚙️ Edit Inputs' : '📊 View Dashboard'}
             </button>
             
             {activeTab === 'config' && (
               <button 
                 onClick={handleReset}
                 className="px-4 py-2 bg-slate-50 text-slate-700 text-xs font-bold rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors"
               >
                 🔄 Reset Defaults
               </button>
             )}
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8">
        
        {/* TAB: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            
            {/* Bucket Selector */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-12">
                <div className="mb-3 text-center">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 border border-indigo-200 rounded-lg text-xs text-indigo-700">
                    <Activity className="w-4 h-4" />
                    <span>💡 <strong>Interactive Calculator:</strong> All values update instantly as you change inputs below</span>
                  </div>
                </div>
                <Card className="p-1">
                  <div className="flex p-1 gap-1 overflow-x-auto">
                    {config.buckets.map(b => (
                      <button
                        key={b.id}
                        onClick={() => setActiveBucketId(b.id)}
                        className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                          activeBucketId === b.id 
                            ? 'bg-white shadow-sm ring-1 ring-slate-200 text-indigo-700 border-b-2 border-indigo-500' 
                            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                        }`}
                      >
                        {b.name}
                      </button>
                    ))}
                  </div>
                </Card>
              </div>
            </div>

            {/* Sanity Check Warnings */}
            {(peakUtilizationWarning || underutilizationWarning || upliftTooHighWarning || recoveryTooHighWarning || tierJumpWarning || costRatioWarning || maturityPerformanceWarning || productivityWarning) && (
              <Card className="p-6 bg-amber-50 border-amber-300">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-amber-900 mb-2">⚠️ Reality Check: These numbers need review</h3>
                    <div className="space-y-2 text-xs text-amber-800">
                      {peakUtilizationWarning && (
                        <div className="bg-white/60 p-2 rounded border border-amber-300">
                          <strong>Peak Overload ({fmtPct(peakUtilization)}):</strong> Your team is catastrophically overloaded during Days 1-10. 
                          Consider: (1) Add {Math.ceil(config.agentCount * 0.5)} agents, OR (2) Reduce portfolio size
                        </div>
                      )}
                      {underutilizationWarning && (
                        <div className="bg-white/60 p-2 rounded border border-amber-300">
                          <strong>Under-Utilized ({fmtPct(capacityUtilization)}):</strong> Your team has excess capacity. 
                          Consider: (1) Taking more volume, OR (2) Reducing team size
                        </div>
                      )}
                      {upliftTooHighWarning && (
                        <div className="bg-white/60 p-2 rounded border border-amber-300">
                          <strong>Uplift Too High ({fmtPct((profitUplift/humanProfit) * 100)}):</strong> 500% profit improvement is unrealistic. 
                          Check: Recovery rates, costs, and tier assumptions
                        </div>
                      )}
                      {recoveryTooHighWarning && (
                        <div className="bg-white/60 p-2 rounded border border-amber-300">
                          <strong>Recovery Too High ({fmtPct(aiRecoveryRate)}):</strong> 99% recovery is impossible in real world. 
                          Industry max for {activeBucket.name}: ~{fmtPct(bucketRecoveryCap)}
                        </div>
                      )}
                      {tierJumpWarning && (
                        <div className="bg-white/60 p-2 rounded border border-amber-300">
                          <strong>Tier Jump Too Large:</strong> Jumping {targetTierInfo.level - humanTierInfo.level} tiers at once is unlikely.
                          Verify recovery rate assumptions
                        </div>
                      )}
                      {costRatioWarning && (
                        <div className="bg-white/60 p-2 rounded border border-amber-300">
                          <strong>Cost Structure Unsustainable ({fmtPct(costPerCollectedRupee * 100)}):</strong> Spending {fmtPct(15)}to collect ₹100.
                          Your cost structure needs optimization
                        </div>
                      )}
                      {maturityPerformanceWarning && (
                        <div className="bg-white/60 p-2 rounded border border-amber-300">
                          <strong>Early Month Performance Unrealistic:</strong> AI unlikely to outperform humans in Month {rampMonth}.
                          Consider more conservative ramp-up assumptions
                        </div>
                      )}
                      {productivityWarning && (
                        <div className="bg-white/60 p-2 rounded border border-amber-300">
                          <strong>Agent Productivity Unusual ({fmtNum(connectsPerAgentPerDay)}/day):</strong> Typical range is 40-80 connects/agent/day.
                          Verify productivity assumptions
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            )}


            {/* Golden Equation Section */}
            <Card className="p-6 bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-indigo-600 rounded-lg">
                  {/* <TrendingUp className="w-6 h-6 text-white" /> */}
                  <span className="text-white font-bold text-xl">Calculations</span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-indigo-900">🏆 The Golden Equation of Collections</h3>
                  <p className="text-xs text-indigo-600">Understanding what drives profit in collections</p>
                </div>
              </div>

              {/* The Master Formula */}
              <div className="bg-white rounded-lg p-4 border-2 border-indigo-300 mb-4">
                <div className="text-center font-mono text-sm text-indigo-900 mb-2">
                  <div className="font-bold text-base mb-2">💰 PROFIT = REVENUE − COST</div>
                  <div className="text-xs opacity-75">where</div>
                  <div className="mt-2">REVENUE = Accounts × EMI × <span className="text-indigo-600 font-bold">RECOVERY%</span> × Fee%</div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-indigo-200">
                  <div className="text-center text-sm text-indigo-900 font-bold mb-2">
                    Recovery Rate Breakdown:
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-[10px]">
                    <div className="text-center p-2 bg-indigo-50 rounded">
                      <div className="font-bold text-indigo-700">REACH</div>
                      <div className="text-indigo-600">Coverage</div>
                    </div>
                    <div className="text-center p-2 bg-indigo-50 rounded">
                      <div className="font-bold text-indigo-700">CONNECT</div>
                      <div className="text-indigo-600">Pick-up</div>
                    </div>
                    <div className="text-center p-2 bg-indigo-50 rounded">
                      <div className="font-bold text-indigo-700">CONVERT</div>
                      <div className="text-indigo-600">Promise</div>
                    </div>
                    <div className="text-center p-2 bg-indigo-50 rounded">
                      <div className="font-bold text-indigo-700">COLLECT</div>
                      <div className="text-indigo-600">Pay</div>
                    </div>
                  </div>
                  <div className="text-center mt-2 text-[10px] text-indigo-600">
                    Recovery = Base ROR × Reach × (Connect × Convert × Collect Effectiveness)
                  </div>
                </div>
              </div>

              {/* Comparison Table */}
              <div className="bg-white rounded-lg p-4 border border-indigo-200">
                <div className="grid grid-cols-5 gap-2 text-[10px] mb-2 font-bold text-indigo-900 border-b border-indigo-200 pb-2">
                  <div>Variable</div>
                  <div className="text-center">Human</div>
                  <div className="text-center">AI</div>
                  <div className="text-center">Change</div>
                  <div>Driver</div>
                </div>

                {/* REACH Row */}
                <div className="grid grid-cols-5 gap-2 text-[10px] py-2 border-b border-slate-100 items-center">
                  <div className="font-semibold text-indigo-700">REACH</div>
                  <div className="text-center text-slate-700">{fmtPct(humanCoveragePct || 0)}</div>
                  <div className="text-center text-indigo-700 font-bold">100%</div>
                  <div className="text-center text-emerald-600 font-bold">+{fmtPct(100 - (humanCoveragePct || 0))}</div>
                  <div className="text-slate-600">No capacity limits</div>
                </div>

                {/* CONNECT Row */}
                <div className="grid grid-cols-5 gap-2 text-[10px] py-2 border-b border-slate-100 items-center">
                  <div className="font-semibold text-indigo-700">CONNECT</div>
                  <div className="text-center text-slate-700">{fmtPct(activeBucket?.connectRate || 0)}</div>
                  <div className="text-center text-indigo-700 font-bold">{fmtPct(aiConnectRate || 0)}</div>
                  <div className="text-center text-emerald-600 font-bold">+{fmtPct((aiConnectRate || 0) - (activeBucket?.connectRate || 0))}</div>
                  <div className="text-slate-600">Timing + Retries</div>
                </div>

                {/* CONVERT Row */}
                <div className="grid grid-cols-5 gap-2 text-[10px] py-2 border-b border-slate-100 items-center">
                  <div className="font-semibold text-indigo-700">CONVERT</div>
                  <div className="text-center text-slate-700">{fmtPct(activeBucket?.ptpConversion || 0)}</div>
                  <div className="text-center text-indigo-700 font-bold">{fmtPct(aiPtpRate || 0)}</div>
                  <div className="text-center text-emerald-600 font-bold">+{fmtPct((aiPtpRate || 0) - (activeBucket?.ptpConversion || 0))}</div>
                  <div className="text-slate-600">Persona + Strategy</div>
                </div>

                {/* COLLECT Row */}
                <div className="grid grid-cols-5 gap-2 text-[10px] py-2 border-b border-slate-100 items-center">
                  <div className="font-semibold text-indigo-700">COLLECT</div>
                  <div className="text-center text-slate-700">{fmtPct((config.humanPtpFollowupRate || 0) * 100)}</div>
                  <div className="text-center text-indigo-700 font-bold">{fmtPct((config.aiPtpFollowupRate || 0) * 100)}</div>
                  <div className="text-center text-emerald-600 font-bold">+{fmtPct(((config.aiPtpFollowupRate || 0) - (config.humanPtpFollowupRate || 0)) * 100)}</div>
                  <div className="text-slate-600">Memory + Follow-up</div>
                </div>

                {/* Separator */}
                <div className="my-2 border-t-2 border-indigo-300"></div>

                {/* COMBINED EFFECT Row */}
                <div className="grid grid-cols-5 gap-2 text-[10px] py-2 bg-indigo-50 rounded items-center font-bold">
                  <div className="text-indigo-900">RECOVERY</div>
                  <div className="text-center text-slate-700">{fmtPct(humanEffectiveRecoveryRate)}</div>
                  <div className="text-center text-indigo-700">{fmtPct(aiRecoveryRate)}</div>
                  <div className="text-center text-emerald-600">+{fmtPct(aiRecoveryRate - humanEffectiveRecoveryRate)}</div>
                  <div className="text-slate-600">All factors</div>
                </div>

                {/* FEE TIER Row */}
                <div className="grid grid-cols-5 gap-2 text-[10px] py-2 border-t border-slate-200 items-center">
                  <div className="font-semibold text-purple-700">FEE TIER</div>
                  <div className="text-center text-slate-700">Tier {humanTierInfo.level} ({humanAppliedFee}%)</div>
                  <div className="text-center text-purple-700 font-bold">Tier {targetTierInfo.level} ({targetFeeRate}%)</div>
                  <div className="text-center text-emerald-600 font-bold">{isTierImproved ? `+${fmtPct(((targetFeeRate - humanAppliedFee) / humanAppliedFee) * 100)}` : 'Same'}</div>
                  <div className="text-slate-600">Higher recovery</div>
                </div>

                {/* COST Row */}
                <div className="grid grid-cols-5 gap-2 text-[10px] py-2 border-t border-slate-200 items-center">
                  <div className="font-semibold text-rose-700">COST</div>
                  <div className="text-center text-slate-700">{fmtCurrency(totalHumanCost)}</div>
                  <div className="text-center text-rose-700 font-bold">{fmtCurrency(targetTotalCost)}</div>
                  <div className="text-center text-emerald-600 font-bold">{fmtPct(savingsPct)}</div>
                  <div className="text-slate-600">Variable model</div>
                </div>
              </div>

              {/* Bottom Summary */}
              <div className="mt-4 p-3 bg-gradient-to-r from-emerald-50 to-green-50 rounded-lg border border-emerald-200">
                <div className="text-xs font-bold text-emerald-900 mb-1">🎯 The Multiplication Effect:</div>
                <div className="text-[10px] text-emerald-800">
                  Each improvement MULTIPLIES with others. Small gains in REACH (+{fmtPct(100 - humanCoveragePct)}) 
                  × CONNECT (+{fmtPct(aiConnectRate - activeBucket.connectRate)}) 
                  × CONVERT (+{fmtPct(aiPtpRate - activeBucket.ptpConversion)}) 
                  × COLLECT (+{fmtPct((config.aiPtpFollowupRate - config.humanPtpFollowupRate) * 100)}) 
                  = <span className="font-bold text-emerald-700">Big profit jump!</span>
                </div>
              </div>
            </Card>

            {/* Executive Summary Banner */}
            {isAiBetter && (
              <Card className="p-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-indigo-600 rounded-lg">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-indigo-900 mb-2">💡 Strategic Opportunity Identified</h3>
                    <p className="text-sm text-indigo-800 mb-3">
                      By implementing {strategyMode === 'displacement' ? 'full AI replacement' : 'AI augmentation'} for <strong>{activeBucket.name}</strong>, you could increase monthly profit by <strong className="text-indigo-600">{fmtCurrency(profitUplift)}</strong>
                      {rampMonth < 6 && <span className="text-indigo-600"> (Month {rampMonth} projection)</span>}.
                    </p>
                    {rampMonth < 6 && (
                      <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-800">
                        📈 <strong>Ramp-Up Note:</strong> This shows Month {rampMonth} performance. By Month 6, profit improvement reaches <strong>{fmtCurrency(profitUplift * (1 / maturityFactors[rampMonth]))}</strong>/month as AI reaches full maturity.
                      </div>
                    )}
                    {aiRecoveryLower && (
                      <div className="mb-3 p-2 bg-amber-50 border border-amber-200 rounded text-xs text-amber-800">
                        ⚠️ Note: AI recovery rate ({fmtPct(aiRecoveryRate)}) is lower than human ({fmtPct(humanEffectiveRecoveryRate)}), but <strong>massive cost savings ({fmtPct(savingsPct)})</strong> drive profit growth. Consider client expectations.
                      </div>
                    )}
                    <div className="grid grid-cols-3 gap-4 text-xs">
                      <div className="bg-white/70 p-2 rounded">
                        <div className="text-slate-500">Annual Impact</div>
                        <div className="font-bold text-indigo-700 text-lg">{fmtCurrency(profitUplift * 12)}</div>
                      </div>
                      <div className="bg-white/70 p-2 rounded">
                        <div className="text-slate-500">Cost Reduction</div>
                        <div className="font-bold text-emerald-700 text-lg">{savingsPct.toFixed(0)}%</div>
                      </div>
                      <div className="bg-white/70 p-2 rounded">
                        <div className="text-slate-500">Maturity Level</div>
                        <div className="font-bold text-purple-700 text-lg">{(currentMaturity * 100).toFixed(0)}%</div>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* 2. KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="p-5 border-l-4 border-l-slate-400">
                <div className="flex justify-between items-start mb-2">
                  <div className="p-2 bg-slate-100 rounded-lg">
                    <Users className="w-5 h-5 text-slate-600" />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Current</span>
                    <InfoTooltip text="Your current monthly profit = Revenue from client fees MINUS your operating costs (salaries, telecom, etc.). This is your baseline before AI." />
                  </div>
                </div>
                <div className="text-2xl font-bold text-slate-800">{fmtCurrency(humanProfit)}</div>
                <div className="text-sm text-slate-500 mt-1">Monthly Profit</div>
              </Card>

              <Card className="p-5 border-l-4 border-l-indigo-500 relative">
                <div className="absolute top-0 right-0 p-1 bg-indigo-500 rounded-bl-lg rounded-tr-xl">
                   <Activity className="w-3 h-3 text-white" />
                </div>
                <div className="flex justify-between items-start mb-2">
                  <div className="p-2 bg-indigo-100 rounded-lg">
                    <Bot className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">
                      With AI
                    </span>
                    <InfoTooltip text="Projected profit with AI = Higher revenue (AI reaches more customers + better recovery) MINUS lower costs (no salaries, pay per minute). Shows what you could earn." />
                  </div>
                </div>
                <div className="text-2xl font-bold text-indigo-700">{fmtCurrency(targetProfit)}</div>
                <div className="text-sm text-slate-500 mt-1">Monthly Profit</div>
              </Card>

              <Card className={`p-5 border-l-4 ${savingsPct > 0 ? 'border-l-emerald-500' : 'border-l-amber-500'}`}>
                <div className="flex justify-between items-start mb-2">
                  <div className={`p-2 rounded-lg ${savingsPct > 0 ? 'bg-emerald-100' : 'bg-amber-100'}`}>
                    <Coins className={`w-5 h-5 ${savingsPct > 0 ? 'text-emerald-600' : 'text-amber-600'}`} />
                  </div>
                  <InfoTooltip text={strategyMode === 'displacement' ? "How much you save on costs = (Current costs - AI costs) ÷ Current costs. Lower costs mean higher margins!" : "Profit margin improvement = (AI profit margin - Human profit margin). Better efficiency drives higher margins."} />
                </div>
                <div className={`text-2xl font-bold ${savingsPct > 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {strategyMode === 'displacement' ? savingsPct.toFixed(1) : (targetMargin - humanMargin).toFixed(1)}%
                </div>
                <div className="text-sm text-slate-500 mt-1">
                   {strategyMode === 'displacement' ? 'Cost Savings' : 'Margin Gain'}
                </div>
              </Card>

              <Card className={`p-5 border-l-4 ${isAiBetter ? 'border-l-rose-500 bg-rose-50/30' : 'border-l-emerald-500 bg-emerald-50/30'}`}>
                 <div className="flex justify-between items-start mb-2">
                  <div className={`p-2 rounded-lg ${isAiBetter ? 'bg-rose-100' : 'bg-emerald-100'}`}>
                    {isAiBetter ? <AlertCircle className="w-5 h-5 text-rose-600" /> : <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      {isAiBetter ? "Lost Profit" : "Decision"}
                    </span>
                    <InfoTooltip text="Money you're leaving on the table = AI profit - Current profit. This is how much MORE you could make each month by implementing AI." />
                  </div>
                </div>
                <div className={`text-2xl font-bold ${isAiBetter ? 'text-rose-700' : 'text-emerald-700'}`}>
                   {isAiBetter ? `-${fmtCurrency(costOfInaction)}` : "Current = Best"}
                </div>
                <div className="text-sm text-slate-500 mt-1 leading-tight">
                  {isAiBetter ? 'Per Month' : 'Status'}
                </div>
              </Card>
            </div>

            {/* 3. Detailed P&L Table */}
            <div className="flex flex-col gap-8">
              <div className="w-full">
                <Card className="overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                      <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                        <Table className="w-4 h-4 text-slate-400" />
                        Monthly P&L Statement (EMI-Based)
                      </h3>
                      <p className="text-[10px] text-slate-500 mt-1">
                        💡 Hover over any (i) icon to see how each number is calculated
                      </p>
                    </div>
                    <span className="text-xs font-medium text-slate-400 bg-white px-2 py-1 rounded border border-slate-200">
                      {activeBucket.name}
                    </span>
                  </div>
                  <div className="p-4">
                    {/* Headers */}
                    <div className="grid grid-cols-12 gap-2 pb-2 border-b border-slate-200 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      <div className="col-span-5">Line Item</div>
                      <div className="col-span-3 text-right">Human Ops</div>
                      <div className="col-span-4 text-right">
                        {strategyMode === 'displacement' ? 'AI (Replacement)' : 'Hybrid (Augment)'}
                      </div>
                    </div>

                    {/* Revenue Section */}
                    <div className="mt-2 mb-1 text-xs font-bold text-slate-400 uppercase pl-1">Revenue Generation</div>
                    <PlRow 
                      label="Total Accounts" 
                      human={accountCount} ai={accountCount} format={fmtNum} 
                      tooltip={{text: "Number of customer accounts in this bucket.", formula: "Direct Input"}}
                    />
                    <PlRow 
                      label="Total Collectible EMI (₹)" 
                      human={totalCollectibleEmi} ai={totalCollectibleEmi} format={fmtCurrency} 
                      tooltip={{text: "Sum of all pending EMIs. This is what vendors target for collection, not total POS.", formula: "Account Count × Avg EMI"}}
                    />
                    <PlRow 
                      label="Portfolio Coverage %" 
                      human={humanCoveragePct} ai={100} format={fmtPct} 
                      tooltip={{text: "Percentage of the file worked.", formula: "Capacity / Required Volume"}}
                      warning={isOverloaded}
                    />
                    <PlRow 
                      label={`Realized ROR %`} 
                      human={humanEffectiveRecoveryRate} 
                      ai={strategyMode === 'displacement' ? aiRecoveryRate : (targetCollectedEmi/totalCollectibleEmi)*100} 
                      format={fmtPct} 
                      tooltip={{text: "Rate of Recovery. % of collectible EMI actually collected.", formula: "Collected EMI / Total Collectible EMI"}}
                      highlightAi={true}
                    />
                    <PlRow 
                      label={`Collected EMI Amount`} 
                      human={humanCollectedEmi} 
                      ai={targetCollectedEmi} 
                      format={fmtCurrency} 
                      tooltip={{text: "Actual EMI amount collected from customers.", formula: "Collectible EMI × ROR %"}}
                      highlightAi={true}
                    />
                    
                    {/* Tier Display */}
                    <div className="grid grid-cols-12 gap-2 py-2 px-2 bg-indigo-50/30 rounded border border-indigo-100 my-1">
                      <div className="col-span-5 text-xs font-semibold text-indigo-900 flex items-center gap-1">
                        <Layers className="w-3 h-3 text-indigo-500" /> Active Payout Tier
                      </div>
                      <div className="col-span-3 text-right text-xs text-indigo-800 font-medium">
                        Tier {humanTierInfo.level} @ {humanAppliedFee}%
                      </div>
                      <div className="col-span-4 text-right text-xs text-indigo-800 font-bold flex justify-end gap-1">
                        {conservativeMode && <span className="text-amber-600 mr-1">(Locked)</span>}
                        Tier {targetTierInfo.level} @ {targetFeeRate}%
                        {isTierImproved && !conservativeMode && <ArrowRight className="w-3 h-3 text-emerald-500" />}
                      </div>
                    </div>

                    <PlRow 
                      label={`Fee Revenue`}
                      human={humanRevenue} ai={targetRevenue} format={fmtCurrency} type="revenue" isTotal 
                      tooltip={{text: "Revenue earned based on slab. Commission on collected EMI.", formula: "Collected EMI × Active Fee %"}}
                      highlightAi={true}
                    />
                    
                    {/* Cost Section */}
                    <div className="mt-4 mb-1 text-xs font-bold text-slate-400 uppercase pl-1 flex items-center justify-between cursor-pointer hover:text-indigo-600" onClick={() => setShowCostBreakdown(!showCostBreakdown)}>
                      <div className="flex items-center">
                         <span>Operational Costs</span>
                         <InfoTooltip text="Click to toggle details." />
                      </div>
                      {showCostBreakdown ? <ChevronUp className="w-3 h-3"/> : <ChevronDown className="w-3 h-3"/>}
                    </div>
                    
                    {showCostBreakdown && (
                      <div className="bg-slate-50 rounded border border-slate-100 mb-2">
                        <PlRow label="Human Fixed Costs" human={totalHumanFixedCost} ai={strategyMode === 'displacement' ? 0 : totalHumanFixedCost} format={fmtCurrency} indent />
                        <PlRow label="Human Telephony (Var)" human={humanVariableTelecomCost} ai={strategyMode === 'displacement' ? 0 : humanVariableTelecomCost} format={fmtCurrency} indent />
                        
                        <div className="py-1 border-t border-slate-200 my-1"></div>
                        <PlRow label="AI Platform + Tel" human={0} ai={aiTotalMinutes * (config.aiRatePerMinute + config.aiTelecomRate)} format={fmtCurrency} indent />
                        <PlRow label="AI Supervision/QC" human={0} ai={aiTotalMinutes * config.aiQaCost} format={fmtCurrency} indent />
                      </div>
                    )}
                    <PlRow label="Total OpEx" human={totalHumanCost} ai={targetTotalCost} format={fmtCurrency} type="cost" isTotal />

                    {/* Net Section */}
                    <div className="mt-6 mb-1 text-xs font-bold text-slate-400 uppercase pl-1">Net Performance</div>
                    <PlRow 
                      label="Net Profit (EBITDA)" 
                      human={humanProfit} ai={targetProfit} format={fmtCurrency} type="profit" isTotal 
                    />
                    <PlRow 
                      label="Margin %" 
                      human={humanMargin} ai={targetMargin} format={fmtPct} type="margin" 
                    />
                  </div>
                </Card>
              </div>

              {/* 4. Strategy Analysis Side Panel */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 
                 {/* Unit Economics */}
                 <Card className="p-6">
                   <SectionHeader title="Unit Economics" icon={Scale} />
                   <div className="space-y-6">
                      <div className="">
                          <div className="flex justify-between items-center text-xs mb-2">
                             <span className="text-slate-500 font-semibold">Cost Per Spoken Minute</span>
                             <InfoTooltip text="Fully loaded cost comparison per minute of actual conversation." formula="Total Cost / Total Spoken Minutes" />
                          </div>
                          <div className="flex justify-between items-center bg-slate-50 p-3 rounded border border-slate-100">
                             <div className="flex flex-col">
                               <span className="text-slate-700 font-mono text-sm">Human Effective</span>
                               <span className="text-[10px] text-slate-400">Fixed Cost / Utilization</span>
                             </div>
                             <span className="font-bold text-slate-800 text-lg">
                               {fmtPrecise(humanCostPerSpokenMinute)} <span className="text-[10px] font-normal text-slate-500">/ min</span>
                             </span>
                          </div>
                          <div className="flex justify-between items-center bg-indigo-50 p-3 rounded border border-indigo-100 mt-2">
                             <div className="flex flex-col">
                               <span className="text-indigo-700 font-mono text-sm">AI Flat Rate</span>
                               <span className="text-[10px] text-indigo-400">Pay-as-you-go</span>
                             </div>
                             <span className="font-bold text-indigo-800 text-lg">
                               {fmtPrecise(aiEffectiveRatePerMin)} <span className="text-[10px] font-normal text-indigo-500">/ min</span>
                             </span>
                          </div>
                      </div>

                      {/* CPA Analysis */}
                      <div className="pt-4 border-t border-slate-100">
                          <div className="flex justify-between items-center text-xs mb-2">
                             <span className="text-slate-500 font-semibold">Cost Per Account (CPA)</span>
                             <InfoTooltip text="Fully loaded cost to service one account." formula="Total OpEx / Total Accounts" />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                             <div className="bg-white border border-slate-200 p-2 rounded text-center">
                                <div className="text-[10px] text-slate-400 uppercase">Human CPA</div>
                                <div className="font-bold text-slate-700">{fmtCurrency(humanCPA)}</div>
                             </div>
                             <div className="bg-white border border-indigo-200 p-2 rounded text-center">
                                <div className="text-[10px] text-indigo-400 uppercase">AI CPA</div>
                                <div className="font-bold text-indigo-700">{fmtCurrency(targetCPA)}</div>
                             </div>
                          </div>
                      </div>
                   </div>
                 </Card>

                 {/* Capacity Analysis - WITH PEAK PERIOD REALITY */}
                 <Card className="p-6">
                    <SectionHeader title="Capacity Analysis" icon={Clock} />
                    <div className="space-y-4">
                       <div className="bg-amber-50 border border-amber-200 p-3 rounded text-xs text-amber-800 mb-3">
                         <div className="font-bold mb-1">📅 Collections Reality:</div>
                         <div>• <strong>{config.peakWorkloadPct}%</strong> of EMIs due in first <strong>{config.peakPeriodDays} days</strong></div>
                         <div>• Days 1-3: {(config.ultraEarlyFatigue * 100).toFixed(0)}% productivity (exhausted)</div>
                         <div>• Days 4-7: {(config.earlyMonthFatigue * 100).toFixed(0)}% productivity (recovering)</div>
                         <div>• Days 8-10: {(config.peakMonthFatigue * 100).toFixed(0)}% productivity (normal)</div>
                         <div>• Peak period is the REAL bottleneck</div>
                       </div>

                       <div className="grid grid-cols-2 gap-3 text-sm">
                         <div className="bg-white border border-slate-200 p-2 rounded">
                           <div className="text-[10px] text-slate-400 uppercase">Total Accounts</div>
                           <div className="font-bold text-slate-700">{fmtNum(accountCount)}</div>
                         </div>
                         <div className="bg-white border border-rose-200 p-2 rounded">
                           <div className="text-[10px] text-rose-400 uppercase">Peak Period Load</div>
                           <div className="font-bold text-rose-700">{fmtNum(peakWorkload)}</div>
                         </div>
                       </div>

                       <div className="border-t border-slate-200 pt-3">
                         <div className="flex justify-between items-center mb-2 text-xs">
                           <span className="text-slate-500">Average Monthly Utilization</span>
                           <span className="font-mono text-slate-600">{fmtPct(capacityUtilization)}</span>
                         </div>
                         <div className="flex justify-between items-center mb-3">
                           <span className="text-slate-700 font-bold">Peak Period (Days 1-10)</span>
                           <span className={`font-bold ${isPeakOverloaded ? 'text-rose-600' : 'text-emerald-600'}`}>
                             {fmtPct(peakUtilization)}
                           </span>
                         </div>
                         <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                            <div className={`h-3 rounded-full ${isPeakOverloaded ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(peakUtilization, 100)}%` }}></div>
                         </div>
                       </div>

                       {isPeakOverloaded && strategyMode === 'displacement' && (
                         <div className="mt-3 bg-rose-50 border border-rose-100 p-3 rounded-lg text-xs text-rose-800 flex flex-col gap-2">
                            <div>
                              <span className="font-bold block mb-1">🚨 Peak Period Crisis:</span>
                              During Days 1-10 when <strong>{config.peakWorkloadPct}%</strong> of work hits, your team can only cover <strong>{fmtPct(peakCoverageFactor * 100)}</strong> of accounts!
                            </div>
                            <div className="bg-white/60 p-2 rounded border border-rose-200 text-[10px] text-rose-700 font-mono">
                              📉 Accounts Missed in Peak: <strong className="text-rose-900">{fmtNum(peakWorkload * (1 - peakCoverageFactor))}</strong>
                            </div>
                            <div className="bg-white/60 p-2 rounded border border-rose-200 text-[10px] text-rose-700 font-mono">
                              💸 Lost Revenue (Peak Gap): <strong className="text-rose-900">{fmtCurrency(missedRevenueVal)}</strong>/month
                            </div>
                            <div className="mt-2 text-emerald-700 font-bold">
                              ✅ AI: No fatigue, handles 100% during peak, EVERY month
                            </div>
                         </div>
                       )}
                       
                       {!isPeakOverloaded && strategyMode === 'displacement' && (
                         <div className="mt-3 bg-emerald-50 border border-emerald-100 p-3 rounded-lg text-xs text-emerald-800">
                            <span className="font-bold block mb-1">✅ Peak Capacity OK</span>
                            Your team can handle even the peak period rush. But AI still offers <strong>{fmtPct(savingsPct)}</strong> cost savings with same results.
                         </div>
                       )}
                       
                       {strategyMode === 'augmentation' && (
                         <div className="mt-3 bg-indigo-50 border border-indigo-100 p-3 rounded-lg text-xs text-indigo-800">
                            <span className="font-bold block mb-1">💡 Hybrid Strategy:</span>
                            {isPeakOverloaded 
                              ? `AI handles the ${fmtNum(peakWorkload * (1 - peakCoverageFactor))} accounts you miss during peak period—capturing lost revenue.`
                              : `AI takes 30% of the load, letting your team focus on complex cases and quality.`
                            }
                         </div>
                       )}
                    </div>
                 </Card>

                 {/* AI Retry Impact */}
                 <Card className="p-6">
                    <SectionHeader title="AI Learning Curve" icon={Repeat} />
                    <div className="space-y-3">
                       {/* Maturity Progress */}
                       <div className="bg-indigo-50 p-3 rounded border border-indigo-100">
                          <div className="flex justify-between items-center mb-2">
                            <div className="text-xs text-indigo-600 font-bold">Month {rampMonth} Performance</div>
                            <div className="text-xs text-indigo-800 font-bold">{(currentMaturity * 100).toFixed(0)}% of Peak</div>
                          </div>
                          <div className="w-full bg-indigo-200 rounded-full h-2 overflow-hidden">
                            <div className="h-2 bg-indigo-600 rounded-full transition-all duration-500" style={{ width: `${currentMaturity * 100}%` }}></div>
                          </div>
                          <div className="mt-2 text-[10px] text-indigo-700">
                            {rampMonth === 1 && "⚙️ Initial setup - Testing & tuning scripts"}
                            {rampMonth === 2 && "📈 Rapid improvement - Learning from calls"}
                            {rampMonth === 3 && "🎯 Optimization phase - Fine-tuning flows"}
                            {rampMonth === 4 && "✨ Nearly optimal - Polishing details"}
                            {rampMonth === 5 && "🔧 Final adjustments - Mature system"}
                            {rampMonth === 6 && "🚀 Peak performance - Fully optimized"}
                          </div>
                       </div>
                       
                       {/* Retry Advantage */}
                       <div className="bg-slate-50 p-3 rounded border border-slate-100">
                          <div className="text-xs text-slate-600 font-bold mb-1">🔁 Automated Retry System</div>
                          <div className="text-sm text-slate-700">
                            AI retries non-contactable numbers <strong>{config.aiRetryAttempts}×</strong> automatically, adding <strong>+{retryBoost}%</strong> to connect rate
                          </div>
                       </div>
                       
                       <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-white p-2 rounded border border-slate-200">
                             <div className="text-slate-400 mb-1">Human Connect</div>
                             <div className="font-bold text-slate-700">{fmtPct(baseConnectRate)}</div>
                          </div>
                          <div className="bg-white p-2 rounded border border-indigo-200">
                             <div className="text-indigo-400 mb-1">AI Connect (M{rampMonth})</div>
                             <div className="font-bold text-indigo-700">{fmtPct(aiConnectRate)}</div>
                          </div>
                       </div>
                       <div className="text-[10px] text-slate-500 italic mt-2">
                         Humans get tired. Humans forget. AI doesn't.
                       </div>
                    </div>
                 </Card>

                 {/* Cost vs Revenue Tradeoff Card */}
                 {strategyMode === 'displacement' && (
                   <Card className="p-6">
                     <SectionHeader title="Value Driver Analysis" icon={Target} />
                     <div className="space-y-3">
                       <div className="text-xs text-slate-600 mb-3">
                         Understanding where profit improvement comes from:
                       </div>
                       
                       <div className="space-y-2">
                         <div className="flex justify-between items-center text-xs">
                           <span className="text-slate-600">Cost Savings</span>
                           <span className={`font-bold ${savingsPct > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                             {savingsPct > 0 ? '+' : ''}{fmtCurrency(totalHumanCost - targetTotalCost)}
                           </span>
                         </div>
                         <div className="flex justify-between items-center text-xs">
                           <span className="text-slate-600">Revenue Change</span>
                           <span className={`font-bold ${targetRevenue >= humanRevenue ? 'text-emerald-600' : 'text-rose-600'}`}>
                             {targetRevenue >= humanRevenue ? '+' : ''}{fmtCurrency(targetRevenue - humanRevenue)}
                           </span>
                         </div>
                         <div className="border-t border-slate-200 pt-2 flex justify-between items-center text-xs font-bold">
                           <span className="text-slate-800">Net Profit Impact</span>
                           <span className={`${profitUplift > 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                             {profitUplift > 0 ? '+' : ''}{fmtCurrency(profitUplift)}
                           </span>
                         </div>
                       </div>

                       {aiRecoveryLower && (
                         <div className="mt-3 p-2 bg-amber-50 border border-amber-200 rounded text-xs text-amber-800">
                           <div className="font-bold mb-1">⚖️ Business Decision:</div>
                           <div>Accept {fmtPct(recoveryGap)} lower recovery in exchange for {fmtPct(savingsPct)} cost reduction?</div>
                         </div>
                       )}
                     </div>
                   </Card>
                 )}

                 {/* AI Memory & ML Intelligence Card - Bucket X Only */}
                 {activeBucket.id === 'b_x' && config.aiMemoryEnabled && (
                   <Card className="p-6 border-l-4 border-l-purple-500">
                     <div className="flex items-center justify-between mb-4">
                       <SectionHeader title="AI Memory + ML Intelligence" icon={Activity} />
                       <div className="text-[10px] text-purple-600 bg-purple-50 px-2 py-1 rounded border border-purple-200">
                         Affects: CONNECT, CONVERT, COLLECT
                       </div>
                     </div>
                     <div className="space-y-3">
                       {/* Core Memory */}
                       <div className="bg-purple-50 p-3 rounded border border-purple-100">
                         <div className="text-xs text-purple-600 font-bold mb-2 flex items-center justify-between">
                           <span>🧠 Longitudinal Customer Intelligence</span>
                           <span className="text-[9px] bg-white px-2 py-0.5 rounded">+7% to recovery</span>
                         </div>
                         <div className="text-xs text-purple-900 space-y-1">
                           <div>✓ Remembers <strong>every interaction</strong> with each customer</div>
                           <div>✓ Knows what worked: WhatsApp? Legal threat? Cost explanation?</div>
                           <div>✓ Tracks payment patterns & preferred channels</div>
                           <div>✓ Matches optimal strategy to customer personality</div>
                         </div>
                         
                         <div className="mt-2 p-2 bg-white/60 rounded border border-purple-300 text-[10px]">
                           <div className="font-bold text-purple-700 mb-1">📐 Equation Impact:</div>
                           <div className="grid grid-cols-3 gap-1 text-[9px]">
                             <div>
                               <div className="text-purple-600 font-bold">CONNECT</div>
                               <div className="text-purple-900">Timing: +1.4%</div>
                             </div>
                             <div>
                               <div className="text-purple-600 font-bold">CONVERT</div>
                               <div className="text-purple-900">Strategy: +2.8%</div>
                             </div>
                             <div>
                               <div className="text-purple-600 font-bold">COLLECT</div>
                               <div className="text-purple-900">Follow-up: +2.8%</div>
                             </div>
                           </div>
                         </div>
                       </div>

                       {/* ML Predictions */}
                       {config.aiPredictionsEnabled && (
                         <div className="bg-gradient-to-r from-violet-50 to-purple-50 p-3 rounded border border-violet-200">
                           <div className="text-xs text-violet-600 font-bold mb-2 flex items-center justify-between">
                             <span>🤖 ML-Powered Predictions</span>
                             <span className="text-[9px] bg-white px-2 py-0.5 rounded">+1.6% efficiency</span>
                           </div>
                           <div className="text-xs text-violet-900 space-y-1">
                             <div>• <strong>Payment Probability:</strong> 82% accuracy predicting who will pay</div>
                             <div>• <strong>Path Prediction:</strong> Will they stabilize, rollback, or default?</div>
                             <div>• <strong>Optimal Timing:</strong> Best time/day to reach each customer</div>
                             <div>• <strong>Churn Detection:</strong> Early warning 60 days before default</div>
                           </div>
                           <div className="mt-2 p-2 bg-white/60 rounded border border-violet-300 text-[10px] text-violet-700">
                             <strong>Improves REACH:</strong> Prioritizes high-probability accounts first → Better use of capacity → +10% effective reach
                           </div>
                         </div>
                       )}

                       {/* Intelligent Triage */}
                       {config.aiTriageEnabled && (
                         <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-3 rounded border border-amber-200">
                           <div className="text-xs text-amber-700 font-bold mb-2 flex items-center justify-between">
                             <span>🎯 Intelligent Triage & Queue Management</span>
                             <span className="text-[9px] bg-white px-2 py-0.5 rounded">+1.9% conversion</span>
                           </div>
                           <div className="text-xs text-amber-900 space-y-1">
                             <div><strong>For AI-Only:</strong> Auto-prioritize high-probability accounts first</div>
                             <div><strong>For Augmentation:</strong> Route complex cases to humans with full context</div>
                             <div className="pt-2 mt-2 border-t border-amber-300">
                               <div className="font-bold mb-1">Smart Routing Examples:</div>
                               <div>✓ <strong>Easy:</strong> Routine follow-up → AI handles</div>
                               <div>✓ <strong>Complex:</strong> Dispute, hardship → Human with context</div>
                               <div>✓ <strong>High-Value:</strong> Large settlement → Senior agent</div>
                             </div>
                           </div>
                           <div className="mt-2 p-2 bg-white/60 rounded border border-amber-300 text-[10px]">
                             <strong>Improves CONVERT:</strong> Right treatment for right customer → 88% vs 40% triage accuracy → Higher PTP rate
                           </div>
                         </div>
                       )}

                       {/* Escalation Matrix & Persona Matching */}
                       {config.aiEscalationEnabled && config.aiPersonaMatchingEnabled && (
                         <div className="bg-gradient-to-r from-rose-50 to-pink-50 p-3 rounded border border-rose-200">
                           <div className="text-xs text-rose-700 font-bold mb-2 flex items-center justify-between">
                             <span>🎭 Dynamic Escalation & Persona Matching</span>
                             <span className="text-[9px] bg-white px-2 py-0.5 rounded">+6% PTP rate</span>
                           </div>
                           <div className="text-xs text-rose-900 space-y-2">
                             <div className="font-bold">AI adapts voice, tone & escalation based on customer psychology:</div>
                             
                             <div className="grid grid-cols-2 gap-2 text-[10px]">
                               <div className="bg-white p-2 rounded border border-rose-200">
                                 <div className="font-bold text-rose-600">👩 Empathetic</div>
                                 <div className="text-rose-800">Soft, understanding</div>
                                 <div className="text-emerald-600 font-bold">{fmtPct(config.aiPersonas.empathetic.successRate * 100)} success</div>
                               </div>
                               <div className="bg-white p-2 rounded border border-rose-200">
                                 <div className="font-bold text-rose-600">👨 Authoritative</div>
                                 <div className="text-rose-800">Firm, direct</div>
                                 <div className="text-emerald-600 font-bold">{fmtPct(config.aiPersonas.authoritative.successRate * 100)} success</div>
                               </div>
                               <div className="bg-white p-2 rounded border border-rose-200">
                                 <div className="font-bold text-rose-600">👤 Neutral</div>
                                 <div className="text-rose-800">Professional</div>
                                 <div className="text-emerald-600 font-bold">{fmtPct(config.aiPersonas.neutral.successRate * 100)} success</div>
                               </div>
                               <div className="bg-white p-2 rounded border border-rose-200">
                                 <div className="font-bold text-rose-600">👔 Manager</div>
                                 <div className="text-rose-800">Authority figure</div>
                                 <div className="text-emerald-600 font-bold">{fmtPct(config.aiPersonas.managerial.successRate * 100)} success</div>
                               </div>
                             </div>

                             <div className="bg-white/60 p-2 rounded border border-rose-300 text-[10px]">
                               <div className="font-bold mb-1">🔄 Escalation Flow Example:</div>
                               <div>Call 1: Empathetic AI → No response</div>
                               <div>Call 2: "Transferring to supervisor" → Authoritative AI</div>
                               <div>Call 3: "Manager will call" → Senior Manager persona</div>
                             </div>
                             
                             <div className="p-2 bg-white/60 rounded border border-rose-300 text-[10px] text-rose-700">
                               <strong>Improves CONVERT:</strong> 78% success with matched persona vs 65% random → Psychology-driven approach
                             </div>
                           </div>
                         </div>
                       )}

                       <div className="grid grid-cols-2 gap-2 text-xs">
                         <div className="bg-white border border-slate-200 p-2 rounded">
                           <div className="text-slate-400 mb-1">Human Context Recall</div>
                           <div className="font-bold text-slate-700">{fmtPct(config.humanContextRetention * 100)}</div>
                           <div className="text-[10px] text-slate-500">Forgets 70%</div>
                         </div>
                         <div className="bg-white border border-purple-200 p-2 rounded">
                           <div className="text-purple-400 mb-1">AI Perfect Memory</div>
                           <div className="font-bold text-purple-700">{fmtPct(config.aiContextRetention * 100)}</div>
                           <div className="text-[10px] text-purple-500">Never forgets</div>
                         </div>
                       </div>

                       <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-3 rounded border border-purple-200 text-xs">
                         <div className="font-bold text-purple-900 mb-1">💡 Combined Intelligence Impact:</div>
                         <div className="text-purple-800">
                           In Bucket X, AI builds complete customer profiles with memory, predictions, and adaptive personas.
                           <strong> Total boost: ~12% to effectiveness multiplier</strong> (features complement, not compound).
                           Humans can't match this level of sophistication and consistency.
                         </div>
                       </div>

                       <div className="pt-2 border-t border-slate-200">
                         <div className="text-xs text-slate-600 mb-2">PTP Follow-up Accuracy:</div>
                         <div className="grid grid-cols-2 gap-2">
                           <div className="text-center">
                             <div className="text-[10px] text-slate-400">Human</div>
                             <div className="text-lg font-bold text-slate-700">{fmtPct(config.humanPtpFollowupRate * 100)}</div>
                             <div className="text-[9px] text-rose-600">Misses 40%</div>
                           </div>
                           <div className="text-center">
                             <div className="text-[10px] text-purple-400">AI</div>
                             <div className="text-lg font-bold text-purple-700">{fmtPct(config.aiPtpFollowupRate * 100)}</div>
                             <div className="text-[9px] text-emerald-600">Methodical</div>
                           </div>
                         </div>
                       </div>
                     </div>
                   </Card>
                 )}

                 {/* Memory Not Applicable Notice for Other Buckets */}
                 {activeBucket.id !== 'b_x' && config.aiMemoryEnabled && (
                   <Card className="p-4 border-l-4 border-l-slate-300 bg-slate-50">
                     <div className="text-xs text-slate-600">
                       <div className="font-bold mb-2">ℹ️ Why No Memory Boost Here?</div>
                       <div>
                         AI memory works best in <strong>Bucket X</strong> where the same customers appear monthly. 
                         In {activeBucket.name}, customers typically don't repeat as frequently, so historical context is less valuable.
                       </div>
                     </div>
                   </Card>
                 )}

                 {/* AI Analytics ROI Card - NEW */}
                 {analyticsEnabled && (
                   <Card className="p-6 border-l-4 border-l-cyan-500">
                     <SectionHeader title="AI Analytics Value" icon={BarChart3} />
                     <div className="space-y-3">
                       <div className="bg-cyan-50 p-3 rounded border border-cyan-100">
                         <div className="text-xs text-cyan-600 font-bold mb-2">📊 Call Intelligence & Insights</div>
                         <div className="text-xs text-cyan-900 space-y-1">
                           <div>• Transcribe & analyze <strong>every call</strong></div>
                           <div>• Extract dispositions with reasoning</div>
                           <div>• Identify what strategies work best</div>
                           <div>• Coach human agents with real examples</div>
                         </div>
                       </div>

                       <div className="bg-white border border-cyan-200 p-3 rounded">
                         <div className="flex justify-between items-center mb-2">
                           <span className="text-xs text-slate-600">Monthly Analysis Cost</span>
                           <span className="font-mono text-sm font-bold text-slate-700">{fmtCurrency(analyticsMonthlyCost)}</span>
                         </div>
                         <div className="flex justify-between items-center mb-2">
                           <span className="text-xs text-slate-600">Recovery Improvement</span>
                           <span className="font-mono text-sm font-bold text-emerald-700">+{fmtPct(config.analyticsRecoveryUplift * 100)}</span>
                         </div>
                         <div className="flex justify-between items-center mb-2">
                           <span className="text-xs text-slate-600">Additional Revenue</span>
                           <span className="font-mono text-sm font-bold text-emerald-700">{fmtCurrency(analyticsRevenueGain)}</span>
                         </div>
                         <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                           <span className="text-xs font-bold text-slate-700">Net Profit (Analytics Only)</span>
                           <span className="font-mono text-base font-bold text-cyan-700">{fmtCurrency(analyticsNetProfit)}</span>
                         </div>
                       </div>

                       <div className="bg-gradient-to-r from-cyan-50 to-blue-50 p-2 rounded border border-cyan-200 text-center">
                         <div className="text-[10px] text-cyan-600 uppercase">Analytics ROI</div>
                         <div className="text-2xl font-bold text-cyan-700">{analyticsROI.toFixed(0)}%</div>
                       </div>

                       <div className="text-[10px] text-slate-500 italic">
                         💡 Use analytics alone to improve existing human operations, or combine with AI calling for maximum impact.
                       </div>
                     </div>
                   </Card>
                 )}

              </div>
            </div>
          </div>
        )}

        {/* TAB: CONFIGURATION */}
        {activeTab === 'config' && (
          <div className="max-w-6xl mx-auto space-y-6">
            
            {/* AI Assumptions */}
            <Card className="p-6">
                <SectionHeader title="AI Cost & Performance Stack" icon={Zap} />
                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h4 className="text-xs font-bold text-indigo-900 uppercase mb-3 border-b border-indigo-100 pb-1">Fully Loaded AI Rate</h4>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <label className="text-xs text-slate-600">Platform + Telephony (₹/min)</label>
                                    <input type="number" step="0.1" value={config.aiRatePerMinute} onChange={(e) => updateConfig('aiRatePerMinute', e.target.value)} className="w-24 px-2 py-1 border rounded text-right text-xs" />
                                </div>
                                <div className="flex justify-between items-center">
                                    <label className="text-xs text-slate-600">Carrier / Telco (₹/min)</label>
                                    <input type="number" step="0.01" value={config.aiTelecomRate} onChange={(e) => updateConfig('aiTelecomRate', e.target.value)} className="w-24 px-2 py-1 border rounded text-right text-xs" />
                                </div>
                                <div className="flex justify-between items-center">
                                    <label className="text-xs text-slate-600">Supervision & Compliance (₹/min)</label>
                                    <input type="number" step="0.01" value={config.aiQaCost} onChange={(e) => updateConfig('aiQaCost', e.target.value)} className="w-24 px-2 py-1 border rounded text-right text-xs" />
                                </div>
                                <div className="flex justify-between items-center bg-indigo-50 p-2 rounded">
                                    <label className="text-xs font-bold text-indigo-700">Total Rate (Per Spoken Min)</label>
                                    <span className="font-mono font-bold text-indigo-700">
                                        {fmtCurrency(config.aiRatePerMinute + config.aiTelecomRate + config.aiQaCost)}
                                    </span>
                                </div>
                            </div>
                        </div>
                        
                        <div>
                            <h4 className="text-xs font-bold text-indigo-900 uppercase mb-3 border-b border-indigo-100 pb-1">Performance Guardrails</h4>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <label className="text-xs text-slate-600">Avg Talk Duration (Mins)</label>
                                    <input type="number" step="0.1" value={config.aiAvgTalkDuration} onChange={(e) => updateConfig('aiAvgTalkDuration', e.target.value)} className="w-24 px-2 py-1 border rounded text-right text-xs" />
                                </div>
                                <div className="flex justify-between items-center">
                                    <label className="text-xs text-slate-600 flex items-center gap-1">
                                        Max Recovery Cap (%)
                                        <InfoTooltip text="Maximum realistic recovery AI can achieve. Set conservatively to avoid over-promising. AI can match/beat human at 95%+ in ideal conditions." />
                                    </label>
                                    <input type="number" value={config.aiMaxRecoveryCap} onChange={(e) => updateConfig('aiMaxRecoveryCap', e.target.value)} className="w-24 px-2 py-1 border rounded text-right text-xs font-bold text-amber-600" />
                                </div>
                                <div className="text-[10px] text-slate-500 italic bg-slate-50 p-2 rounded border border-slate-200">
                                  💡 Tip: Even if AI recovery is slightly lower, massive cost savings can still drive profit growth. Use conservative mode to lock human fee tiers.
                                </div>
                                <div className="flex justify-between items-center">
                                    <label className="text-xs text-slate-600">Connect Rate Uplift (%)</label>
                                    <input type="number" value={config.connectUplift} onChange={(e) => updateConfig('connectUplift', e.target.value)} className="w-24 px-2 py-1 border rounded text-right text-xs text-emerald-600 font-bold" />
                                </div>
                                <div className="flex justify-between items-center">
                                    <label className="text-xs text-slate-600">PTP Uplift (%)</label>
                                    <input type="number" value={config.ptpUplift} onChange={(e) => updateConfig('ptpUplift', e.target.value)} className="w-24 px-2 py-1 border rounded text-right text-xs text-emerald-600 font-bold" />
                                </div>
                                <div className="flex justify-between items-center bg-amber-50 p-2 rounded border border-amber-200">
                                    <label className="text-xs text-slate-600 flex items-center gap-1 font-bold">
                                        Retry Attempts (NC)
                                        <InfoTooltip text="Additional attempts on non-contactable numbers. Diminishing returns: Retry 1 (+5%), Retry 2 (+2%), Retry 3 (+1%)." />
                                    </label>
                                    <input type="number" value={config.aiRetryAttempts} onChange={(e) => updateConfig('aiRetryAttempts', e.target.value)} className="w-24 px-2 py-1 border rounded text-right text-xs font-bold text-indigo-600" />
                                </div>
                                <div className="flex justify-between items-center bg-blue-50 p-2 rounded border border-blue-200">
                                    <label className="text-xs text-slate-600 flex items-center gap-1 font-bold">
                                        Augmentation Split (Human %)
                                        <InfoTooltip text="When NOT overloaded, what % of accounts should humans handle? Remaining goes to AI. Example: 70% means humans handle 70%, AI handles 30%." />
                                    </label>
                                    <input type="number" value={config.augmentationHumanPct} onChange={(e) => updateConfig('augmentationHumanPct', e.target.value)} className="w-24 px-2 py-1 border rounded text-right text-xs font-bold text-blue-600" />
                                </div>
                            </div>
                        </div>

                        {/* AI Memory & Analytics Config */}
                        <div className="border-t border-indigo-200 pt-4">
                            <h4 className="text-xs font-bold text-purple-900 uppercase mb-3 border-b border-purple-100 pb-1">🧠 Memory & ML Predictions</h4>
                            <div className="space-y-3">
                                <div className="bg-purple-50 p-3 rounded border border-purple-200 space-y-2">
                                    <div className="text-xs font-bold text-purple-700 mb-2">Memory & Context</div>
                                    <div className="flex justify-between items-center">
                                        <label className="text-xs text-slate-600">Human Context Retention</label>
                                        <input type="number" step="0.05" value={config.humanContextRetention} onChange={(e) => updateConfig('humanContextRetention', e.target.value)} className="w-20 px-2 py-1 border rounded text-right text-xs" />
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <label className="text-xs text-slate-600">AI Context Retention</label>
                                        <input type="number" step="0.05" value={config.aiContextRetention} onChange={(e) => updateConfig('aiContextRetention', e.target.value)} className="w-20 px-2 py-1 border rounded text-right text-xs font-bold text-purple-600" />
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <label className="text-xs text-slate-600">Human PTP Follow-up</label>
                                        <input type="number" step="0.05" value={config.humanPtpFollowupRate} onChange={(e) => updateConfig('humanPtpFollowupRate', e.target.value)} className="w-20 px-2 py-1 border rounded text-right text-xs" />
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <label className="text-xs text-slate-600">AI PTP Follow-up</label>
                                        <input type="number" step="0.05" value={config.aiPtpFollowupRate} onChange={(e) => updateConfig('aiPtpFollowupRate', e.target.value)} className="w-20 px-2 py-1 border rounded text-right text-xs font-bold text-purple-600" />
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <label className="text-xs text-slate-600">Strategy Matching (AI)</label>
                                        <input type="number" step="0.05" value={config.aiStrategyAccuracy} onChange={(e) => updateConfig('aiStrategyAccuracy', e.target.value)} className="w-20 px-2 py-1 border rounded text-right text-xs font-bold text-purple-600" />
                                    </div>
                                </div>

                                <div className="bg-violet-50 p-3 rounded border border-violet-200 space-y-2">
                                    <div className="flex items-center justify-between mb-2">
                                      <div className="text-xs font-bold text-violet-700">🤖 ML Predictions</div>
                                      <label className="flex items-center gap-1 cursor-pointer">
                                        <input 
                                          type="checkbox" 
                                          checked={config.aiPredictionsEnabled}
                                          onChange={(e) => updateConfig('aiPredictionsEnabled', e.target.checked)}
                                          className="w-3 h-3 accent-violet-600"
                                        />
                                        <span className="text-[10px] text-violet-600">Enable</span>
                                      </label>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <label className="text-xs text-slate-600 flex items-center gap-1">
                                          Payment Prediction Accuracy
                                          <InfoTooltip text="ML model accuracy in predicting who will pay. Higher accuracy = better prioritization = more conversions." />
                                        </label>
                                        <input 
                                          type="number" 
                                          step="0.01" 
                                          value={config.aiPaymentPredictionAccuracy} 
                                          onChange={(e) => updateConfig('aiPaymentPredictionAccuracy', e.target.value)} 
                                          className="w-20 px-2 py-1 border rounded text-right text-xs font-bold text-violet-600"
                                          disabled={!config.aiPredictionsEnabled}
                                        />
                                    </div>
                                    <div className="text-[10px] text-violet-600 bg-white/60 p-2 rounded border border-violet-300">
                                      Predicts: Payment probability → Customer path → Optimal timing → Best approach
                                    </div>
                                </div>

                                <div className="bg-amber-50 p-3 rounded border border-amber-200 space-y-2">
                                    <div className="flex items-center justify-between mb-2">
                                      <div className="text-xs font-bold text-amber-700">🎯 Intelligent Triage</div>
                                      <label className="flex items-center gap-1 cursor-pointer">
                                        <input 
                                          type="checkbox" 
                                          checked={config.aiTriageEnabled}
                                          onChange={(e) => updateConfig('aiTriageEnabled', e.target.checked)}
                                          className="w-3 h-3 accent-amber-600"
                                        />
                                        <span className="text-[10px] text-amber-600">Enable</span>
                                      </label>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <label className="text-xs text-slate-600">Human Triage Accuracy</label>
                                        <input 
                                          type="number" 
                                          step="0.05" 
                                          value={config.humanTriageAccuracy} 
                                          onChange={(e) => updateConfig('humanTriageAccuracy', e.target.value)} 
                                          className="w-20 px-2 py-1 border rounded text-right text-xs"
                                        />
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <label className="text-xs text-slate-600">AI Triage Accuracy</label>
                                        <input 
                                          type="number" 
                                          step="0.05" 
                                          value={config.aiTriageAccuracy} 
                                          onChange={(e) => updateConfig('aiTriageAccuracy', e.target.value)} 
                                          className="w-20 px-2 py-1 border rounded text-right text-xs font-bold text-amber-600"
                                          disabled={!config.aiTriageEnabled}
                                        />
                                    </div>
                                    <div className="text-[10px] text-amber-600 bg-white/60 p-2 rounded border border-amber-300">
                                      Routes easy cases to AI, complex cases to humans with full context
                                    </div>
                                </div>

                                <div className="bg-rose-50 p-3 rounded border border-rose-200 space-y-2">
                                    <div className="flex items-center justify-between mb-2">
                                      <div className="text-xs font-bold text-rose-700">🎭 Escalation & Persona</div>
                                      <label className="flex items-center gap-1 cursor-pointer">
                                        <input 
                                          type="checkbox" 
                                          checked={config.aiEscalationEnabled && config.aiPersonaMatchingEnabled}
                                          onChange={(e) => {
                                            updateConfig('aiEscalationEnabled', e.target.checked);
                                            updateConfig('aiPersonaMatchingEnabled', e.target.checked);
                                          }}
                                          className="w-3 h-3 accent-rose-600"
                                        />
                                        <span className="text-[10px] text-rose-600">Enable</span>
                                      </label>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <label className="text-xs text-slate-600 flex items-center gap-1">
                                          Escalation Effectiveness Gain
                                          <InfoTooltip text="Additional conversion from psychology-driven escalation & persona matching. Typical range: 8-15%." />
                                        </label>
                                        <input 
                                          type="number" 
                                          step="0.01" 
                                          value={config.escalationEffectivenessGain} 
                                          onChange={(e) => updateConfig('escalationEffectivenessGain', e.target.value)} 
                                          className="w-20 px-2 py-1 border rounded text-right text-xs font-bold text-rose-600"
                                          disabled={!config.aiEscalationEnabled}
                                        />
                                    </div>
                                    <div className="text-[10px] text-rose-600 bg-white/60 p-2 rounded border border-rose-300">
                                      Dynamic voice/tone matching + strategic escalation paths (e.g., "transferring to manager")
                                    </div>
                                </div>

                                <div className="bg-cyan-50 p-3 rounded border border-cyan-200 space-y-2">
                                    <div className="text-xs font-bold text-cyan-700 mb-2">📊 Analytics Configuration</div>
                                    <div className="flex justify-between items-center">
                                        <label className="text-xs text-slate-600">Calls to Analyze/Month</label>
                                        <input type="number" value={config.analyticsCallsPerMonth} onChange={(e) => updateConfig('analyticsCallsPerMonth', e.target.value)} className="w-24 px-2 py-1 border rounded text-right text-xs" />
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <label className="text-xs text-slate-600">Cost per Call (₹)</label>
                                        <input type="number" step="0.1" value={config.analyticsCostPerCall} onChange={(e) => updateConfig('analyticsCostPerCall', e.target.value)} className="w-24 px-2 py-1 border rounded text-right text-xs" />
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <label className="text-xs text-slate-600">Recovery Uplift (%)</label>
                                        <input type="number" step="0.01" value={config.analyticsRecoveryUplift} onChange={(e) => updateConfig('analyticsRecoveryUplift', e.target.value)} className="w-24 px-2 py-1 border rounded text-right text-xs font-bold text-cyan-600" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>

            {/* Portfolio Bucket Config - UPDATED */}
            <Card className="p-6">
              <SectionHeader title="Portfolio Segmentation & Collectible EMI" icon={PieChart} />
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 uppercase bg-slate-50">
                    <tr className="bg-slate-100 border-b border-slate-200">
                      <th colSpan="5" className="px-4 py-2 text-center border-r border-slate-200 font-bold text-slate-600">File Details</th>
                      <th colSpan="2" className="px-4 py-2 text-center border-r border-slate-200 font-bold text-indigo-600">Tier 1</th>
                      <th colSpan="2" className="px-4 py-2 text-center border-r border-slate-200 font-bold text-blue-600">Tier 2</th>
                      <th colSpan="2" className="px-4 py-2 text-center font-bold text-emerald-600">Tier 3</th>
                    </tr>
                    <tr>
                      <th className="px-4 py-3">Bucket</th>
                      <th className="px-4 py-3">
                        <div className="flex items-center gap-1">
                           Accounts
                           <InfoTooltip text="Total number of customer accounts." />
                        </div>
                      </th>
                      <th className="px-4 py-3">
                        <div className="flex items-center gap-1">
                           Avg EMI (₹)
                           <InfoTooltip text="Average pending EMI per account. This is what gets collected, not total POS." formula="Collectible per account" />
                        </div>
                      </th>
                      <th className="px-4 py-3">
                        <div className="flex items-center gap-1">
                           Avg POS (₹)
                           <InfoTooltip text="Average Total Outstanding (for reference only)." />
                        </div>
                      </th>
                      <th className="px-4 py-3 border-r border-slate-200">
                        <div className="flex items-center gap-1">
                           ROR %
                           <InfoTooltip text="Rate of Recovery. % of collectible EMI actually collected." formula="Collected EMI / Total EMI" />
                        </div>
                      </th>
                      <th className="px-2 py-3 text-indigo-700 bg-indigo-50/30 font-mono text-[10px]">Up To %</th>
                      <th className="px-2 py-3 text-indigo-700 bg-indigo-50/30 border-r border-slate-200 font-mono text-[10px]">Fee %</th>
                      <th className="px-2 py-3 text-blue-700 bg-blue-50/30 font-mono text-[10px]">Up To %</th>
                      <th className="px-2 py-3 text-blue-700 bg-blue-50/30 border-r border-slate-200 font-mono text-[10px]">Fee %</th>
                      <th className="px-2 py-3 text-emerald-700 bg-emerald-50/30 font-mono text-[10px]">Up To %</th>
                      <th className="px-2 py-3 text-emerald-700 bg-emerald-50/30 font-mono text-[10px]">Fee %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {config.buckets.map((b) => (
                      <tr key={b.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                        <td className="px-4 py-3 font-medium text-slate-700">{b.name}</td>
                        <td className="px-2 py-2"><input type="number" className="w-20 px-2 py-1 rounded border border-slate-200 text-right text-xs" value={b.accountCount} onChange={(e) => updateBucket(b.id, 'accountCount', e.target.value)} /></td>
                        <td className="px-2 py-2"><input type="number" className="w-20 px-2 py-1 rounded border border-emerald-200 text-right text-xs font-bold text-emerald-700" value={b.avgEmi} onChange={(e) => updateBucket(b.id, 'avgEmi', e.target.value)} /></td>
                        <td className="px-2 py-2"><input type="number" className="w-20 px-2 py-1 rounded border border-slate-200 text-right text-xs text-slate-400" value={b.avgDebt} onChange={(e) => updateBucket(b.id, 'avgDebt', e.target.value)} /></td>
                        <td className="px-2 py-2 border-r border-slate-200"><input type="number" className="w-12 px-1 py-1 rounded border border-slate-300 font-bold text-right text-xs" value={b.recoveryRate} onChange={(e) => updateBucket(b.id, 'recoveryRate', e.target.value)} /></td>
                        <td className="px-1 py-2 bg-indigo-50/10"><input type="number" className="w-12 px-1 py-1 rounded border border-indigo-100 text-center text-xs" value={b.tiers[0]?.ceiling} onChange={(e) => updateBucketTier(b.id, 0, 'ceiling', e.target.value)} /></td>
                        <td className="px-1 py-2 bg-indigo-50/10 border-r border-slate-200"><input type="number" className="w-12 px-1 py-1 rounded border border-indigo-100 text-center text-xs font-bold text-indigo-600" value={b.tiers[0]?.fee} onChange={(e) => updateBucketTier(b.id, 0, 'fee', e.target.value)} /></td>
                        <td className="px-1 py-2 bg-blue-50/10"><input type="number" className="w-12 px-1 py-1 rounded border border-blue-100 text-center text-xs" value={b.tiers[1]?.ceiling} onChange={(e) => updateBucketTier(b.id, 1, 'ceiling', e.target.value)} /></td>
                        <td className="px-1 py-2 bg-blue-50/10 border-r border-slate-200"><input type="number" className="w-12 px-1 py-1 rounded border border-blue-100 text-center text-xs font-bold text-blue-600" value={b.tiers[1]?.fee} onChange={(e) => updateBucketTier(b.id, 1, 'fee', e.target.value)} /></td>
                        <td className="px-1 py-2 bg-emerald-50/10"><input type="number" className="w-12 px-1 py-1 rounded border border-emerald-100 text-center text-xs" value={b.tiers[2]?.ceiling} onChange={(e) => updateBucketTier(b.id, 2, 'ceiling', e.target.value)} /></td>
                        <td className="px-1 py-2 bg-emerald-50/10"><input type="number" className="w-12 px-1 py-1 rounded border border-emerald-100 text-center text-xs font-bold text-emerald-600" value={b.tiers[2]?.fee} onChange={(e) => updateBucketTier(b.id, 2, 'fee', e.target.value)} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Human Costs - UPDATED */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6">
                <SectionHeader title="Your Cost Structure" icon={Users} />
                <div className="space-y-4">
                  <div className="flex justify-between items-center mb-4 bg-slate-50 p-2 rounded border border-slate-200">
                    <span className="text-sm font-bold text-slate-700">Total Agents (Headcount)</span>
                    <input type="number" value={config.agentCount} onChange={(e) => updateConfig('agentCount', e.target.value)} className="w-20 px-2 py-1 border rounded focus:ring-2 focus:ring-indigo-200 text-right font-bold text-slate-800" />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-end border-b border-slate-100 pb-1 mb-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Cost Item</label>
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Per Agent (₹)</label>
                    </div>
                    
                    <div className="flex justify-between items-center text-xs">
                       <label className="text-slate-600">Base Salary</label>
                       <input type="number" value={config.hSalary} onChange={(e) => updateConfig('hSalary', e.target.value)} className="w-24 border rounded text-right p-1"/>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                       <label className="text-slate-600">Incentives (Avg)</label>
                       <input type="number" value={config.hIncentive} onChange={(e) => updateConfig('hIncentive', e.target.value)} className="w-24 border rounded text-right p-1"/>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                       <label className="text-slate-600">PF + ESI</label>
                       <input type="number" value={config.hPfEsi} onChange={(e) => updateConfig('hPfEsi', e.target.value)} className="w-24 border rounded text-right p-1"/>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                       <label className="text-slate-600">Infra (Laptop Amortized)</label>
                       <input type="number" value={config.hInfra} onChange={(e) => updateConfig('hInfra', e.target.value)} className="w-24 border rounded text-right p-1"/>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                       <label className="text-slate-600">Seat Rental</label>
                       <input type="number" value={config.hRental} onChange={(e) => updateConfig('hRental', e.target.value)} className="w-24 border rounded text-right p-1"/>
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-slate-100 mt-2 bg-slate-50/50 p-1 rounded">
                       <label className="text-xs text-slate-700 flex items-center gap-1 font-bold">
                         Cloud Telephony (Variable ONLY)
                         <InfoTooltip text="Per minute cost for outbound calls." formula="Spoken Mins × Rate" />
                       </label>
                       <div className="flex items-center gap-1">
                         <span className="text-[10px] text-slate-400">₹/min</span>
                         <input type="number" step="0.01" value={config.hTelecomRate} onChange={(e) => updateConfig('hTelecomRate', e.target.value)} className="w-16 px-1 py-1 border rounded text-right text-xs font-bold text-slate-700" />
                       </div>
                    </div>
                  </div>
                  
                  <div className="bg-slate-100 p-3 rounded-lg flex justify-between items-center text-sm font-semibold text-slate-800 border-t border-slate-200 mt-4">
                     <span>Fixed Cost (Per Agent):</span>
                     <span>{fmtCurrency(humanFixedCostPerAgent)}</span>
                  </div>
                </div>
              </Card>
              
              <Card className="p-6">
                  <SectionHeader title="Human Productivity" icon={Clock} />
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-xs">Productive Hours/Mo</label><input type="number" value={config.hProductiveHours} onChange={(e) => updateConfig('hProductiveHours', e.target.value)} className="w-full border rounded p-1"/></div>
                        <div><label className="text-xs">Connects/Hour</label><input type="number" value={config.hConnectsPerHour} onChange={(e) => updateConfig('hConnectsPerHour', e.target.value)} className="w-full border rounded p-1"/></div>
                    </div>
                    <div className="bg-emerald-50 p-3 rounded border border-emerald-200 mt-4">
                        <div className="text-xs text-emerald-600 font-bold mb-1">Total Monthly Capacity</div>
                        <div className="text-2xl font-bold text-emerald-700">
                            {fmtNum(totalMonthlyCapacity)} <span className="text-sm font-normal">connects</span>
                        </div>
                    </div>
                  </div>
              </Card>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}
