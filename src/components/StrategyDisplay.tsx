"use client";

import React, { useState } from 'react';
import { TrafficStrategy, CampaignMetrics } from '../types';
import { diagnoseMetrics } from '../services/geminiService';
import { marked } from 'marked';

interface StrategyDisplayProps {
    strategy: TrafficStrategy;
    onReset: () => void;
}

const StrategyDisplay: React.FC<StrategyDisplayProps> = ({ strategy, onReset }) => {
    const [checkedItems, setCheckedItems] = useState<{ [key: string]: boolean }>({});

    const [diagMetrics, setDiagMetrics] = useState<CampaignMetrics>({ ctr: '', cpc: '', conversions: '', spend: '' });
    const [diagResult, setDiagResult] = useState<string | null>(null);
    const [isDiagnosing, setIsDiagnosing] = useState(false);

    // Helpers para Máscaras
    const formatBRL = (value: string) => {
        const cleanValue = value.replace(/\D/g, "");
        const numberValue = (Number(cleanValue) / 100).toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });
        return numberValue;
    };

    const formatPercent = (value: string) => {
        const cleanValue = value.replace(/\D/g, "");
        if (!cleanValue) return "";
        const val = (Number(cleanValue) / 100).toFixed(2).replace(".", ",");
        return `${val}%`;
    };

    const formatNumber = (value: string) => value.replace(/\D/g, "");

    const toggleItem = (stepIdx: number, itemIdx: number) => {
        const key = `${stepIdx}-${itemIdx}`;
        setCheckedItems(prev => ({ ...prev, [key]: !prev[key] }));
    };



    const handleRunDiagnosis = async () => {
        if (!diagMetrics.ctr || !diagMetrics.cpc) {
            alert("Preencha ao menos CTR e CPC para análise.");
            return;
        }
        setIsDiagnosing(true);
        setDiagResult(null);
        try {
            const result = await diagnoseMetrics(strategy.overview, diagMetrics);
            setDiagResult(result);
        } catch (e) {
            alert("Erro na análise.");
        } finally {
            setIsDiagnosing(false);
        }
    };

    const handlePrint = () => window.print();

    // Helper to safely parse markdown if it returns a Promise (rare in basic usage but good defensive coding or type check)
    // marked.parse returns string | Promise<string> in newer versions.
    // Cast to ensure we treat it as string if we know it's sync, or handle async.
    // Given the old code assumed sync, we assume sync here.
    const getMarkdownHtml = (content: string) => {
        const parsed = marked.parse(content);
        if (typeof parsed !== 'string') {
            return ''; // Fallback or handle async if needed (requires useEffect). 
        }
        return parsed;
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 pb-10 print:space-y-4 print:pb-0">
            {/* Overview Header */}
            <section className="bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 text-white p-6 sm:p-8 rounded-3xl shadow-2xl relative overflow-hidden border border-white/10 print:bg-none print:text-black print:p-0 print:shadow-none">
                <div className="relative z-10">
                    <div className="flex justify-between items-start">
                        <div className="mb-6 inline-block bg-white/20 backdrop-blur-sm px-4 py-1 rounded-md text-xs font-bold uppercase tracking-widest border border-white/30 print:hidden">
                            Estratégia Personalizada
                        </div>
                        <button
                            onClick={handlePrint}
                            className="bg-white/10 hover:bg-white/20 p-2 rounded-lg transition-all print:hidden"
                            title="Salvar como PDF"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                        </button>
                    </div>
                    <h1 className="text-2xl sm:text-4xl font-black mb-4 leading-tight">Plano de Execução 🚀</h1>
                    <p className="text-indigo-50 text-sm sm:text-lg leading-relaxed max-w-2xl font-medium print:text-slate-700">{strategy.overview}</p>

                    <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-4 bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20 print:bg-slate-100 print:text-black">
                        <span className="font-bold text-xs uppercase opacity-80">Plataforma Recomendada:</span>
                        <span className="bg-white text-indigo-700 px-3 py-1 rounded-lg text-xs font-black uppercase shadow-lg print:border print:border-indigo-600">
                            {strategy.recommendedPlatform}
                        </span>
                    </div>
                </div>
            </section>



            {/* Diagnóstico de Métricas */}
            <section className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl print:hidden relative">
                <div className="mb-6">
                    <h3 className="text-2xl font-black mb-2 flex items-center gap-3">
                        <span className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-lg">📈</span>
                        Diagnóstico de Performance
                    </h3>
                    <p className="text-slate-400 text-sm font-medium">Preencha os dados da sua campanha atual para receber uma análise da IA.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div className="space-y-3 group/item">
                        <div className="flex flex-col relative">
                            <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1.5 cursor-help">
                                CTR Atual (%)
                                <span className="w-3.5 h-3.5 rounded-full border border-slate-600 flex items-center justify-center text-[8px] opacity-50 group-hover/item:opacity-100 transition-opacity">?</span>
                            </label>

                            {/* Tooltip */}
                            <div className="absolute left-0 bottom-full mb-2 w-64 bg-slate-800 border border-slate-700 p-4 rounded-2xl shadow-2xl opacity-0 invisible group-hover/item:opacity-100 group-hover/item:visible transition-all z-20 pointer-events-none">
                                <h5 className="text-indigo-400 font-black text-[10px] uppercase mb-2 tracking-widest">Exemplos de CTR</h5>
                                <div className="space-y-3">
                                    <div className="border-l-2 border-green-500 pl-3">
                                        <p className="text-[10px] text-white font-bold mb-0.5">CTR 3.5% (Excelente)</p>
                                        <p className="text-[9px] text-slate-400 font-medium">Seu criativo é magnético. Público muito interessado.</p>
                                    </div>
                                    <div className="border-l-2 border-red-500 pl-3">
                                        <p className="text-[10px] text-white font-bold mb-0.5">CTR 0.5% (Preocupante)</p>
                                        <p className="text-[9px] text-slate-400 font-medium">O anúncio está ignorado. Hora de mudar a imagem ou a oferta.</p>
                                    </div>
                                </div>
                                <div className="absolute w-2 h-2 bg-slate-800 border-r border-b border-slate-700 rotate-45 left-4 -bottom-1"></div>
                            </div>

                            <span className="text-[9px] text-indigo-300 leading-tight mb-2">Atratividade: De 100 pessoas que viram, quantas clicaram?</span>
                        </div>
                        <input
                            type="text"
                            placeholder="0,00%"
                            className="w-full bg-white/10 border border-white/20 p-4 rounded-xl outline-none focus:border-indigo-400 transition-all text-white font-black"
                            value={diagMetrics.ctr}
                            onChange={e => setDiagMetrics({ ...diagMetrics, ctr: formatPercent(e.target.value) })}
                        />
                    </div>

                    <div className="space-y-3 group/item">
                        <div className="flex flex-col relative">
                            <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1.5 cursor-help">
                                CPC Médio (R$)
                                <span className="w-3.5 h-3.5 rounded-full border border-slate-600 flex items-center justify-center text-[8px] opacity-50 group-hover/item:opacity-100 transition-opacity">?</span>
                            </label>

                            {/* Tooltip */}
                            <div className="absolute left-0 bottom-full mb-2 w-64 bg-slate-800 border border-slate-700 p-4 rounded-2xl shadow-2xl opacity-0 invisible group-hover/item:opacity-100 group-hover/item:visible transition-all z-20 pointer-events-none">
                                <h5 className="text-indigo-400 font-black text-[10px] uppercase mb-2 tracking-widest">Cenários de CPC</h5>
                                <div className="space-y-3">
                                    <div className="border-l-2 border-green-500 pl-3">
                                        <p className="text-[10px] text-white font-bold mb-0.5">CPC R$ 0,40 (Escalável)</p>
                                        <p className="text-[9px] text-slate-400 font-medium">Tráfego barato, permite testar muitos públicos com pouco gasto.</p>
                                    </div>
                                    <div className="border-l-2 border-red-500 pl-3">
                                        <p className="text-[10px] text-white font-bold mb-0.5">CPC R$ 4,50 (Elevado)</p>
                                        <p className="text-[9px] text-slate-400 font-medium">Leilão caro ou público muito nichado. Exige alta taxa de venda.</p>
                                    </div>
                                </div>
                                <div className="absolute w-2 h-2 bg-slate-800 border-r border-b border-slate-700 rotate-45 left-4 -bottom-1"></div>
                            </div>

                            <span className="text-[9px] text-indigo-300 leading-tight mb-2">O seu "pedágio": Quanto você paga por cada novo visitante.</span>
                        </div>
                        <input
                            type="text"
                            placeholder="R$ 0,00"
                            className="w-full bg-white/10 border border-white/20 p-4 rounded-xl outline-none focus:border-indigo-400 transition-all text-white font-black"
                            value={diagMetrics.cpc}
                            onChange={e => setDiagMetrics({ ...diagMetrics, cpc: formatBRL(e.target.value) })}
                        />
                    </div>

                    <div className="space-y-3 group/item">
                        <div className="flex flex-col relative">
                            <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1.5 cursor-help">
                                Conversões
                                <span className="w-3.5 h-3.5 rounded-full border border-slate-600 flex items-center justify-center text-[8px] opacity-50 group-hover/item:opacity-100 transition-opacity">?</span>
                            </label>

                            {/* Tooltip */}
                            <div className="absolute right-0 bottom-full mb-2 w-64 bg-slate-800 border border-slate-700 p-4 rounded-2xl shadow-2xl opacity-0 invisible group-hover/item:opacity-100 group-hover/item:visible transition-all z-20 pointer-events-none">
                                <h5 className="text-indigo-400 font-black text-[10px] uppercase mb-2 tracking-widest">Tipo de Conversão</h5>
                                <div className="space-y-3">
                                    <div className="border-l-2 border-indigo-500 pl-3">
                                        <p className="text-[10px] text-white font-bold mb-0.5">Vendas Diretas</p>
                                        <p className="text-[9px] text-slate-400 font-medium">Pedidos fechados no Checkout ou Loja Virtual.</p>
                                    </div>
                                    <div className="border-l-2 border-indigo-500 pl-3">
                                        <p className="text-[10px] text-white font-bold mb-0.5">Leads / WhatsApp</p>
                                        <p className="text-[9px] text-slate-400 font-medium">Contatos que geraram uma conversa ou orçamento.</p>
                                    </div>
                                </div>
                                <div className="absolute w-2 h-2 bg-slate-800 border-r border-b border-slate-700 rotate-45 right-4 -bottom-1"></div>
                            </div>

                            <span className="text-[9px] text-indigo-300 leading-tight mb-2">O resultado real: Vendas feitas ou contatos recebidos.</span>
                        </div>
                        <input
                            type="text"
                            placeholder="0"
                            className="w-full bg-white/10 border border-white/20 p-4 rounded-xl outline-none focus:border-indigo-400 transition-all text-white font-black"
                            value={diagMetrics.conversions}
                            onChange={e => setDiagMetrics({ ...diagMetrics, conversions: formatNumber(e.target.value) })}
                        />
                    </div>

                    <div className="space-y-3 group/item">
                        <div className="flex flex-col relative">
                            <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1.5 cursor-help">
                                Investimento Total (R$)
                                <span className="w-3.5 h-3.5 rounded-full border border-slate-600 flex items-center justify-center text-[8px] opacity-50 group-hover/item:opacity-100 transition-opacity">?</span>
                            </label>

                            {/* Tooltip */}
                            <div className="absolute right-0 bottom-full mb-2 w-64 bg-slate-800 border border-slate-700 p-4 rounded-2xl shadow-2xl opacity-0 invisible group-hover/item:opacity-100 group-hover/item:visible transition-all z-20 pointer-events-none">
                                <h5 className="text-indigo-400 font-black text-[10px] uppercase mb-2 tracking-widest">Custo Total</h5>
                                <div className="space-y-3">
                                    <div className="border-l-2 border-indigo-500 pl-3">
                                        <p className="text-[10px] text-white font-bold mb-0.5">Investimento em Anúncios</p>
                                        <p className="text-[9px] text-slate-400 font-medium">Quanto você gastou no total para obter os resultados informados.</p>
                                    </div>
                                </div>
                                <div className="absolute w-2 h-2 bg-slate-800 border-r border-b border-slate-700 rotate-45 right-4 -bottom-1"></div>
                            </div>

                            <span className="text-[9px] text-indigo-300 leading-tight mb-2">Crucial para o ROAS: Total investido no período.</span>
                        </div>
                        <input
                            type="text"
                            placeholder="R$ 0,00"
                            className="w-full bg-white/10 border border-white/20 p-4 rounded-xl outline-none focus:border-indigo-400 transition-all text-white font-black"
                            value={diagMetrics.spend}
                            onChange={e => setDiagMetrics({ ...diagMetrics, spend: formatBRL(e.target.value) })}
                        />
                    </div>
                </div>

                {diagResult && (
                    <div className="bg-white/5 border border-indigo-500/30 p-8 rounded-3xl mb-8 animate-in slide-in-from-top-4 duration-500">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-2 h-6 bg-indigo-500 rounded-full"></div>
                            <h4 className="font-black text-indigo-400 uppercase text-xs tracking-[0.2em]">Feedback Técnico IA</h4>
                        </div>
                        <div
                            className="markdown-content text-slate-200"
                            dangerouslySetInnerHTML={{ __html: getMarkdownHtml(diagResult) }}
                        />
                    </div>
                )}

                <button
                    onClick={handleRunDiagnosis}
                    disabled={isDiagnosing}
                    className="w-full bg-indigo-500 hover:bg-indigo-400 py-5 rounded-2xl font-black uppercase text-sm tracking-widest transition-all disabled:opacity-30 shadow-lg shadow-indigo-950 flex items-center justify-center gap-3"
                >
                    {isDiagnosing ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            Analisando seu Tráfego...
                        </>
                    ) : "Rodar Diagnóstico Técnico"}
                </button>
            </section>

            {/* Mapa de Implementação */}
            <section className="space-y-6 print:block">
                <h3 className="text-2xl font-black text-slate-900 text-center print:text-left">Mapa de Implementação</h3>
                <div className="space-y-4">
                    {strategy.nextSteps.map((step, stepIdx) => (
                        <div key={stepIdx} className="bg-white p-6 rounded-3xl shadow-xl border border-slate-200 print:shadow-none print:border-slate-300">
                            <div className="flex items-center gap-3 mb-3">
                                <span className="text-3xl font-black text-indigo-600 opacity-20">0{stepIdx + 1}</span>
                                <h4 className="text-xl font-black text-slate-900">{step.title}</h4>
                            </div>
                            <p className="text-slate-600 mb-6 text-sm font-medium leading-relaxed">{step.description}</p>

                            <div className="bg-indigo-50/50 p-5 rounded-2xl border border-indigo-100 print:bg-white print:border-slate-200">
                                <h5 className="text-[9px] font-black uppercase text-indigo-900/60 mb-4 tracking-[0.2em]">Checklist de Ação</h5>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {step.actionItems.map((item, itemIdx) => {
                                        const isChecked = !!checkedItems[`${stepIdx}-${itemIdx}`];
                                        return (
                                            <div
                                                key={itemIdx}
                                                onClick={() => toggleItem(stepIdx, itemIdx)}
                                                className={`flex items-center p-4 rounded-xl border transition-all cursor-pointer group select-none ${isChecked ? 'bg-indigo-100/50 border-indigo-300' : 'bg-white border-slate-200 hover:border-indigo-400'
                                                    }`}
                                            >
                                                <div className={`w-6 h-6 rounded-lg border-2 mr-4 flex-shrink-0 flex items-center justify-center transition-all ${isChecked ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-indigo-300'
                                                    }`}>
                                                    {isChecked && (
                                                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" />
                                                        </svg>
                                                    )}
                                                </div>
                                                <span className={`text-sm font-bold ${isChecked ? 'text-indigo-900/40 line-through' : 'text-slate-800'}`}>
                                                    {item}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <div className="flex flex-col items-center gap-6 pt-10 print:hidden">
                <button onClick={onReset} className="bg-slate-900 text-white px-12 py-5 rounded-2xl font-black text-lg hover:bg-black transition-all shadow-xl flex items-center gap-4">
                    <span>🔄</span> Reiniciar Consultoria
                </button>

            </div>
        </div>
    );
};

export default StrategyDisplay;
