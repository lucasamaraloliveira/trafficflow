
export interface UserInput {
    niche: string;
    goal: string;
    budget: string;
    audience: string;
    platform: 'meta' | 'google' | 'tiktok' | 'automatic';
    experience: 'beginner' | 'intermediate' | 'expert';
}

export interface StrategyStep {
    title: string;
    description: string;
    actionItems: string[];
}

export interface TrafficStrategy {
    id?: string;
    createdAt?: string;
    overview: string;
    recommendedPlatform: string;
    campaignStructure: {
        level: string;
        details: string;
    }[];
    creativesIdeas: string[];
    kpisToWatch: string[];
    nextSteps: StrategyStep[];
    adCopy?: string;
}

export interface CampaignMetrics {
    ctr: string;
    cpc: string;
    conversions: string;
    spend: string;
}

