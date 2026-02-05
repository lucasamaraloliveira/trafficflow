"use client";

import React, { useState } from 'react';
import { UserInput } from '../types';

interface StepWizardProps {
    onComplete: (data: UserInput) => void;
    isLoading: boolean;
}

const StepWizard: React.FC<StepWizardProps> = ({ onComplete, isLoading }) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [formData, setFormData] = useState<UserInput>({
        niche: '',
        goal: '',
        budget: '',
        audience: '',
        platform: 'automatic',
        experience: 'beginner',
        mode: 'paid'
    });

    const formatBRL = (value: string) => {
        const cleanValue = value.replace(/\D/g, "");
        if (!cleanValue) return "";
        const numberValue = (Number(cleanValue) / 100).toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });
        return numberValue;
    };

    const steps = [
        {
            title: "Escolha seu Caminho",
            description: "Você quer focar em anúncios pagos ou crescimento orgânico?",
            field: "mode",
            type: "mode-select"
        },
        {
            title: "Sobre o seu Negócio",
            description: "O que você vende ou qual serviço presta?",
            field: "niche",
            placeholder: "Ex: Loja de roupas femininas, Consultoria de TI...",
            type: "text"
        },
        {
            title: "Seu Objetivo",
            description: formData.mode === 'paid' ? "O que você quer alcançar com esses anúncios?" : "O que você quer alcançar com seu conteúdo?",
            field: "goal",
            placeholder: formData.mode === 'paid' ? "Ex: Vender mais pelo site, receber mensagens..." : "Ex: Ganhar seguidores, autoridade, tráfego SEO...",
            type: "text"
        },
        {
            title: "Público-Alvo",
            description: "Para quem você quer aparecer?",
            field: "audience",
            placeholder: "Ex: Mulheres de 25-45 anos interessadas em moda...",
            type: "textarea"
        },
        {
            title: formData.mode === 'paid' ? "Orçamento Mensal" : "Recursos e Tempo",
            description: formData.mode === 'paid' ? "Quanto pretende investir por mês em anúncios?" : "Quanto tempo ou quanto pretende investir em produção?",
            field: "budget",
            placeholder: formData.mode === 'paid' ? "Ex: R$ 1.500,00 por mês..." : "Ex: 4 horas por dia, R$ 500 em editores...",
            type: "text"
        },
        {
            title: "Canais e Experiência",
            description: formData.mode === 'paid' ? "Onde prefere anunciar e qual seu nível?" : "Quais canais pretende focar e qual sua experiência?",
            field: "misc",
            type: "custom"
        }
    ];

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            onComplete(formData);
        }
    };

    const handleBack = () => {
        if (currentStep > 0) setCurrentStep(currentStep - 1);
    };

    const progress = ((currentStep + 1) / steps.length) * 100;

    return (
        <div className="max-w-2xl mx-auto bg-white p-5 sm:p-8 rounded-3xl shadow-xl border border-slate-200">
            {/* Progress Bar */}
            <div className="w-full bg-slate-100 h-2 rounded-full mb-6 overflow-hidden">
                <div
                    className="bg-indigo-600 h-full transition-all duration-700 ease-in-out"
                    style={{ width: `${progress}%` }}
                />
            </div>

            <div className="mb-6">
                <span className="text-indigo-600 font-bold text-[10px] uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">Passo {currentStep + 1} de {steps.length}</span>
                <h2 className="text-xl sm:text-2xl font-extrabold mt-2 text-slate-900 leading-tight">{steps[currentStep].title}</h2>
                <p className="text-slate-500 mt-2 text-xs sm:text-sm leading-relaxed">{steps[currentStep].description}</p>
            </div>

            <div className="space-y-6">
                {steps[currentStep].type === 'mode-select' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <button
                            onClick={() => { setFormData({ ...formData, mode: 'paid' }); handleNext(); }}
                            className={`p-6 rounded-3xl border-2 text-left transition-all group ${formData.mode === 'paid' ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 hover:border-indigo-300'}`}
                        >
                            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-2xl mb-4 shadow-lg shadow-indigo-200 group-hover:scale-110 transition-transform">💰</div>
                            <h3 className="font-black text-slate-900 text-lg">Tráfego Pago</h3>
                            <p className="text-slate-500 text-xs font-medium mt-1">Anúncios no Meta, Google, TikTok. Foco em ROI rápido.</p>
                        </button>
                        <button
                            onClick={() => { setFormData({ ...formData, mode: 'organic', platform: 'instagram' }); handleNext(); }}
                            className={`p-6 rounded-3xl border-2 text-left transition-all group ${formData.mode === 'organic' ? 'border-emerald-600 bg-emerald-50' : 'border-slate-200 hover:border-emerald-300'}`}
                        >
                            <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-2xl mb-4 shadow-lg shadow-emerald-200 group-hover:scale-110 transition-transform">🌿</div>
                            <h3 className="font-black text-slate-900 text-lg">Tráfego Orgânico</h3>
                            <p className="text-slate-500 text-xs font-medium mt-1">SEO, Instagram, YouTube, Viralização. Foco em longo prazo.</p>
                        </button>
                    </div>
                )}

                {steps[currentStep].type === 'text' && (
                    <input
                        type="text"
                        className="w-full p-4 bg-white border-2 border-slate-300 rounded-2xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-base text-slate-900 placeholder-slate-400 shadow-sm font-medium"
                        placeholder={steps[currentStep].placeholder}
                        value={(formData as any)[steps[currentStep].field]}
                        onChange={(e) => {
                            const value = steps[currentStep].field === 'budget' && formData.mode === 'paid'
                                ? formatBRL(e.target.value)
                                : e.target.value;
                            setFormData({ ...formData, [steps[currentStep].field]: value });
                        }}
                        onKeyPress={(e) => e.key === 'Enter' && handleNext()}
                    />
                )}

                {steps[currentStep].type === 'textarea' && (
                    <textarea
                        rows={3}
                        className="w-full p-4 bg-white border-2 border-slate-300 rounded-2xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-base text-slate-900 placeholder-slate-400 shadow-sm font-medium"
                        placeholder={steps[currentStep].placeholder}
                        value={(formData as any)[steps[currentStep].field]}
                        onChange={(e) => setFormData({ ...formData, [steps[currentStep].field]: e.target.value })}
                    />
                )}

                {steps[currentStep].type === 'custom' && (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-[10px] font-bold text-slate-700 mb-2 uppercase tracking-wide">{formData.mode === 'paid' ? 'Plataforma Preferida' : 'Canal de Foco'}</label>
                            <div className="grid grid-cols-2 gap-2 sm:gap-3">
                                {(formData.mode === 'paid' ? ['automatic', 'meta', 'google', 'tiktok'] : ['instagram', 'youtube', 'tiktok', 'seo']).map((p) => (
                                    <button
                                        key={p}
                                        onClick={() => setFormData({ ...formData, platform: p as any })}
                                        className={`p-4 rounded-xl border-2 text-sm font-bold capitalize transition-all ${formData.platform === p
                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg scale-[1.02]'
                                            : 'bg-white text-slate-600 border-slate-300 hover:border-indigo-300'
                                            }`}
                                    >
                                        {p === 'automatic' ? '🤖 Automático' : p}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-slate-700 mb-2 uppercase tracking-wide">Nível de Conhecimento</label>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {['beginner', 'intermediate', 'expert'].map((exp) => (
                                    <button
                                        key={exp}
                                        onClick={() => setFormData({ ...formData, experience: exp as any })}
                                        className={`p-4 rounded-xl border-2 text-sm font-bold capitalize transition-all ${formData.experience === exp
                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg scale-[1.02]'
                                            : 'bg-white text-slate-600 border-slate-300 hover:border-indigo-300'
                                            }`}
                                    >
                                        {exp === 'beginner' ? 'Iniciante' : exp === 'intermediate' ? 'Intermediário' : 'Expert'}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between mt-8 gap-3">
                <button
                    onClick={handleBack}
                    disabled={currentStep === 0 || isLoading}
                    className={`w-full sm:w-auto px-8 py-4 rounded-2xl font-bold transition-all ${currentStep === 0 || isLoading ? 'text-slate-300 cursor-not-allowed' : 'text-slate-600 hover:bg-slate-100'
                        }`}
                >
                    ← Voltar
                </button>
                <button
                    onClick={handleNext}
                    disabled={isLoading || (!(formData as any)[steps[currentStep].field] && steps[currentStep].type !== 'custom')}
                    className="w-full sm:w-auto bg-indigo-600 text-white px-10 py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-lg"
                >
                    {isLoading ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Analisando...
                        </>
                    ) : (
                        currentStep === steps.length - 1 ? 'Gerar Plano Mestre' : 'Próximo Passo'
                    )}
                </button>
            </div>
        </div>
    );
};

export default StepWizard;
