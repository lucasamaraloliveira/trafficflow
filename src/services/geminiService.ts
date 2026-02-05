
import { GoogleGenAI, Type } from "@google/genai";
import { UserInput, TrafficStrategy, CampaignMetrics } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY || '' });

export const generateTrafficStrategy = async (input: UserInput): Promise<TrafficStrategy> => {
    const ai = getAI();

    const persona = input.mode === 'paid'
        ? 'Especialista Sênior em Tráfego Pago'
        : 'Estrategista Sênior em Tráfego Orgânico e SEO';

    const prompt = `
    Aja como um ${persona}. 
    Crie um plano estratégico detalhado e intuitivo para:
    Modo: ${input.mode === 'paid' ? 'Tráfego Pago (Ads)' : 'Tráfego Orgânico (Conteúdo/SEO)'}
    Nicho: ${input.niche}
    Objetivo: ${input.goal}
    Público: ${input.audience}
    Plataforma: ${input.platform}
    Experiência: ${input.experience}
    ${input.mode === 'paid' ? `Orçamento: ${input.budget}` : `Recursos/Frequência: ${input.budget}`}

    Retorne um JSON seguindo estritamente o schema fornecido. Seja didático mas profissional.
  `;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    overview: { type: Type.STRING },
                    recommendedPlatform: { type: Type.STRING },
                    campaignStructure: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                level: { type: Type.STRING },
                                details: { type: Type.STRING }
                            },
                            required: ["level", "details"]
                        }
                    },
                    creativesIdeas: { type: Type.ARRAY, items: { type: Type.STRING } },
                    kpisToWatch: { type: Type.ARRAY, items: { type: Type.STRING } },
                    nextSteps: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                title: { type: Type.STRING },
                                description: { type: Type.STRING },
                                actionItems: { type: Type.ARRAY, items: { type: Type.STRING } }
                            },
                            required: ["title", "description", "actionItems"]
                        }
                    },
                    adCopy: { type: Type.STRING }
                },
                required: ["overview", "recommendedPlatform", "campaignStructure", "creativesIdeas", "kpisToWatch", "nextSteps", "adCopy"]
            }
        }
    });

    const result = JSON.parse(response.text || '{}');
    return { ...result, mode: input.mode } as TrafficStrategy;
};



export const diagnoseMetrics = async (niche: string, metrics: CampaignMetrics, mode: 'paid' | 'organic' = 'paid'): Promise<string> => {
    const ai = getAI();

    const persona = mode === 'paid'
        ? 'Gestor de Tráfego de Elite focado em Lucratividade Máxima'
        : 'Estrategista de Growth Orgânico focado em Viralização e Retenção';

    const metricDetails = mode === 'paid'
        ? `- Investimento Total: ${metrics.spend}
    - CTR (Taxa de Clique): ${metrics.ctr}
    - CPC (Custo por Clique): ${metrics.cpc}
    - Conversões: ${metrics.conversions}`
        : `- Alcance Total: ${metrics.reach}
    - Taxa de Engajamento: ${metrics.engagement}
    - CTR Orgânico: ${metrics.ctr}
    - Conversões Orgânicas: ${metrics.conversions}`;

    const mission = mode === 'paid'
        ? `1. Interprete os números: O que eles dizem sobre a oferta e os anúncios?
    2. Identifique onde está "vazando dinheiro" e qual o maior gargalo atual.
    3. Calcule o ROAS ou CPA se os dados permitirem e dê um parecer real: Escalar, Ajustar ou Parar?
    4. Projete um plano de 7 dias para virar o jogo ou potencializar o lucro.`
        : `1. Analise a saúde do seu conteúdo: O alcance está proporcional ao engajamento?
    2. Identifique por que o público não está convertendo: Problema na mensagem ou na CTA?
    3. Dê um parecer real: O conteúdo tem potencial viral ou está estagnado?
    4. Projete um plano de 7 dias de pautas e melhorias para destravar o crescimento orgânico.`;

    const prompt = `
    Aja como um ${persona}. 
    Analise estes dados de performance ${mode === 'paid' ? 'PAGOS' : 'ORGÂNICOS'} para o nicho de: **${niche}**

    **Métricas Atuais:**
    ${metricDetails}

    **Sua Missão:**
    ${mission}

    **Regras de Formatação (Obrigatórias):**
    - Use # para o Título principal: **Raio-X de Performance ${mode === 'paid' ? 'Paga' : 'Orgânica'}**
    - Use ## para seções (Visão Geral, Pontos de Atenção, Plano de Ação)
    - **IMPORTANTE**: Sempre que possível, apresente cálculos, comparativos ou métricas chave em **TABELAS MARKDOWN**. Isso é crucial para a leitura rápida.
    - Destaque termos técnicos em **negrito**.
    
    O tom deve ser direto, motivador e extremamente estratégico. Fale em Português do Brasil.
  `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return response.text || '';
};
