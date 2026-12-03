// @ts-nocheck
import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal, 
  Code2, 
  Cpu, 
  Radio, 
  Globe, 
  Zap, 
  Play, 
  Sparkles, 
  ShieldAlert, 
  Volume2, 
  VolumeX,
  Activity, 
  ChevronRight, 
  Layers, 
  Command, 
  CheckCircle2,
  RefreshCw,
  Wifi,
  Sliders,
  ArrowUpRight,
  Lock,
  Unlock,
  Database
} from 'lucide-react';

// --- PRE-DEFINED CODE & TERMINAL SCRIPTS ---
const TAB_CONTENT = {
  'terminal.sh': {
    title: 'terminal.sh — bash — 80x24',
    lang: 'bash',
    badge: 'ROOT ACCESS',
    badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  },
  'latency_sniper.ts': {
    title: 'latency_sniper.ts — Arbitrage Engine',
    lang: 'typescript',
    badge: 'LIVE ENGINE',
    badgeColor: 'text-neon-cyan bg-neon-cyan/10 border-neon-cyan/30',
    code: [
      `// JESPER JACOBI // B2B RATE ARBITRAGE SNIPER v4.2`,
      `import { SupabaseClient } from '@supabase/supabase-js';`,
      `import { GDSNode, BedbankSocket } from '@jacobi/travel-core';`,
      ``,
      `interface ArbitrageTarget {`,
      `  propertyId: string;`,
      `  corridor: 'AAL-CNF' | 'CPH-GRU' | 'GIG-LIS';`,
      `  otaPublicRate: number;`,
      `  wholesaleNet: number;`,
      `}`,
      ``,
      `export async function executeLatencySniper(target: ArbitrageTarget) {`,
      `  const socket = await BedbankSocket.connect({ region: 'sa-east-1', tls: true });`,
      `  const delta = ((target.otaPublicRate - target.wholesaleNet) / target.otaPublicRate) * 100;`,
      ``,
      `  if (delta >= 24.5) {`,
      `    console.log(\`[SNIPER HIT] +\${delta.toFixed(1)}% margin locked on \${target.propertyId}\`);`,
      `    return await socket.lockInventory({`,
      `      id: target.propertyId,`,
      `      strategy: 'REAL_OVER_IMAGE_DIRECT',`,
      `      bypassMarkup: true`,
      `    });`,
      `  }`,
      `  return { status: 'SCANNING_NEXT_NODE' };`,
      `}`
    ]
  },
  'audio_engine.py': {
    title: 'audio_engine.py — DSP & 73P Chain',
    lang: 'python',
    badge: '48kHz / 24-BIT',
    badgeColor: 'text-neon-pink bg-neon-pink/10 border-neon-pink/30',
    code: [
      `# JESPER JACOBI // HEAVY ROCK & STONER DSP SIGNAL CHAIN`,
      `import numpy as np`,
      `from jacobi_dsp import Heritage73P, TubeSaturation, CabImpulse`,
      ``,
      `class AnalogMasterBus:`,
      `    def __init__(self, sample_rate=48000, bit_depth=24):`,
      `        self.sr = sample_rate`,
      `        self.preamp = Heritage73P(gain_db=65.0, impedance_ohms=300)`,
      `        self.fuzz = TubeSaturation(bias='GERMANIUM_HEAVY', sag=0.88)`,
      `        self.philosophy = "#RealOverImage"`,
      ``,
      `    def render_stoner_riff(self, raw_stem: np.ndarray) -> np.ndarray:`,
      `        """Injects pure Class-A transformer harmonic weight."""`,
      `        driven = self.preamp.drive_inputstage(raw_stem)`,
      `        crushed = self.fuzz.apply_asymmetric_clipping(driven)`,
      `        return CabImpulse.convolve(crushed, mic_pos='OFF_AXIS_RIBBON')`,
      ``,
      `# Status: Master Bus Armed // Zero Artificial Quantization`
    ]
  }
};

