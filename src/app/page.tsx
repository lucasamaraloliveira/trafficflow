"use client";

import React, { useState, useEffect } from 'react';
import StepWizard from '../components/StepWizard';
import StrategyDisplay from '../components/StrategyDisplay';
import Auth from '../components/Auth';
import HistorySidebar from '../components/HistorySidebar';
import Modal from '../components/Modal';
import { UserInput, TrafficStrategy } from '../types';
import { generateTrafficStrategy } from '../services/geminiService';

export default function Home() {
  const [view, setView] = useState<'landing' | 'login' | 'signup' | 'wizard' | 'result'>('landing');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [strategy, setStrategy] = useState<TrafficStrategy | null>(null);
  const [history, setHistory] = useState<TrafficStrategy[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // States for CRUD Delete & Undo
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [recentlyDeleted, setRecentlyDeleted] = useState<{ item: TrafficStrategy, index: number } | null>(null);
  const [showUndo, setShowUndo] = useState(false);
  const undoTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  // Recuperar estado ao carregar
  useEffect(() => {
    const savedStrategy = localStorage.getItem('traffic_flow_strategy');
    const authStatus = localStorage.getItem('traffic_flow_auth');
    const savedHistory = localStorage.getItem('traffic_flow_history');

    if (authStatus === 'true') {
      setIsAuthenticated(true);
    }

    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        localStorage.removeItem('traffic_flow_history');
      }
    }

    if (savedStrategy) {
      try {
        setStrategy(JSON.parse(savedStrategy));
        if (authStatus === 'true') setView('result');
      } catch (e) {
        localStorage.removeItem('traffic_flow_strategy');
      }
    }
  }, []);

  // Salvar estratégia e atualizar título
  useEffect(() => {
    if (strategy) {
      localStorage.setItem('traffic_flow_strategy', JSON.stringify(strategy));
      const modeText = strategy.mode === 'organic' ? 'Orgânico' : 'Tráfego Pago';
      document.title = `Plano ${modeText} — TrafficFlow AI`;
    } else {
      localStorage.removeItem('traffic_flow_strategy');
      document.title = "TrafficFlow AI — Estrategista de Growth";
    }
  }, [strategy]);

  useEffect(() => {
    localStorage.setItem('traffic_flow_history', JSON.stringify(history));
  }, [history]);

  const handleStart = () => {
    if (isAuthenticated) {
      setView('wizard');
    } else {
      setView('login');
    }
  };

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    localStorage.setItem('traffic_flow_auth', 'true');
    setView(strategy ? 'result' : 'wizard');
  };

  const handleComplete = async (data: UserInput) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await generateTrafficStrategy(data);
      const enrichedResult = {
        ...result,
        id: Math.random().toString(36).substring(7),
        createdAt: new Date().toISOString(),
        niche: data.niche
      };
      setStrategy(enrichedResult);
      setHistory(prev => [enrichedResult, ...prev]);
      setView('result');
    } catch (err: any) {
      console.error(err);
      setError("Erro na conexão com a IA. Tente novamente em instantes.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectHistory = (selected: TrafficStrategy) => {
    if ((selected as any).id === 'new') {
      handleReset();
    } else {
      setStrategy(selected);
      setView('result');
    }
    setIsSidebarOpen(false);
  };

  const handleDeleteHistory = (id: string) => {
    setItemToDelete(id);
  };

  const confirmDelete = () => {
    if (!itemToDelete) return;

    const index = history.findIndex(item => item.id === itemToDelete);
    if (index === -1) return;

    const item = history[index];
    setRecentlyDeleted({ item, index });
    setHistory(prev => prev.filter(i => i.id !== itemToDelete));

    if (strategy?.id === itemToDelete) {
      setStrategy(null);
      setView('wizard');
    }

    setItemToDelete(null);
    setShowUndo(true);

    // Auto-hide undo after 6 seconds
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    undoTimerRef.current = setTimeout(() => {
      setShowUndo(false);
      setRecentlyDeleted(null);
    }, 6000);
  };

  const handleUndo = () => {
    if (!recentlyDeleted) return;

    const newHistory = [...history];
    newHistory.splice(recentlyDeleted.index, 0, recentlyDeleted.item);
    setHistory(newHistory);

    setRecentlyDeleted(null);
    setShowUndo(false);
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
  };

  const handleLogout = () => {
    localStorage.removeItem('traffic_flow_auth');
    setIsAuthenticated(false);
    setView('landing');
  };

  const handleReset = () => {
    localStorage.removeItem('traffic_flow_strategy');
    setStrategy(null);
    if (isAuthenticated) {
      setView('wizard');
    } else {
      setView('landing');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col print:bg-white">
      {/* Navigation */}
      <nav className="p-3 sm:p-4 bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-100 print:hidden">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            {isAuthenticated && (
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 hover:bg-slate-100 rounded-xl transition-all"
              >
                <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h7" />
                </svg>
              </button>
            )}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('landing')}>
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-200">
                <svg className="text-white w-5 h-5 sm:w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <span className="font-black text-lg tracking-tight text-slate-800">TrafficFlow AI</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated && (
              <>
                <button
                  onClick={handleReset}
                  className="hidden sm:block text-slate-400 hover:text-indigo-600 font-bold text-xs uppercase tracking-widest transition-all"
                >
                  Novo Plano
                </button>
                <button
                  onClick={handleLogout}
                  className="bg-slate-100 text-slate-600 px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-200 transition-all"
                >
                  Sair
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 py-4 sm:py-6">
        {view === 'landing' && (
          <div className="text-center py-10 sm:py-20 space-y-12 animate-in fade-in duration-700">
            <div className="space-y-6">
              <div className="inline-block bg-indigo-50 text-indigo-600 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border border-indigo-100">
                🚀 Estratégias Baseadas em ROI Real
              </div>
              <h1 className="text-4xl sm:text-6xl md:text-8xl font-black text-slate-900 leading-[0.9] tracking-tighter">
                Sua IA Privada de <br />
                <span className="text-indigo-600">Crescimento Digital.</span>
              </h1>
              <p className="text-lg sm:text-2xl text-slate-500 max-w-3xl mx-auto leading-relaxed font-medium">
                Seja com anúncios ou conteúdo orgânico: tenha um roteiro técnico, visual e prático feito sob medida para o seu nicho.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={handleStart}
                className="w-full sm:w-auto bg-indigo-600 text-white px-12 py-5 rounded-2xl font-black text-xl hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-200 transform hover:scale-105 active:scale-95"
              >
                Começar Consultoria
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-20">
              {[
                { icon: "🎯", title: "Alta Precisão", desc: "Análise de público baseada em comportamentos reais de compra." },
                { icon: "📑", title: "Histórico de Planos", desc: "Acesse e gerencie todos os seus planos de execução salvos em sua conta." },
                { icon: "🔍", title: "Raio-X de Performance", desc: "Identifique gargalos e oportunidades escondidas nos seus números de tráfego." }
              ].map((f, i) => (
                <div key={i} className="bg-white p-8 rounded-3xl border border-slate-100 text-left space-y-4 hover:shadow-2xl transition-all hover:-translate-y-2">
                  <div className="text-4xl">{f.icon}</div>
                  <h3 className="font-black text-xl text-slate-900">{f.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed font-medium">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {(view === 'login' || view === 'signup') && (
          <div className="animate-in zoom-in-95 duration-500">
            <Auth
              initialMode={view === 'signup' ? 'signup' : 'login'}
              onSuccess={handleLoginSuccess}
              onSwitchMode={(mode) => setView(mode)}
            />
          </div>
        )}

        {view === 'wizard' && (
          <div className="animate-in slide-in-from-bottom-8 duration-500">
            <StepWizard onComplete={handleComplete} isLoading={isLoading} />
          </div>
        )}

        {view === 'result' && strategy && (
          <div className="animate-in zoom-in-95 duration-500">
            <StrategyDisplay strategy={strategy} onReset={handleReset} />
          </div>
        )}

        {error && (
          <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-full font-bold shadow-2xl animate-bounce">
            ⚠️ {error}
          </div>
        )}
      </main>

      <footer className="py-12 border-t border-slate-100 text-center text-slate-400 text-xs font-bold uppercase tracking-[0.3em] print:hidden">
        TrafficFlow AI — Powered by Gemini 3.0
      </footer>

      {isAuthenticated && (
        <HistorySidebar
          history={history}
          currentId={strategy?.id}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onSelect={handleSelectHistory}
          onDelete={handleDeleteHistory}
        />
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!itemToDelete}
        title="Excluir Plano?"
        message="Esta ação removerá permanentemente este plano de execução da sua conta. Deseja continuar?"
        confirmLabel="Sim, Excluir"
        cancelLabel="Manter Plano"
        onConfirm={confirmDelete}
        onCancel={() => setItemToDelete(null)}
      />

      {/* Undo Toast */}
      {showUndo && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-bottom-10 duration-500">
          <div className="bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-6 border border-white/10">
            <span className="text-sm font-bold">Plano excluído.</span>
            <button
              onClick={handleUndo}
              className="text-indigo-400 font-black text-xs uppercase tracking-widest hover:text-indigo-300 transition-all"
            >
              Desfazer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
