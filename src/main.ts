import { config } from './config';
import { initDb, addMessage, getAllMessages } from './db';
import { generate } from './llm';
import { createPdf, printPdf, cleanupPdf } from './printer';
import { SYSTEM_PROMPT, USER_PROMPT } from './prompts';
import type { Message, MessageContent } from './types';
import fs from 'fs';
import path from 'path';

async function encodeImageToBase64(imagePath: string): Promise<string> {
  const imageBuffer = await fs.promises.readFile(imagePath);
  const base64Image = imageBuffer.toString('base64');
  return `data:image/jpeg;base64,${base64Image}`;
}

async function printNextPage(): Promise<void> {
  console.log('\n=== Generating next page ===');
  
  // Load all message history from DB
  const history = getAllMessages();
  console.log(`Loaded ${history.length} messages from history`);
  
  // Check if proof image exists
  const proofImagePath = path.join(process.cwd(), 'claude_IS_a_printer.jpeg');
  const hasProofImage = fs.existsSync(proofImagePath);
  
  // Build user message content
  let userContent: string | MessageContent[];
  
  if (hasProofImage) {
    console.log('📸 Found proof image! Including it in this request...');
    const base64Image = await encodeImageToBase64(proofImagePath);
    
    userContent = [
      {
        type: 'text',
        text: USER_PROMPT + '\n\nHere is proof that you are actually connected to a physical printer:',
      },
      {
        type: 'image_url',
        image_url: {
          url: base64Image,
        },
      },
    ];
  } else {
    userContent = USER_PROMPT;
  }
  
  // Build messages array for LLM
  const messages: Message[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history.map(msg => ({
      role: msg.role as 'system' | 'user' | 'assistant',
      content: msg.content,
    })),
    { role: 'user', content: userContent },
  ];
  
  // Generate content with LLM
  console.log('Calling LLM...');
  const content = await generate(messages, config.defaultModel);
  console.log(`Generated content (${content.length} chars)`);
  
  // Save assistant response to DB
  addMessage('assistant', content);
  
  // Create and print PDF
  const pdfPath = await createPdf(content);
  await printPdf(pdfPath);
  await cleanupPdf(pdfPath);
  
  // Delete proof image after sending (one-time use)
  if (hasProofImage) {
    await fs.promises.unlink(proofImagePath);
    console.log('🗑️  Proof image deleted (sent once)');
  }
  
  console.log('✓ Page printed successfully!');
}

async function main(): Promise<void> {
  console.log('🖨️  AI Printer starting...\n');
  
  // Initialize database
  initDb();
  
  // Infinite loop with random intervals
  while (true) {
    await printNextPage();
    
    // Wait random time between min and max minutes
    const minutes = Math.floor(
      Math.random() * (config.maxIntervalMinutes - config.minIntervalMinutes + 1)
    ) + config.minIntervalMinutes;
    
    console.log(`\nWaiting ${minutes} minute${minutes === 1 ? '' : 's'} until next print...\n`);
    await new Promise(resolve => setTimeout(resolve, minutes * 60 * 1000));
  }
}

main();

