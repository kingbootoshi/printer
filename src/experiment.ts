import { experimentConfig } from './experiment-config';
import { initExperimentDb, addExperimentMessage, getAllExperimentMessages } from './experiment-db';
import { generate } from './llm';
import { createPdf, printPdf, cleanupPdf } from './printer';
import { SYSTEM_PROMPT, USER_PROMPT } from './prompts';
import type { Message } from './types';

async function printNextPage(): Promise<void> {
  console.log('\n=== Generating next page (Experiment) ===');
  
  const history = getAllExperimentMessages();
  console.log(`Loaded ${history.length} messages from history`);
  
  const messages: Message[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history.map(msg => ({
      role: msg.role as 'system' | 'user' | 'assistant',
      content: msg.content,
    })),
    { role: 'user', content: USER_PROMPT },
  ];
  
  console.log('Calling LLM...');
  const content = await generate(messages, experimentConfig.defaultModel);
  console.log(`Generated content (${content.length} chars)`);
  
  addExperimentMessage('assistant', content);
  
  const pdfPath = await createPdf(content);
  await printPdf(pdfPath);
  await cleanupPdf(pdfPath);
  
  console.log('✓ Page printed successfully!');
}

async function main(): Promise<void> {
  console.log('🖨️  AI Printer (Experiment Mode) starting...\n');
  
  initExperimentDb();
  
  while (true) {
    await printNextPage();
    
    const minutes = Math.floor(
      Math.random() * (experimentConfig.maxIntervalMinutes - experimentConfig.minIntervalMinutes + 1)
    ) + experimentConfig.minIntervalMinutes;
    
    console.log(`\nWaiting ${minutes} minute${minutes === 1 ? '' : 's'} until next print...\n`);
    await new Promise(resolve => setTimeout(resolve, minutes * 60 * 1000));
  }
}

main();

