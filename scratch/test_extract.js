import { PDFParse } from 'pdf-parse';
import fs from 'fs';

try {
  const parser = new PDFParse({ data: Buffer.from([]) });
  console.log('Parser instantiated:', parser);
} catch (e) {
  console.error('Error instantiating PDFParse:', e);
}
