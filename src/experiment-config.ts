import dotenv from 'dotenv';

dotenv.config();

export const experimentConfig = {
  openRouterApiKey: process.env.OPENROUTER_API_KEY || '',
  openpipeApiKey: process.env.OPENPIPE_API_KEY || '',
  defaultModel: process.env.DEFAULT_MODEL || 'meta-llama/llama-3.1-70b-instruct',
  minIntervalMinutes: 0.1,
  maxIntervalMinutes: 0.1,
};
