import PDFDocument from 'pdfkit';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import os from 'os';
import path from 'path';

const execAsync = promisify(exec);

/**
 * Create a PDF with 'Hello' text on US Letter size paper.
 */
async function createHelloPdf(): Promise<string> {
  const tempDir = os.tmpdir();
  const pdfPath = path.join(tempDir, `hello-${Date.now()}.pdf`);

  return new Promise((resolve, reject) => {
    try {
      // Create PDF document with US Letter size (8.5 x 11 inches = 612 x 792 points)
      const doc = new PDFDocument({
        size: 'LETTER',
        margin: 0
      });

      // Pipe to file
      const writeStream = fs.createWriteStream(pdfPath);
      doc.pipe(writeStream);

      // Set font and size
      doc.fontSize(48);

      // Calculate center position
      const pageWidth = 612; // US Letter width in points
      const pageHeight = 792; // US Letter height in points
      const text = 'Hello';
      const textWidth = doc.widthOfString(text);
      const x = (pageWidth - textWidth) / 2;
      const y = pageHeight / 2;

      // Draw "Hello" in the center
      doc.text(text, x, y);

      // Finalize PDF
      doc.end();

      writeStream.on('finish', () => {
        console.log(`PDF created at: ${pdfPath}`);
        resolve(pdfPath);
      });

      writeStream.on('error', reject);
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Print PDF to default wireless printer using macOS lp command.
 */
async function printPdf(pdfPath: string): Promise<boolean> {
  try {
    console.log(`Printing PDF: ${pdfPath}`);
    const { stdout, stderr } = await execAsync(`lp "${pdfPath}"`);
    
    console.log('Print job submitted successfully!');
    if (stdout) {
      console.log(`Output: ${stdout.trim()}`);
    }
    if (stderr) {
      console.error(`Error output: ${stderr.trim()}`);
    }
    return true;
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Error printing: ${error.message}`);
    }
    return false;
  }
}

/**
 * Clean up temporary PDF file.
 */
async function cleanupPdf(pdfPath: string): Promise<void> {
  try {
    await fs.promises.unlink(pdfPath);
    console.log('Temporary PDF cleaned up.');
  } catch (error) {
    if (error instanceof Error) {
      console.warn(`Warning: Could not delete temporary file ${pdfPath}: ${error.message}`);
    }
  }
}

/**
 * Main function to create, print, and cleanup PDF.
 */
async function main(): Promise<void> {
  try {
    console.log("Creating PDF with 'Hello' text...");
    const pdfPath = await createHelloPdf();

    console.log('Sending to printer...');
    const success = await printPdf(pdfPath);

    await cleanupPdf(pdfPath);

    if (success) {
      console.log('Done! Your document should be printing now.');
    } else {
      console.log('Failed to print document.');
      process.exit(1);
    }
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Error: ${error.message}`);
    }
    process.exit(1);
  }
}

main();

