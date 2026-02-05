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

    const [diagMetrics, setDiagMetrics] = useState<CampaignMetrics>({ ctr: '', cpc: '', conversions: '', spend: '', reach: '', engagement: '' });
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
        const isPaid = (strategy as any).mode !== 'organic';
        if (isPaid) {
            if (!diagMetrics.ctr || !diagMetrics.cpc) {
                alert("Preencha ao menos o CTR e o CPC para que eu possa gerar seu Raio-X.");
                return;
            }
        } else {
            if (!diagMetrics.reach || !diagMetrics.engagement) {
                alert("Preencha ao menos o Alcance e o Engajamento para que eu possa gerar seu Raio-X.");
                return;
            }
        }
        setIsDiagnosing(true);
        setDiagResult(null);
        try {
            const result = await diagnoseMetrics(strategy.niche || strategy.overview, diagMetrics, (strategy as any).mode || 'paid');
            setDiagResult(result);
        } catch (e) {
            alert("Ops! Tive um problema ao processar seus dados. Tente novamente.");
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
                        <div className="mb-6 inline-block bg-white/20 backdrop-blur-sm px-4 py-1 rounded-md text-xs font-bold uppercase tracking-widest border border-white/30 print:border-indigo-200 print:text-indigo-800 print:bg-indigo-50">
                            Estratégia de {strategy.mode === 'organic' ? 'Tráfego Orgânico' : 'Tráfego Pago'}
                        </div>
                        <button
                            onClick={handlePrint}
                            className="bg-white/10 hover:bg-white/20 p-2 rounded-lg transition-all print:hidden"
                            title="Salvar como PDF"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                        </button>
                    </div>
                    <h1 className="text-2xl sm:text-4xl font-black mb-4 leading-tight">Plano de Execução {strategy.mode === 'organic' ? '🌿' : '🚀'}</h1>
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
            <section className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl relative print:bg-transparent print:text-slate-900 print:shadow-none print:p-0">
                <div className="mb-6 print:hidden">
                    <h3 className="text-2xl font-black mb-2 flex items-center gap-3">
                        <span className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-lg">🔍</span>
                        Raio-X de Performance
                    </h3>
                    <p className="text-slate-400 text-sm font-medium">Insira os números reais da sua campanha para que nossa IA identifique gargalos e oportunidades de otimização em segundos.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 print:hidden">
                    {/* Linha 1: CTR (Pago) ou Alcance (Orgânico) */}
                    <div className="space-y-3 group/item">
                        <div className="flex flex-col relative">
                            <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1.5 cursor-help">
                                {strategy.mode === 'paid' ? 'Atração do Anúncio (CTR)' : 'Alcance Total'}
                                <span className="w-3.5 h-3.5 rounded-full border border-slate-600 flex items-center justify-center text-[8px] opacity-50 group-hover/item:opacity-100 transition-opacity">?</span>
                            </label>

                            <div className="absolute left-0 bottom-full mb-2 w-64 bg-slate-800 border border-slate-700 p-4 rounded-2xl shadow-2xl opacity-0 invisible group-hover/item:opacity-100 group-hover/item:visible transition-all z-20 pointer-events-none">
                                <h5 className="text-indigo-400 font-black text-[10px] uppercase mb-2 tracking-widest">{strategy.mode === 'paid' ? 'Meta de CTR' : 'Impacto Orgânico'}: {strategy.niche}</h5>
                                <div className="space-y-3">
                                    <div className="border-l-2 border-green-500 pl-3">
                                        <p className="text-[10px] text-white font-bold mb-0.5">{strategy.mode === 'paid' ? 'Acima de 2%' : 'Alcance em Alta'}</p>
                                        <p className="text-[9px] text-slate-400 font-medium">
                                            {strategy.mode === 'paid'
                                                ? `Sinal que o público de **${strategy.niche}** achou sua oferta irresistível.`
                                                : `Seu conteúdo de **${strategy.niche}** está sendo entregue para novas pessoas.`}
                                        </p>
                                    </div>
                                </div>
                                <div className="absolute w-2 h-2 bg-slate-800 border-r border-b border-slate-700 rotate-45 left-4 -bottom-1"></div>
                            </div>

                            <span className="text-[9px] text-indigo-300 leading-tight mb-2">
                                {strategy.mode === 'paid' ? 'Poder de parada: De 100 pessoas, quantas clicaram?' : 'Quantas pessoas únicas viram seu conteúdo no total.'}
                            </span>
                        </div>
                        <input
                            type="text"
                            placeholder={strategy.mode === 'paid' ? "0,00%" : "0"}
                            className="w-full bg-white/10 border border-white/20 p-4 rounded-xl outline-none focus:border-indigo-400 transition-all text-white font-black"
                            value={strategy.mode === 'paid' ? diagMetrics.ctr : diagMetrics.reach}
                            onChange={e => setDiagMetrics({
                                ...diagMetrics,
                                [strategy.mode === 'paid' ? 'ctr' : 'reach']: strategy.mode === 'paid' ? formatPercent(e.target.value) : formatNumber(e.target.value)
                            })}
                        />
                    </div>

                    {/* Linha 2: CPC (Pago) ou Engajamento (Orgânico) */}
                    <div className="space-y-3 group/item">
                        <div className="flex flex-col relative">
                            <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1.5 cursor-help">
                                {strategy.mode === 'paid' ? 'Custo de Tráfego (CPC)' : 'Taxa de Engajamento'}
                                <span className="w-3.5 h-3.5 rounded-full border border-slate-600 flex items-center justify-center text-[8px] opacity-50 group-hover/item:opacity-100 transition-opacity">?</span>
                            </label>

                            <div className="absolute left-0 bottom-full mb-2 w-64 bg-slate-800 border border-slate-700 p-4 rounded-2xl shadow-2xl opacity-0 invisible group-hover/item:opacity-100 group-hover/item:visible transition-all z-20 pointer-events-none">
                                <h5 className="text-indigo-400 font-black text-[10px] uppercase mb-2 tracking-widest">{strategy.mode === 'paid' ? 'Leilão' : 'Conexão'}: {strategy.niche}</h5>
                                <div className="space-y-3">
                                    <div className="border-l-2 border-indigo-500 pl-3">
                                        <p className="text-[10px] text-white font-bold mb-0.5">{strategy.mode === 'paid' ? 'CPC Sob Controle' : 'Público Quente'}</p>
                                        <p className="text-[9px] text-slate-400 font-medium">
                                            {strategy.mode === 'paid'
                                                ? `Visitante barato no nicho de **${strategy.niche}**.`
                                                : `Pessoas estão reagindo e salvando seus posts de **${strategy.niche}**.`}
                                        </p>
                                    </div>
                                </div>
                                <div className="absolute w-2 h-2 bg-slate-800 border-r border-b border-slate-700 rotate-45 left-4 -bottom-1"></div>
                            </div>

                            <span className="text-[9px] text-indigo-300 leading-tight mb-2">
                                {strategy.mode === 'paid' ? 'Quanto você paga por cada novo interessado que chega.' : 'A % de pessoas que não apenas viram, mas interagiram.'}
                            </span>
                        </div>
                        <input
                            type="text"
                            placeholder={strategy.mode === 'paid' ? "R$ 0,00" : "0,00%"}
                            className="w-full bg-white/10 border border-white/20 p-4 rounded-xl outline-none focus:border-indigo-400 transition-all text-white font-black"
                            value={strategy.mode === 'paid' ? diagMetrics.cpc : diagMetrics.engagement}
                            onChange={e => setDiagMetrics({
                                ...diagMetrics,
                                [strategy.mode === 'paid' ? 'cpc' : 'engagement']: strategy.mode === 'paid' ? formatBRL(e.target.value) : formatPercent(e.target.value)
                            })}
                        />
                    </div>

                    {/* Linha 3: Conversões (Ambos) */}
                    <div className="space-y-3 group/item">
                        <div className="flex flex-col relative">
                            <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1.5 cursor-help">
                                {strategy.mode === 'paid' ? 'Resultados (Conversões)' : 'Cliques / Conversões'}
                                <span className="w-3.5 h-3.5 rounded-full border border-slate-600 flex items-center justify-center text-[8px] opacity-50 group-hover/item:opacity-100 transition-opacity">?</span>
                            </label>

                            <div className="absolute right-0 bottom-full mb-2 w-64 bg-slate-800 border border-slate-700 p-4 rounded-2xl shadow-2xl opacity-0 invisible group-hover/item:opacity-100 group-hover/item:visible transition-all z-20 pointer-events-none">
                                <h5 className="text-indigo-400 font-black text-[10px] uppercase mb-2 tracking-widest">Conversão: {strategy.niche}</h5>
                                <div className="space-y-3">
                                    <div className="border-l-2 border-indigo-500 pl-3">
                                        <p className="text-[10px] text-white font-bold mb-0.5">Vendas ou Leads</p>
                                        <p className="text-[9px] text-slate-400 font-medium">Quantos fecharam negócio em **${strategy.niche}** através deste canal.</p>
                                    </div>
                                </div>
                                <div className="absolute w-2 h-2 bg-slate-800 border-r border-b border-slate-700 rotate-45 right-4 -bottom-1"></div>
                            </div>

                            <span className="text-[9px] text-indigo-300 leading-tight mb-2">O dado final: Vendas feitas ou contatos recebidos.</span>
                        </div>
                        <input
                            type="text"
                            placeholder="0"
                            className="w-full bg-white/10 border border-white/20 p-4 rounded-xl outline-none focus:border-indigo-400 transition-all text-white font-black"
                            value={diagMetrics.conversions}
                            onChange={e => setDiagMetrics({ ...diagMetrics, conversions: formatNumber(e.target.value) })}
                        />
                    </div>

                    {/* Linha 4: Investimento (Pago) ou CTR Orgânico (Orgânico) */}
                    <div className="space-y-3 group/item">
                        <div className="flex flex-col relative">
                            <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1.5 cursor-help">
                                {strategy.mode === 'paid' ? 'Dinheiro Investido' : 'CTR Orgânico'}
                                <span className="w-3.5 h-3.5 rounded-full border border-slate-600 flex items-center justify-center text-[8px] opacity-50 group-hover/item:opacity-100 transition-opacity">?</span>
                            </label>

                            <div className="absolute right-0 bottom-full mb-2 w-64 bg-slate-800 border border-slate-700 p-4 rounded-2xl shadow-2xl opacity-0 invisible group-hover/item:opacity-100 group-hover/item:visible transition-all z-20 pointer-events-none">
                                <h5 className="text-indigo-400 font-black text-[10px] uppercase mb-2 tracking-widest">{strategy.mode === 'paid' ? 'Investimento' : 'Eficiência'}: {strategy.niche}</h5>
                                <div className="space-y-3">
                                    <div className="border-l-2 border-indigo-500 pl-3">
                                        <p className="text-[10px] text-white font-bold mb-0.5">{strategy.mode === 'paid' ? 'Total Gasto' : 'Cliques na Bio/Link'}</p>
                                        <p className="text-[9px] text-slate-400 font-medium">
                                            {strategy.mode === 'paid'
                                                ? `A soma injetada na plataforma.`
                                                : `Quantas pessoas clicaram no seu link de **${strategy.niche}** espontaneamente.`}
                                        </p>
                                    </div>
                                </div>
                                <div className="absolute w-2 h-2 bg-slate-800 border-r border-b border-slate-700 rotate-45 right-4 -bottom-1"></div>
                            </div>

                            <span className="text-[9px] text-indigo-300 leading-tight mb-2">
                                {strategy.mode === 'paid' ? 'O valor total que você injetou no período.' : 'A % de pessoas que clicaram no link após ver o post.'}
                            </span>
                        </div>
                        <input
                            type="text"
                            placeholder={strategy.mode === 'paid' ? "R$ 0,00" : "0,00%"}
                            className="w-full bg-white/10 border border-white/20 p-4 rounded-xl outline-none focus:border-indigo-400 transition-all text-white font-black"
                            value={strategy.mode === 'paid' ? diagMetrics.spend : diagMetrics.ctr}
                            onChange={e => setDiagMetrics({
                                ...diagMetrics,
                                [strategy.mode === 'paid' ? 'spend' : 'ctr']: strategy.mode === 'paid' ? formatBRL(e.target.value) : formatPercent(e.target.value)
                            })}
                        />
                    </div>
                </div>

                {diagResult && (
                    <div className="bg-white/5 border border-indigo-500/30 p-8 rounded-3xl mb-8 animate-in slide-in-from-top-4 duration-500 print:bg-slate-50 print:border-slate-200 print:p-6 print:mb-0">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-2 h-6 bg-indigo-500 rounded-full"></div>
                            <h4 className="font-black text-indigo-400 uppercase text-xs tracking-[0.2em] print:text-indigo-600">Análise Crítica do Consultor IA</h4>
                        </div>
                        <div
                            className="markdown-content text-slate-200 print:text-slate-800"
                            dangerouslySetInnerHTML={{ __html: getMarkdownHtml(diagResult) }}
                        />
                    </div>
                )}

                <button
                    onClick={handleRunDiagnosis}
                    disabled={isDiagnosing}
                    className="w-full bg-indigo-500 hover:bg-indigo-400 py-5 rounded-2xl font-black uppercase text-sm tracking-widest transition-all disabled:opacity-30 shadow-lg shadow-indigo-950 flex items-center justify-center gap-3 print:hidden"
                >
                    {isDiagnosing ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            Cruzando dados e gerando insights...
                        </>
                    ) : "Gerar Raio-X de Performance"}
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
