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
        experience: 'beginner'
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
            title: "Sobre o seu Negócio",
            description: "O que você vende ou qual serviço presta?",
            field: "niche",
            placeholder: "Ex: Loja de roupas femininas, Consultoria de TI...",
            type: "text"
        },
        {
            title: "Seu Objetivo",
            description: "O que você quer alcançar com esses anúncios?",
            field: "goal",
            placeholder: "Ex: Vender mais pelo site, receber mensagens...",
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
            title: "Orçamento",
            description: "Quanto pretende investir por mês?",
            field: "budget",
            placeholder: "Ex: R$ 1.500,00 por mês...",
            type: "text"
        },
        {
            title: "Plataforma e Experiência",
            description: "Onde prefere anunciar e qual seu nível?",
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
                {steps[currentStep].type === 'text' && (
                    <input
                        type="text"
                        className="w-full p-4 bg-white border-2 border-slate-300 rounded-2xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-base text-slate-900 placeholder-slate-400 shadow-sm font-medium"
                        placeholder={steps[currentStep].placeholder}
                        value={(formData as any)[steps[currentStep].field]}
                        onChange={(e) => {
                            const value = steps[currentStep].field === 'budget'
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
                            <label className="block text-[10px] font-bold text-slate-700 mb-2 uppercase tracking-wide">Plataforma Preferida</label>
                            <div className="grid grid-cols-2 gap-2 sm:gap-3">
                                {['automatic', 'meta', 'google', 'tiktok'].map((p) => (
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
