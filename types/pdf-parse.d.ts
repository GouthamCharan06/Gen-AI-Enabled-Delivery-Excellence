declare module 'pdf-parse' {
  import { Buffer } from 'buffer';

  interface PDFPage {
    pageIndex: number;
    text: string;
  }

  interface PDFInfo {
    numpages: number;
    numrender: number;
    info: object;
    metadata: any;
    text: string;
    version: string;
  }

  interface PDFParseOptions {
    max?: number;
    version?: string;
  }

  function pdf(dataBuffer: Buffer | Uint8Array, options?: PDFParseOptions): Promise<PDFInfo>;

  export = pdf;
}
