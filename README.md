# AI Printer

An autonomous AI printer that generates continuous narrative content and prints it to your physical printer.

## Features

- 🤖 **Autonomous Operation**: LLM generates continuous content without user intervention
- 🔄 **Persistent Memory**: All interactions stored in SQLite database
- ⏰ **Random Intervals**: Prints every 1-5 minutes randomly
- 📄 **Smart Formatting**: Text automatically wraps and centers on the page
- 🔄 **Text Rotation**: 180° rotation ensures pages come out right-side up

## Setup

1. **Install dependencies**:
```bash
npm install
```

2. **Create `.env` file** in the project root:
```env
OPENROUTER_API_KEY=your_openrouter_api_key_here
DEFAULT_MODEL=meta-llama/llama-3.1-70b-instruct
```

3. **Configure your printer** (macOS):
Make sure you have a default printer configured. Test with:
```bash
npm run print
```

## Usage

Start the AI printer:
```bash
npm start
```

The printer will:
1. Initialize the database
2. Generate content using the LLM
3. Print the content to your default printer
4. Wait 1-5 minutes randomly
5. Repeat forever (press Ctrl+C to stop)

## Configuration

Edit `src/config.ts` to customize:
- **Print intervals**: Adjust `minIntervalMinutes` and `maxIntervalMinutes`
- **Model**: Change `DEFAULT_MODEL` in `.env`

Edit `src/prompts.ts` to change:
- **System prompt**: The printer's core instructions
- **User prompt**: The trigger message sent each cycle

## How It Works

The AI printer follows this cycle:

1. **Load History**: Retrieves all previous messages from the SQLite database
2. **Generate**: Sends full conversation history + system prompt to the LLM
3. **Save Response**: Stores the LLM's generated content as an assistant message
4. **Create PDF**: Generates a PDF with the content (rotated 180° for correct orientation)
5. **Print**: Sends the PDF to your default printer using `lp` command
6. **Confirm**: Saves "[SYSTEM] Message printed" as a user message
7. **Wait**: Sleeps for 1-5 minutes randomly, then repeats

## File Structure

```
printer/
├── src/
│   ├── main.ts       # Main loop orchestration
│   ├── llm.ts        # OpenRouter integration
│   ├── db.ts         # SQLite database
│   ├── printer.ts    # PDF generation + printing
│   ├── prompts.ts    # System/user prompts
│   ├── config.ts     # Configuration
│   └── types.ts      # Type definitions
├── printer.db        # SQLite database (auto-created)
├── .env             # API keys (create this!)
└── package.json
```

## Notes

- The database grows continuously - each print adds 2 messages (assistant + user confirmation)
- All messages are loaded as context for each LLM call, creating a continuous story
- Pages print upside down? The 180° rotation should fix this, but if not, adjust the rotation in `src/printer.ts`
- To reset the story, delete `printer.db`

## Troubleshooting

**No printer found**: Make sure you have a default printer configured in macOS System Preferences

**API errors**: Verify your `OPENROUTER_API_KEY` in `.env` is correct

**Upside down prints**: The code includes 180° rotation. If pages still print upside down, try removing the rotation in `src/printer.ts`
