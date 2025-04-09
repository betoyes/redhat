declare module 'pdfkit' {
  import { EventEmitter } from 'events';
  
  class PDFDocument extends EventEmitter {
    y: number;
    constructor(options?: any);
    addPage(options?: any): this;
    text(text: string, x?: number | any, y?: number | any, options?: any): this;
    list(items: string[], options?: any): this;
    fillColor(color: string): this;
    fontSize(size: number): this;
    font(font: string): this;
    image(src: string, x?: number, y?: number, options?: any): this;
    moveDown(lines?: number): this;
    circle(x: number, y: number, radius: number): this;
    rect(x: number, y: number, w: number, h: number): this;
    fill(color?: string): this;
    lineTo(x: number, y: number): this;
    lineWidth(width: number): this;
    moveTo(x: number, y: number): this;
    stroke(color?: string): this;
    lineJoin(join: string): this;
    lineCap(cap: string): this;
    dash(length: number, options?: any): this;
    undash(): this;
    clip(): this;
    save(): this;
    restore(): this;
    path(path: string): this;
    end(): this;
    pipe(destination: any): any;
    addContent(content: string): this;
    scale(xFactor: number, yFactor?: number, options?: any): this;
    translate(x: number, y: number): this;
    rotate(angle: number, options?: any): this;
    on(event: 'data', callback: (chunk: any) => void): this;
    on(event: 'end', callback: () => void): this;
    on(event: string, callback: Function): this;
  }
  
  export default PDFDocument;
}

declare module 'blob-stream' {
  interface BlobStream {
    on(event: string, callback: Function): this;
    pipe(destination: any): any;
    end(): void;
  }
  
  function blobStream(): BlobStream;
  export default blobStream;
}