const INITIAL_BOOT_SEQUENCE = [
  { type: 'sys', text: 'KERNEL_INIT // JESPER_JACOBI_OS v2026.11 (x86_64-darwin-linux)' },
  { type: 'info', text: 'Mounting encrypted volumes: /core/fullstack, /dsp/stoner_rig, /net/b2b_arbitrage...' },
  { type: 'success', text: '[OK] Node link established: Aalborg (DK) <---> Belo Horizonte (BR) [14.2ms]' },
  { type: 'code', text: 'const philosophy = { motto: "#RealOverImage", fakeGuruFilter: "ENABLED" };' },
  { type: 'warn', text: '[ARBITRAGE DAEMON] Scanning 14,820 wholesale hotel endpoints...' },
  { type: 'hit', text: '>>> LOCKED: Fasano / Emiliano Corridor | Wholesale Delta: +28.4% below public OTA' },
  { type: 'audio', text: '>>> DSP_CHAIN: 73P Class-A Preamp warmed up (+62dB gain, 48kHz/24-bit raw headroom)' },
  { type: 'ready', text: 'System interactive. Klik på en kommando herunder eller skriv "help" i terminalen.' }
];

const COMMAND_RESPONSES = {
  './run_sniper.sh': [
    { type: 'cmd', text: 'jesper@jacobi-core:~$ ./run_sniper.sh --corridor=AAL-BHZ --deep-scan' },
    { type: 'sys', text: 'Initializing B2B Bedbank & GDS Socket Injection...' },
    { type: 'info', text: 'Bypassing retail OTA cache layers (Booking/Expedia)...' },
    { type: 'code', text: 'GET wss://gds-stream.jacobi.internal/v4/rates?currency=DKK&tier=WHOLESALE_NET' },
    { type: 'hit', text: '[MATCH 01] 5★ Boutique Ipanema — Retail: 4.200 DKK | Sniper Net: 2.890 DKK (-31.2%)' },
    { type: 'hit', text: '[MATCH 02] Business Class CPH->GRU->CNF — Fare Bucket "I" unlocked via hidden routing.' },
    { type: 'success', text: 'Sniper execution complete. Arbitrage margin updated to +31.2%.' }
  ],
  './play_riff.sh': [
    { type: 'cmd', text: 'jesper@jacobi-core:~$ ./play_riff.sh --tuning=C_STANDARD --preamp=73P' },
    { type: 'audio', text: '🎸 Engaging Class-A Discrete Preamp + Dual Rectifier Wall of Sound...' },
    { type: 'code', text: 'LOAD_PATCH: { tuning: "C-F-Bb-Eb-G-C", fuzz: "max", room_mic: "crushed_fet" }' },
    { type: 'hit', text: '🔊 [SIGNAL PEAK] -0.3 dBFS True Peak // Raw desert/stoner groove locked at 86 BPM.' },
    { type: 'success', text: 'Zero fake plugins. Pure analog warmth & heavy riffs. #RealOverImage' }
  ],
  'whoami': [
    { type: 'cmd', text: 'jesper@jacobi-core:~$ whoami --verbose' },
    { type: 'info', text: 'USER: Jesper Jacobi (@jesperjacobi)' },
    { type: 'sys', text: 'ROLES: Full-Stack Architect | Heavy Rock Producer | Travel Hacker' },
    { type: 'code', text: 'STACK: ["React", "TypeScript", "Supabase", "Node.js", "Python", "Tailwind", "Logic Pro"]' },
    { type: 'hit', text: 'MANIFESTO: Substans over facade. Ægte kode, tunge riffs og rå data (#RealOverImage).' }
  ],
  'status --real': [
    { type: 'cmd', text: 'jesper@jacobi-core:~$ status --real' },
    { type: 'sys', text: '--- LIVE TELEMETRY & VERIFICATION ---' },
    { type: 'info', text: '• Cloud Clusters: 99.98% Uptime (Edge Functions Active)' },
    { type: 'audio', text: '• Studio Monitor: Armed // 24-bit / 48kHz Low-Latency Mode' },
    { type: 'hit', text: '• Hype / Bullshit Level: 0.00% [VERIFIED BY #RealOverImage PROTOCOL]' }
  ],
  'help': [
    { type: 'cmd', text: 'jesper@jacobi-core:~$ help' },
    { type: 'info', text: 'Tilgængelige kommandoer i Jesper Jacobi Live Terminal:' },
    { type: 'code', text: '  ./run_sniper.sh   -> Kør live Travel Arbitrage & GDS rate-scanner' },
    { type: 'code', text: '  ./play_riff.sh    -> Aktivér Stoner Rock DSP kæde & 73P lyd-visualisering' },
    { type: 'code', text: '  whoami            -> Vis arkitekt-profil, tech stack & manifest' },
    { type: 'code', text: '  status --real     -> Kør #RealOverImage system-diagnostik' },
    { type: 'code', text: '  clear             -> Ryd terminalskærmen' }
  ]
};

