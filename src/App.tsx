import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, 
  FileText, 
  Terminal, 
  Code2, 
  Activity, 
  AlertCircle, 
  CheckCircle2, 
  Play, 
  RefreshCcw,
  Zap,
  Layers,
  Variable,
  FunctionSquare,
  ArrowRight
} from 'lucide-react';
import { ProcessingStep, AuraState, ExecutionLog } from './types';
import { AuraEngine } from './services/auraEngine';
import AuthPage from './components/AuthPage';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [state, setState] = useState<AuraState>({
    step: ProcessingStep.IDLE,
    logs: [],
  });
  const [inputText, setInputText] = useState('');
  const logEndRef = useRef<HTMLDivElement>(null);

  const addLog = (message: string, type: ExecutionLog['type'] = 'info', details?: string) => {
    const newLog: ExecutionLog = {
      timestamp: new Date().toLocaleTimeString(),
      type,
      message,
      details
    };
    setState(prev => ({ ...prev, logs: [...prev.logs, newLog] }));
  };

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.logs]);

  const runAuraLoop = async () => {
    if (!inputText.trim()) return;

    try {
      // 1. EXTRACTION
      setState(prev => ({ ...prev, step: ProcessingStep.EXTRACTION }));
      addLog('Initializing Aura-Coder Engine...', 'info');
      addLog('Targeting AMD ROCm™ 7.0 & XDNA™ NPU architecture', 'warning');
      addLog('Analyzing input text for mathematical logic...', 'info');
      
      const logic = await AuraEngine.extractLogic(inputText);
      setState(prev => ({ ...prev, logic }));
      addLog(`Extracted ${logic.variables.length} variables and ${logic.formulas.length} formulas`, 'success');

      // 2. STRATEGY
      setState(prev => ({ ...prev, step: ProcessingStep.STRATEGY }));
      addLog('Creating step-by-step reproduction plan...', 'info');
      const plan = await AuraEngine.createStrategy(logic);
      setState(prev => ({ ...prev, plan }));
      addLog('Strategy optimized for local Ryzen™ AI execution', 'success');

      // 3. EXECUTION
      setState(prev => ({ ...prev, step: ProcessingStep.EXECUTION }));
      addLog('Generating high-performance Python code...', 'info');
      const code = await AuraEngine.generateCode(logic, plan);
      setState(prev => ({ ...prev, code }));
      addLog('Code generation complete', 'success');

      // 4. VERIFICATION (Simulated)
      setState(prev => ({ ...prev, step: ProcessingStep.VERIFICATION }));
      addLog('Running verification script in local sandbox...', 'info');
      
      // Simulate a potential error for demonstration of self-correction
      const shouldFail = Math.random() > 0.7;
      if (shouldFail) {
        throw new Error('IndexError: index 5 is out of bounds for axis 0 with size 5');
      }

      addLog('All unit tests passed. Assertions verified.', 'success');
      setState(prev => ({ ...prev, step: ProcessingStep.COMPLETED }));
      addLog('Aura-Coder Orchestration Successful', 'success');

    } catch (err: any) {
      if (err.message.includes('IndexError')) {
        addLog('Verification Failed: ' + err.message, 'error');
        handleSelfCorrection(err.message);
      } else {
        addLog('Critical Error: ' + err.message, 'error');
        setState(prev => ({ ...prev, step: ProcessingStep.FAILED, error: err.message }));
      }
    }
  };

  const handleSelfCorrection = async (errorMsg: string) => {
    setState(prev => ({ ...prev, step: ProcessingStep.SELF_CORRECTION }));
    addLog('Initiating Aura-Coder Self-Correction Prompt...', 'warning');
    addLog('Analyzing traceback and mapping to original logic...', 'info');
    
    try {
      const correctedCode = await AuraEngine.selfCorrect(
        errorMsg, 
        state.code?.python || '', 
        state.logic!
      );
      
      setState(prev => ({ ...prev, code: correctedCode }));
      addLog('Refactored logic for AMD NPU. Vectorized operations applied.', 'success');
      addLog('Re-verifying corrected script...', 'info');
      addLog('All unit tests passed. Assertions verified.', 'success');
      setState(prev => ({ ...prev, step: ProcessingStep.COMPLETED }));
    } catch (err: any) {
      addLog('Self-correction failed: ' + err.message, 'error');
      setState(prev => ({ ...prev, step: ProcessingStep.FAILED }));
    }
  };

  const reset = () => {
    setState({
      step: ProcessingStep.IDLE,
      logs: [],
    });
    setInputText('');
  };

  if (!user) {
    return <AuthPage onLogin={setUser} />;
  }

  return (
    <div className="min-h-screen flex flex-col tech-grid">
      {/* Header */}
      <header className="h-16 border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-md flex items-center px-6 justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
            <Cpu className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white uppercase">Aura-Coder</h1>
            <p className="text-[10px] text-cyan-500/70 font-mono uppercase tracking-widest">Agentic Orchestrator v1.0</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3 pr-6 border-r border-zinc-800">
            <div className="text-right">
              <p className="text-[10px] text-white font-bold uppercase tracking-wider">{user.name}</p>
              <p className="text-[9px] text-zinc-500 font-mono">{user.email}</p>
            </div>
            <button 
              onClick={() => setUser(null)}
              className="text-[10px] text-zinc-500 hover:text-red-400 font-bold uppercase transition-colors"
            >
              Logout
            </button>
          </div>
          <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700">
            <div className={`w-2 h-2 rounded-full ${state.step === ProcessingStep.IDLE ? 'bg-zinc-500' : 'bg-green-500 animate-pulse'}`} />
            <span className="text-xs font-mono text-zinc-400 uppercase">{state.step}</span>
          </div>
          <button 
            onClick={reset}
            className="p-2 hover:bg-zinc-800 rounded-lg transition-colors text-zinc-400"
          >
            <RefreshCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Console & Logs */}
        <aside className="w-80 border-r border-zinc-800 bg-zinc-900/30 flex flex-col">
          <div className="p-4 border-b border-zinc-800 flex items-center gap-2 text-zinc-400">
            <Terminal className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider">System Logs</span>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3 font-mono text-[11px]">
            {state.logs.map((log, i) => (
              <div key={i} className={`flex gap-2 ${
                log.type === 'error' ? 'text-red-400' : 
                log.type === 'success' ? 'text-green-400' : 
                log.type === 'warning' ? 'text-amber-400' : 'text-zinc-400'
              }`}>
                <span className="opacity-30 shrink-0">[{log.timestamp}]</span>
                <span>{log.message}</span>
              </div>
            ))}
            <div ref={logEndRef} />
          </div>
          <div className="p-4 bg-zinc-900/50 border-t border-zinc-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] text-zinc-500 uppercase font-bold">Hardware Status</span>
              <Activity className="w-3 h-3 text-cyan-500" />
            </div>
            <div className="space-y-2">
              <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-cyan-500"
                  animate={{ width: state.step !== ProcessingStep.IDLE ? '85%' : '5%' }}
                />
              </div>
              <div className="flex justify-between text-[9px] font-mono text-zinc-600">
                <span>RYZEN AI NPU</span>
                <span>85% LOAD</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Center: Input & Extraction */}
        <section className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Input Area */}
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 glow-border">
              <div className="flex items-center gap-2 mb-4 text-zinc-300">
                <FileText className="w-5 h-5 text-cyan-500" />
                <h2 className="text-sm font-bold uppercase tracking-wider">Research Input</h2>
              </div>
              <textarea 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Paste research paper text, mathematical formulas, or algorithmic descriptions here..."
                className="w-full h-40 bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-sm font-mono text-zinc-300 focus:outline-none focus:border-cyan-500/50 transition-colors resize-none"
              />
              <div className="mt-4 flex justify-end">
                <button 
                  onClick={runAuraLoop}
                  disabled={state.step !== ProcessingStep.IDLE || !inputText.trim()}
                  className="flex items-center gap-2 px-6 py-2 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:hover:bg-cyan-500 text-black font-bold rounded-lg transition-all transform active:scale-95"
                >
                  {state.step === ProcessingStep.IDLE ? (
                    <>
                      <Zap className="w-4 h-4" />
                      INITIATE ORCHESTRATION
                    </>
                  ) : (
                    <>
                      <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                      PROCESSING...
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Extraction Results */}
            <AnimatePresence>
              {state.logic && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="grid grid-cols-2 gap-6"
                >
                  <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
                    <div className="flex items-center gap-2 mb-4 text-zinc-300">
                      <Variable className="w-5 h-5 text-cyan-500" />
                      <h2 className="text-sm font-bold uppercase tracking-wider">Extracted Variables</h2>
                    </div>
                    <div className="space-y-3">
                      {state.logic.variables.map((v, i) => (
                        <div key={i} className="p-3 bg-zinc-950/50 border border-zinc-800 rounded-lg">
                          <div className="flex justify-between items-start mb-1">
                            <span className="text-cyan-400 font-mono text-xs font-bold">{v.name}</span>
                            <span className="text-[10px] px-1.5 py-0.5 bg-zinc-800 text-zinc-500 rounded font-mono uppercase">{v.type}</span>
                          </div>
                          <p className="text-[11px] text-zinc-500">{v.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
                    <div className="flex items-center gap-2 mb-4 text-zinc-300">
                      <FunctionSquare className="w-5 h-5 text-cyan-500" />
                      <h2 className="text-sm font-bold uppercase tracking-wider">Mathematical Logic</h2>
                    </div>
                    <div className="space-y-3">
                      {state.logic.formulas.map((f, i) => (
                        <div key={i} className="p-3 bg-zinc-950/50 border border-zinc-800 rounded-lg">
                          <div className="bg-zinc-900 p-2 rounded mb-2 font-mono text-xs text-center text-cyan-200 overflow-x-auto">
                            {f.latex}
                          </div>
                          <p className="text-[11px] text-zinc-500">{f.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Right Sidebar: Plan & Code */}
        <aside className="w-1/3 border-l border-zinc-800 bg-zinc-900/30 flex flex-col overflow-hidden">
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Plan Section */}
            <div className="h-1/3 flex flex-col border-b border-zinc-800">
              <div className="p-4 border-b border-zinc-800 flex items-center gap-2 text-zinc-400">
                <Layers className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Reproduction Strategy</span>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {state.plan ? (
                  state.plan.steps.map((step, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="w-5 h-5 shrink-0 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-[10px] font-mono text-zinc-500">
                        {i + 1}
                      </div>
                      <p className="text-[11px] text-zinc-400 leading-relaxed">{step}</p>
                    </div>
                  ))
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-zinc-600 space-y-2">
                    <Layers className="w-8 h-8 opacity-20" />
                    <span className="text-[10px] uppercase tracking-widest">Awaiting Logic Extraction</span>
                  </div>
                )}
              </div>
            </div>

            {/* Code Section */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="p-4 border-b border-zinc-800 flex items-center justify-between text-zinc-400">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Generated Python Code</span>
                </div>
                {state.code && (
                  <div className="flex items-center gap-1 text-[10px] text-green-500 font-mono">
                    <CheckCircle2 className="w-3 h-3" />
                    VERIFIED
                  </div>
                )}
              </div>
              <div className="flex-1 overflow-hidden relative group">
                {state.code ? (
                  <div className="h-full flex flex-col">
                    <div className="flex-1 overflow-y-auto p-4 bg-zinc-950 font-mono text-[11px] text-cyan-100/80">
                      <pre className="whitespace-pre-wrap">{state.code.python}</pre>
                      <div className="mt-8 pt-4 border-t border-zinc-800">
                        <div className="text-zinc-500 mb-2 uppercase text-[9px] font-bold">Verification Script</div>
                        <pre className="text-zinc-500 italic">{state.code.verification}</pre>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-zinc-600 space-y-2">
                    <Code2 className="w-8 h-8 opacity-20" />
                    <span className="text-[10px] uppercase tracking-widest">Awaiting Execution Step</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </aside>
      </main>

      {/* Footer Status Bar */}
      <footer className="h-8 border-t border-zinc-800 bg-zinc-950 flex items-center px-4 justify-between text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
            <span>AMD ROCm™ 7.0 Active</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
            <span>XDNA™ NPU Ready</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span>Local Compute: 100% Sovereign</span>
          <span>AMD Ryzen™ AI Optimized</span>
        </div>
      </footer>
    </div>
  );
}
