
import { GoogleGenAI, Type } from "@google/genai";
import { UserInput, TrafficStrategy, CampaignMetrics } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY || '' });

export const generateTrafficStrategy = async (input: UserInput): Promise<TrafficStrategy> => {
    const ai = getAI();

    const prompt = `
    Aja como um Especialista Sênior em Tráfego Pago. 
    Crie um plano estratégico detalhado e intuitivo para:
    Nicho: ${input.niche}
    Objetivo: ${input.goal}
    Público: ${input.audience}
    Plataforma: ${input.platform}
    Experiência: ${input.experience}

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

    return JSON.parse(response.text || '{}') as TrafficStrategy;
};



export const diagnoseMetrics = async (niche: string, metrics: CampaignMetrics): Promise<string> => {
    const ai = getAI();
    const prompt = `
    Aja como um Consultor Sênior de Tráfego Direcionado a Dados (Data-Driven). 
    Analise estes dados de performance para o nicho de: **${niche}**

    **Métricas Atuais:**
    - Investimento Total: ${metrics.spend}
    - CTR (Taxa de Clique): ${metrics.ctr}
    - CPC (Custo por Clique): ${metrics.cpc}
    - Conversões: ${metrics.conversions}

    **Sua Missão:**
    1. Calcule o ROAS Estimado ou Custo por Aquisição (CPA) se possível.
    2. Identifique "furos" no funil (Ex: CTR alto com CPC alto, ou muitas conversões mas ROI possivelmente baixo).
    3. Dê um diagnóstico brutalmente honesto: O tráfego está saudável ou o usuário está jogando dinheiro fora?
    4. Projete o que deve ser feito nos próximos 7 dias para melhorar os resultados.

    **Regras de Formatação:**
    - Use # para o Título (Ex: Diagnóstico de Performance)
    - Use ## para seções (Análise Crítica, Próximos Passos)
    - Use tabelas Markdown se ajudar na visualização de cálculos.
    - Destaque termos técnicos em **negrito**.
    
    O tom deve ser de um mentor sênior e direto ao ponto. Fale em Português do Brasil.
  `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return response.text || '';
};