export function HackConsole() {
  const [activeTab, setActiveTab] = useState('terminal.sh');
  const [logs, setLogs] = useState([]);
  const [inputCmd, setInputCmd] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [sniperActive, setSniperActive] = useState(false);
  const [riffActive, setRiffActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [language, setLanguage] = useState('DA'); // DA or EN toggle for visitor convenience

  // Dynamic Telemetry Metrics
  const [metrics, setMetrics] = useState({
    latency: 14,
    margin: 28.4,
    packets: 1420,
    dbLevel: -4.2
  });

  // Matrix / Packet Canvas Ref
  const terminalEndRef = useRef(null);
  const inputRef = useRef(null);
  const audioCtxRef = useRef(null);

  // --- SYNTHESIZED AUDIO FEEDBACK (Web Audio API - No external files needed) ---
  const triggerSound = (type) => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (type === 'key') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(680 + Math.random() * 180, ctx.currentTime);
        gain.gain.setValueAtTime(0.015, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.03);
      } else if (type === 'riff') {
        // Low distorted stoner power-chord synth drone
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(65.41, ctx.currentTime); // Low C2 tuning!
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.9);
      } else if (type === 'sniper') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.14);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      }
    } catch (e) {
      // Ignore audio errors if blocked by browser autoplay policy
    }
  };

  // --- INITIAL LIVE TYPING BOOT SEQUENCE ---
  useEffect(() => {
    let timeouts = [];
    setLogs([]);
    setIsTyping(true);

    INITIAL_BOOT_SEQUENCE.forEach((item, index) => {
      const t = setTimeout(() => {
        setLogs((prev) => [...prev, item]);
        triggerSound('key');
        if (index === INITIAL_BOOT_SEQUENCE.length - 1) {
          setIsTyping(false);
        }
      }, 380 * (index + 1));
      timeouts.push(t);
    });

    return () => timeouts.forEach(clearTimeout);
  }, []);

  // Auto-scroll terminal inside its container
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollTop = terminalEndRef.current.scrollHeight;
    }
  }, [logs, activeTab]);

  // --- LIVE TELEMETRY JITTER ---
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics((prev) => ({
        latency: Math.max(11, Math.min(19, prev.latency + (Math.random() > 0.5 ? 1 : -1))),
        margin: sniperActive ? 31.2 : +(28.1 + Math.random() * 0.8).toFixed(1),
        packets: prev.packets + Math.floor(Math.random() * 17),
        dbLevel: riffActive ? -0.3 : +(-6.5 + Math.random() * 3.2).toFixed(1)
      }));
    }, 1800);
    return () => clearInterval(interval);
  }, [sniperActive, riffActive]);

  // --- EXECUTE TERMINAL COMMAND ---
  const executeCommand = (rawCmd) => {
    const cmd = rawCmd.trim();
    if (!cmd) return;

    setActiveTab('terminal.sh');

    if (cmd.toLowerCase() === 'clear') {
      setLogs([{ type: 'sys', text: 'Terminal buffer cleared. Ready for input.' }]);
      setInputCmd('');
      return;
    }

    if (cmd.includes('sniper')) {
      setSniperActive(true);
      triggerSound('sniper');
      setTimeout(() => setSniperActive(false), 5000);
    }

    if (cmd.includes('riff')) {
      setRiffActive(true);
      triggerSound('riff');
      setTimeout(() => setRiffActive(false), 5000);
    }

    const sequence = COMMAND_RESPONSES[cmd] || [
      { type: 'cmd', text: `jesper@jacobi-core:~$ ${cmd}` },
      { type: 'info', text: `Executing custom payload: "${cmd}"...` },
      { type: 'success', text: `[OK] Processed via #RealOverImage edge runtime. Skriv 'help' for presets.` }
    ];

    setIsTyping(true);
    setInputCmd('');

    sequence.forEach((line, idx) => {
      setTimeout(() => {
        setLogs((prev) => [...prev, line]);
        triggerSound('key');
        if (idx === sequence.length - 1) {
          setIsTyping(false);
        }
      }, idx * 240);
    });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    executeCommand(inputCmd);
  };

  // Syntax highlight helper for code tabs
  const renderCodeLine = (line, idx) => {
    const isComment = line.trim().startsWith('//') || line.trim().startsWith('#');
    return (
      <div key={idx} className="flex font-mono text-xs sm:text-[13px] leading-6 hover:bg-white/[0.03] px-2 rounded transition-colors">
        <span className="w-8 shrink-0 select-none text-slate-600 text-right pr-3">{idx + 1}</span>
        <span className={
          isComment 
            ? 'text-slate-500 italic' 
            : line.includes('import') || line.includes('export') || line.includes('from') || line.includes('class') || line.includes('def') || line.includes('interface')
            ? 'text-neon-pink font-medium'
            : line.includes('RealOverImage') || line.includes('SNIPER HIT')
            ? 'text-neon-amber font-semibold'
            : line.includes('return') || line.includes('await') || line.includes('async')
            ? 'text-neon-cyan'
            : 'text-slate-200'
        }>
          {line || ' '}
        </span>
      </div>
    );
  };

  return (
    <div className="bg-night text-slate-100 font-sans selection:bg-neon-cyan/30 selection:text-neon-cyan relative overflow-x-hidden flex flex-col justify-between">
      
      {/* --- AMBIENT BACKGROUND GLOWS & GRID --- */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        {/* Top-left electric blue glow */}
        <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-neon-cyan/15 blur-[130px]" />
        {/* Right-side neon cyan / purple glow */}
        <div className={`absolute top-1/4 -right-32 w-[480px] h-[480px] rounded-full transition-all duration-1000 blur-[140px] ${
          riffActive ? 'bg-neon-pink/30 scale-110' : sniperActive ? 'bg-neon-cyan/30 scale-110' : 'bg-indigo-600/15'
        }`} />
        {/* Subtle cyber grid overlay */}
        <div 
          className="absolute inset-0 opacity-[0.04]" 
          style={{
            backgroundImage: `linear-gradient(to right, #38bdf8 1px, transparent 1px), linear-gradient(to bottom, #38bdf8 1px, transparent 1px)`,
            backgroundSize: '48px 48px'
          }}
        />
      </div>

      {/* --- TOP NAVIGATION BAR (Glassmorphic iOS Style) --- */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-3">
        <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-night/75 backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
          
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-neon-cyan/20 via-neon-cyan/10 to-neon-pink/20 border border-neon-cyan/30 shadow-inner">
              <Terminal className="w-5 h-5 text-neon-cyan" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-tight text-white text-base sm:text-lg">JESPER JACOBI</span>
                <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/30">
                  v2026.4
                </span>
              </div>
              <p className="text-[11px] font-mono text-slate-400">jesperjacobi.com // #RealOverImage</p>
            </div>
          </div>

          {/* Center Pillar Pills (Desktop) */}
          <nav className="hidden md:flex items-center gap-1 bg-[#0a0d14]/60 p-1 rounded-xl border border-white/5">
            <button 
              onClick={() => { setActiveTab('terminal.sh'); executeCommand('whoami'); }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition flex items-center gap-1.5"
            >
              <Code2 className="w-3.5 h-3.5 text-neon-cyan" />
              Full-Stack
            </button>
            <button 
              onClick={() => { setActiveTab('audio_engine.py'); executeCommand('./play_riff.sh'); }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition flex items-center gap-1.5"
            >
              <Radio className="w-3.5 h-3.5 text-neon-pink" />
              Heavy Audio
            </button>
            <button 
              onClick={() => { setActiveTab('latency_sniper.ts'); executeCommand('./run_sniper.sh'); }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-neon-cyan" />
              Rate Arbitrage
            </button>
          </nav>

          {/* Controls: Audio Synth & Lang Toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              title="Slå synth-lyd til/fra ved hacking"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono border transition-all ${
                soundEnabled 
                  ? 'bg-neon-pink/20 text-neon-pink border-neon-pink/40 shadow-[0_0_15px_rgba(168,85,247,0.25)]' 
                  : 'bg-white/5 text-slate-400 border-white/10 hover:text-slate-200'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-neon-pink animate-pulse" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{soundEnabled ? 'SFX ON' : 'SFX OFF'}</span>
            </button>

            <button
              onClick={() => setLanguage(language === 'DA' ? 'EN' : 'DA')}
              className="px-2.5 py-1.5 rounded-xl text-xs font-mono bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition"
            >
              {language}
            </button>
          </div>
        </div>
      </header>

      {/* --- MAIN SPLIT-SCREEN HERO SECTION --- */}
      <main className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-12 flex-1 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center w-full">
          
          {/* ================= LEFT COLUMN: BRAND PITCH & INTERACTIVE TRIGGERS ================= */}
          <div className="lg:col-span-6 order-2 lg:order-1 space-y-6">
            
            {/* Live Corridor Status Badge */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-night/90 border border-neon-cyan/30 shadow-[0_0_25px_rgba(6,182,212,0.15)]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-cyan opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-neon-cyan"></span>
              </span>
              <span className="text-[11px] sm:text-xs font-mono tracking-wider uppercase text-neon-cyan">
                SYSTEM ONLINE // BELO HORIZONTE ⇄ AALBORG
              </span>
            </div>

            {/* High-Impact Headline */}
            <div className="space-y-2">
              <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
                <span className="block">Full-Stack Architect.</span>
                <span className="block bg-gradient-to-r from-neon-cyan via-neon-cyan to-neon-pink bg-clip-text text-transparent">
                  Music Producer.
                </span>
                <span className="block text-slate-100">Travel Hacker.</span>
              </h1>
            </div>

            {/* Subtitle / Philosophy */}
            <p className="text-slate-300/90 text-base sm:text-lg leading-relaxed max-w-xl font-normal">
              {language === 'DA' ? (
                <>
                  Ingen tomme buzzwords eller polerede facader. Jeg bygger højtydende{' '}
                  <span className="text-white font-medium">cloud-arkitektur</span>, producerer kompromisløs{' '}
                  <span className="text-neon-pink font-medium">tung stoner-rock</span> på analogt gear og udnytter{' '}
                  <span className="text-neon-cyan font-medium">realtids API-arbitrage</span> i rejsebranchen.
                </>
              ) : (
                <>
                  Zero fluff or polished facades. Building low-latency{' '}
                  <span className="text-white font-medium">full-stack systems</span>, producing uncompromising{' '}
                  <span className="text-neon-pink font-medium">heavy stoner rock</span> through Class-A analog chains, and engineering{' '}
                  <span className="text-neon-cyan font-medium">travel rate arbitrage</span>.
                </>
              )}
            </p>

            {/* Hashtag Brand Signatures */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-neon-amber/10 border border-neon-amber/30 text-neon-amber font-mono text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                #RealOverImage
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-neon-cyan/10 border border-neon-cyan/25 text-neon-cyan font-mono text-xs">
                #JesperJacobi
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-neon-pink/10 border border-neon-pink/25 text-neon-pink font-mono text-xs">
                #73PClassA
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-neon-cyan/10 border border-neon-cyan/25 text-neon-cyan font-mono text-xs">
                #RateArbitrage
              </span>
            </div>

            {/* Interactive CTA Buttons (Trigger live terminal effects) */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                onClick={() => executeCommand('./run_sniper.sh')}
                className="group relative inline-flex items-center gap-2.5 px-5 py-3.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-neon-cyan to-neon-cyan hover:from-neon-cyan hover:to-neon-cyan shadow-[0_0_30px_rgba(59,130,246,0.4)] hover:shadow-[0_0_40px_rgba(6,182,212,0.6)] transition-all duration-200 active:scale-[0.98]"
              >
                <Zap className="w-4 h-4 fill-current" />
                <span>Execute Command</span>
                <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </button>

              <button
                onClick={() => {
                  setActiveTab('latency_sniper.ts');
                  executeCommand('whoami');
                }}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-medium text-sm text-slate-200 bg-night/90 hover:bg-[#192132] border border-white/15 hover:border-neon-cyan/40 backdrop-blur-xl transition-all active:scale-[0.98]"
              >
                <Layers className="w-4 h-4 text-neon-cyan" />
                <span>Explore Projects</span>
              </button>

              <button
                onClick={() => executeCommand('./play_riff.sh')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-medium text-sm text-neon-pink bg-neon-pink/10 hover:bg-neon-pink/20 border border-neon-pink/30 transition-all active:scale-[0.98]"
              >
                <Play className="w-4 h-4 text-neon-pink fill-purple-400" />
                <span>Listen to Tracks</span>
              </button>
            </div>

            {/* 3 Core Domain Mini-Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3">
              {/* Card 1: Full-Stack */}
              <div 
                onClick={() => { setActiveTab('terminal.sh'); executeCommand('whoami'); }}
                className="cursor-pointer group p-3.5 rounded-2xl bg-night/70 hover:bg-[#151c2c] border border-white/10 hover:border-neon-cyan/40 backdrop-blur-md transition-all"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Cpu className="w-4 h-4 text-neon-cyan" />
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-neon-cyan transition" />
                </div>
                <div className="text-xs font-bold text-white">Full-Stack Core</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">React • Supabase • Edge</div>
              </div>

              {/* Card 2: Heavy Rock Production */}
              <div 
                onClick={() => { setActiveTab('audio_engine.py'); executeCommand('./play_riff.sh'); }}
                className="cursor-pointer group p-3.5 rounded-2xl bg-night/70 hover:bg-[#151c2c] border border-white/10 hover:border-neon-pink/40 backdrop-blur-md transition-all"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Sliders className="w-4 h-4 text-neon-pink" />
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-neon-pink transition" />
                </div>
                <div className="text-xs font-bold text-white">Stoner / Heavy DSP</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">73P Preamp • 24-bit Raw</div>
              </div>

              {/* Card 3: Travel Arbitrage */}
              <div 
                onClick={() => { setActiveTab('latency_sniper.ts'); executeCommand('./run_sniper.sh'); }}
                className="cursor-pointer group p-3.5 rounded-2xl bg-night/70 hover:bg-[#151c2c] border border-white/10 hover:border-neon-cyan/40 backdrop-blur-md transition-all"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Globe className="w-4 h-4 text-neon-cyan" />
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-neon-cyan transition" />
                </div>
                <div className="text-xs font-bold text-white">Rate Arbitrage</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">B2B GDS Sniper • -28.4%</div>
              </div>
            </div>
          </div>

          {/* ================= RIGHT COLUMN: INTERACTIVE MACOS/IOS TERMINAL & CODE IDE ================= */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className={`relative rounded-2xl bg-night/90 backdrop-blur-2xl border transition-all duration-500 shadow-[0_25px_70px_rgba(0,0,0,0.75)] overflow-hidden ${
              sniperActive 
                ? 'border-neon-cyan/60 shadow-[0_0_50px_rgba(6,182,212,0.25)]' 
                : riffActive 
                ? 'border-neon-pink/60 shadow-[0_0_50px_rgba(168,85,247,0.25)]' 
                : 'border-white/15'
            }`}>
              
              {/* Top Window Header & macOS Traffic Lights */}
              <div className="flex items-center justify-between px-4 py-3 bg-[#0c101a] border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500/90 inline-block" />
                  <span className="w-3 h-3 rounded-full bg-neon-amber/90 inline-block" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/90 inline-block" />
                  <span className="ml-2 text-xs font-mono text-slate-400 hidden sm:inline">
                    {TAB_CONTENT[activeTab].title}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full border ${TAB_CONTENT[activeTab].badgeColor}`}>
                    {TAB_CONTENT[activeTab].badge}
                  </span>
                </div>
              </div>

              {/* File Tabs Bar */}
              <div className="flex items-center bg-[#0a0d14]/90 border-b border-white/10 px-2 pt-1.5 gap-1 overflow-x-auto">
                {Object.keys(TAB_CONTENT).map((tabKey) => {
                  const isCurrent = activeTab === tabKey;
                  return (
                    <button
                      key={tabKey}
                      onClick={() => setActiveTab(tabKey)}
                      className={`flex items-center gap-2 px-3.5 py-2 rounded-t-xl font-mono text-xs transition-all border-t border-x ${
                        isCurrent
                          ? 'bg-night text-white border-white/15 shadow-sm'
                          : 'bg-transparent text-slate-400 border-transparent hover:text-slate-200 hover:bg-white/[0.03]'
                      }`}
                    >
                      {tabKey === 'terminal.sh' && <Terminal className="w-3.5 h-3.5 text-emerald-400" />}
                      {tabKey === 'latency_sniper.ts' && <Code2 className="w-3.5 h-3.5 text-neon-cyan" />}
                      {tabKey === 'audio_engine.py' && <Radio className="w-3.5 h-3.5 text-neon-pink" />}
                      <span>{tabKey}</span>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Visual Banner when Sniper or Riff is triggered */}
              {(sniperActive || riffActive) && (
                <div className={`px-4 py-2 flex items-center justify-between text-xs font-mono border-b ${
                  sniperActive 
                    ? 'bg-neon-cyan/15 text-neon-cyan border-neon-cyan/30' 
                    : 'bg-neon-pink/15 text-neon-pink border-neon-pink/30'
                }`}>
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 animate-bounce" />
                    <span>
                      {sniperActive 
                        ? 'LIVE GDS PACKET INJECTION // WHOLESALE ARBITRAGE LOCKED (-31.2%)' 
                        : '73P CLASS-A PREAMP ENGAGED // C-STANDARD HEAVY ANALOG SIGNAL'}
                    </span>
                  </div>
                  <span className="font-bold uppercase">ACTIVE</span>
                </div>
              )}

              {/* Editor / Terminal Content Body */}
              <div 
                ref={terminalEndRef}
                onClick={() => activeTab === 'terminal.sh' && inputRef.current?.focus()}
                className="h-[340px] sm:h-[370px] overflow-y-auto p-4 font-mono text-xs sm:text-[13px] space-y-2 bg-gradient-to-b from-[#111622] to-[#0d111b] cursor-text"
              >
                {activeTab === 'terminal.sh' ? (
                  <>
                    {logs.map((log, index) => (
                      <div key={index} className="leading-relaxed break-words animate-fadeIn">
                        {log.type === 'sys' && (
                          <div className="text-slate-400 flex items-start gap-2">
                            <span className="text-neon-cyan select-none">[SYS]</span>
                            <span>{log.text}</span>
                          </div>
                        )}
                        {log.type === 'info' && (
                          <div className="text-slate-300 flex items-start gap-2">
                            <span className="text-neon-cyan select-none">[NET]</span>
                            <span>{log.text}</span>
                          </div>
                        )}
                        {log.type === 'success' && (
                          <div className="text-emerald-400 font-medium flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{log.text}</span>
                          </div>
                        )}
                        {log.type === 'warn' && (
                          <div className="text-neon-amber flex items-start gap-2">
                            <span className="text-neon-amber select-none">[SCAN]</span>
                            <span>{log.text}</span>
                          </div>
                        )}
                        {log.type === 'hit' && (
                          <div className="p-2 rounded-lg bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan font-semibold">
                            {log.text}
                          </div>
                        )}
                        {log.type === 'audio' && (
                          <div className="p-2 rounded-lg bg-neon-pink/10 border border-neon-pink/30 text-neon-pink font-semibold">
                            {log.text}
                          </div>
                        )}
                        {log.type === 'code' && (
                          <div className="pl-3 border-l-2 border-neon-cyan/50 text-neon-cyan bg-neon-cyan/5 py-1 px-2 rounded-r">
                            {log.text}
                          </div>
                        )}
                        {log.type === 'cmd' && (
                          <div className="text-white font-bold pt-1">
                            {log.text}
                          </div>
                        )}
                        {log.type === 'ready' && (
                          <div className="text-emerald-300/90 italic pt-1">
                            {log.text}
                          </div>
                        )}
                      </div>
                    ))}

                    {/* Live Interactive Prompt */}
                    <form onSubmit={handleFormSubmit} className="flex items-center gap-2 pt-2">
                      <span className="text-emerald-400 font-bold select-none shrink-0">
                        jesper@jacobi-core:~$
                      </span>
                      <input
                        ref={inputRef}
                        type="text"
                        value={inputCmd}
                        onChange={(e) => setInputCmd(e.target.value)}
                        placeholder={isTyping ? 'Executing script...' : 'Type command or click a pill below...'}
                        className="w-full bg-transparent text-white focus:outline-none font-mono text-xs sm:text-[13px] placeholder:text-slate-600"
                      />
                      <span className="w-2 h-4 bg-neon-cyan animate-pulse shrink-0" />
                    </form>
                  </>
                ) : (
                  /* Code View for latency_sniper.ts and audio_engine.py */
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
                      <span className="text-xs text-slate-400">
                        Read-only Production Module // Klik &quot;Run Module&quot; for at eksekvere i terminalen
                      </span>
                      <button
                        onClick={() => executeCommand(activeTab === 'latency_sniper.ts' ? './run_sniper.sh' : './play_riff.sh')}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-neon-cyan/20 hover:bg-neon-cyan/30 text-neon-cyan border border-neon-cyan/30 text-xs font-semibold transition"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        Run Module
                      </button>
                    </div>
                    {TAB_CONTENT[activeTab].code.map((line, idx) => renderCodeLine(line, idx))}
                  </div>
                )}
              </div>

              {/* Quick-Command Hacker Pills Footer */}
              <div className="px-4 py-3 bg-[#0b0f19] border-t border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Command className="w-3 h-3 text-neon-cyan" />
                    Quick-Execute Payloads:
                  </span>
                  <button
                    onClick={() => executeCommand('clear')}
                    className="text-[11px] font-mono text-slate-500 hover:text-slate-300 flex items-center gap-1 transition"
                  >
                    <RefreshCw className="w-3 h-3" />
                    clear
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    { cmd: './run_sniper.sh', label: './run_sniper.sh', color: 'hover:border-neon-cyan/50 hover:text-neon-cyan' },
                    { cmd: './play_riff.sh', label: './play_riff.sh', color: 'hover:border-neon-pink/50 hover:text-neon-pink' },
                    { cmd: 'whoami', label: 'whoami', color: 'hover:border-neon-cyan/50 hover:text-neon-cyan' },
                    { cmd: 'status --real', label: 'status --real', color: 'hover:border-neon-amber/50 hover:text-neon-amber' }
                  ].map((pill) => (
                    <button
                      key={pill.cmd}
                      onClick={() => executeCommand(pill.cmd)}
                      className={`px-3 py-1.5 rounded-lg bg-[#141b2d] text-slate-300 border border-white/10 font-mono text-xs transition-all active:scale-95 ${pill.color}`}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>

        </div>
      </main>

      {/* --- BOTTOM LIVE TELEMETRY & METRICS BAR --- */}
      <footer className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6 pt-2">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-night/80 backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
          
          {/* Metric 1: API Latency */}
          <div className="flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="p-2 rounded-lg bg-neon-cyan/10 text-neon-cyan">
              <Wifi className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">API Latency (AAL⇄BHZ)</div>
              <div className="text-sm font-mono font-bold text-white flex items-center gap-1.5">
                <span>{metrics.latency}ms</span>
                <span className="text-[10px] text-emerald-400 font-normal">● Optimal</span>
              </div>
            </div>
          </div>

          {/* Metric 2: Arbitrage Margin */}
          <div className="flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="p-2 rounded-lg bg-neon-cyan/10 text-neon-cyan">
              <Unlock className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Arbitrage Margin</div>
              <div className="text-sm font-mono font-bold text-neon-cyan">
                +{metrics.margin}% <span className="text-[10px] text-slate-400 font-normal">vs Retail OTA</span>
              </div>
            </div>
          </div>

          {/* Metric 3: Studio Preamp */}
          <div className="flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="p-2 rounded-lg bg-neon-pink/10 text-neon-pink">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Studio 73P Preamp</div>
              <div className="text-sm font-mono font-bold text-neon-pink">
                48kHz / 24-bit <span className="text-[10px] text-slate-400 font-normal">({metrics.dbLevel} dBFS)</span>
              </div>
            </div>
          </div>

          {/* Metric 4: Architecture Stack */}
          <div className="flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="p-2 rounded-lg bg-neon-amber/10 text-neon-amber">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Core Stack</div>
              <div className="text-xs sm:text-sm font-mono font-bold text-white truncate">
                React • Supabase • Node
              </div>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}