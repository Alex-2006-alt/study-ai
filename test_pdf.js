import * as pdfParse from 'pdf-parse/node';
console.log('Type:', typeof pdfParse);
console.log('Keys:', Object.keys(pdfParse));
if (typeof pdfParse.PDFParse === 'function') {
  console.log('PDFParse is a function');
}
