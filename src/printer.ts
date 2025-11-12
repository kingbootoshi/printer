import PDFDocument from 'pdfkit';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import os from 'os';
import path from 'path';

const execAsync = promisify(exec);

export async function createPdf(content: string): Promise<string> {
  const tempDir = os.tmpdir();
  const pdfPath = path.join(tempDir, `printer-${Date.now()}.pdf`);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'LETTER',
      margin: 72,
    });

    const writeStream = fs.createWriteStream(pdfPath);
    doc.pipe(writeStream);

    const pageWidth = 612;
    const pageHeight = 792;
    const margin = 72;
    const maxWidth = pageWidth - margin * 2;
    const maxHeight = pageHeight - margin * 2;

    doc.save();

    doc.rotate(180, { origin: [pageWidth / 2, pageHeight / 2] });

    let fontSize = 16;
    let textHeight = 0;
    
    while (fontSize > 6) {
      doc.fontSize(fontSize);
      textHeight = doc.heightOfString(content, {
        width: maxWidth,
        align: 'center',
      });
      
      if (textHeight <= maxHeight) {
        break;
      }
      
      fontSize -= 0.5;
    }

    const x = margin;
    const y = margin + (maxHeight - textHeight) / 2;

    doc.text(content, x, y, {
      width: maxWidth,
      align: 'center',
    });

    doc.restore();

    doc.end();

    writeStream.on('finish', () => {
      console.log(`PDF created: ${pdfPath}`);
      resolve(pdfPath);
    });

    writeStream.on('error', reject);
  });
}

export async function printPdf(pdfPath: string): Promise<void> {
  console.log(`Printing: ${pdfPath}`);
  const { stdout, stderr } = await execAsync(`lp "${pdfPath}"`);
  
  console.log('Print job submitted!');
  if (stdout) {
    console.log(`Output: ${stdout.trim()}`);
  }
  if (stderr) {
    console.error(`Error output: ${stderr.trim()}`);
  }
}

export async function cleanupPdf(pdfPath: string): Promise<void> {
  await fs.promises.unlink(pdfPath);
  console.log('Temporary PDF cleaned up');
}

