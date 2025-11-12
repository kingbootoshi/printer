import dotenv from 'dotenv';

dotenv.config();

export const config = {
  openRouterApiKey: process.env.OPENROUTER_API_KEY || '',
  defaultModel: process.env.DEFAULT_MODEL || 'meta-llama/llama-3.1-70b-instruct',
  minIntervalMinutes: 0.5,
  maxIntervalMinutes: 0.5,
};

