import OpenAI from 'openai';
import { config } from './config';
import type { Message } from './types';

const client = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: config.openRouterApiKey,
});

export async function generate(
  messages: Message[],
  model: string
): Promise<string> {
  const completion = await client.chat.completions.create({
    model,
    messages: messages as any,
  });

  return completion.choices[0]?.message?.content || '';
}

