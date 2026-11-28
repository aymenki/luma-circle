export const MAX_SIZE = 25 * 1024 * 1024;
const images = ['png','jpg','jpeg','webp','bmp','gif'];
const data = ['xlsx','csv','tsv','json'];
export const extension = name => name.split('.').pop().toLowerCase();
export function targets(ext) {
  if (ext==='pdf') return ['docx','txt','png','jpg'];
  if (images.includes(ext)) return ['png','jpg','webp','pdf'].filter(x=>x!==ext&&!(x==='jpg'&&ext==='jpeg'));
  if (['docx','txt','md'].includes(ext)) return ['docx','pdf','txt','md','html'].filter(x=>x!==ext);
  if (data.includes(ext)) return ['xlsx','csv','tsv','json'].filter(x=>x!==ext);
  return [];
}
export function smartTarget(ext) {return ext==='pdf'?'docx':images.includes(ext)?(ext==='png'?'jpg':'png'):data.includes(ext)?(ext==='xlsx'?'csv':'xlsx'):ext==='docx'?'pdf':'docx';}
const escapeHTML = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const blob = (value,type) => new Blob([value],{type});
async function loadPDF(file) {
  const pdfjs=await import('pdfjs-dist/build/pdf.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc=new URL('/pdf.worker.min.mjs',location.href).href;
  const task=pdfjs.getDocument({data:await file.arrayBuffer(),cMapUrl:new URL('/cmaps/',location.href).href,cMapPacked:true,standardFontDataUrl:new URL('/standard_fonts/',location.href).href,wasmUrl:new URL('/wasm/',location.href).href,isEvalSupported:false});try{return {pdf:await task.promise,close:()=>task.destroy()};}catch(error){await task.destroy();throw error;}
}
async function imageCanvas(file) {
  const url=URL.createObjectURL(file);
  try {const img=new Image(); img.src=url; await img.decode();
    if (img.naturalWidth*img.naturalHeight>40_000_000) throw new Error('This image is too large. Use an image under 40 megapixels.');
    const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
    canvas.getContext('2d').drawImage(img,0,0);return canvas;
  }finally{URL.revokeObjectURL(url);}
}
function canvasBlob(canvas,type) {return new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error('This image could not be encoded.')),type,.94));}
async function toPDF(pages) {
  const {jsPDF}=await import('jspdf');const pdf=new jsPDF({unit:'pt',format:'a4'});
  const bytes=new Uint8Array(await (await fetch(new URL('/fonts/NotoSans-Regular.ttf',location.href))).arrayBuffer());
  let binary='';for(let i=0;i<bytes.length;i+=8192) binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
  pdf.addFileToVFS('NotoSans-Regular.ttf',btoa(binary));pdf.addFont('NotoSans-Regular.ttf','NotoSans','normal');pdf.setFont('NotoSans');pdf.setFontSize(11);
  for(let p=0;p<pages.length;p++) {if(p)pdf.addPage();let y=48;
    if (/[^\u0000-\u052f\u1e00-\u1eff\u2000-\u206f\u20a0-\u20cf\u2100-\u214f]/u.test(pages[p])) throw new Error('PDF text export supports Latin, Greek and Cyrillic scripts. Choose Word or text for this document.');
    const lines=pdf.splitTextToSize(pages[p].replaceAll('\t','    '),499);
    for(const line of lines){if(y>790){pdf.addPage();y=48;}pdf.text(line,48,y);y+=16;}
  }return pdf.output('blob');
}
async function documentOutput(pages,target) {
  if (target==='docx') {const {Document,Paragraph,TextRun,Packer}=await import('docx');
    const doc=new Document({sections:pages.map(text=>({children:text.split('\n').map(line=>new Paragraph({bidirectional:/[\u0600-\u06ff]/.test(line),children:[new TextRun({text:line,font:'Calibri',size:22,rightToLeft:/[\u0600-\u06ff]/.test(line)})],spacing:{after:100}}))}))});return Packer.toBlob(doc);
  }
  if(target==='pdf') return toPDF(pages);
  if(target==='html')return blob('<!doctype html><html lang="en"><meta charset="UTF-8"><title>Converted document</title><body><main>'+pages.map(text=>'<section><pre style="white-space:pre-wrap;font-family:system-ui">'+escapeHTML(text)+'</pre></section>').join('<hr>')+'</main></body></html>','text/html;charset=utf-8');
  return blob(pages.join('\n\n'),'text/plain;charset=utf-8');
}
async function readRows(file,ext) {
  if(ext==='xlsx') {const {default:ExcelJS}=await import('exceljs');const wb=new ExcelJS.Workbook();await wb.xlsx.load(await file.arrayBuffer());
    if(!wb.worksheets.length)throw new Error('This workbook has no worksheets.');
    const sheets=wb.worksheets.map(ws=>{const rows=[];ws.eachRow({includeEmpty:true},r=>{rows.push(Array.from({length:ws.columnCount},(_,i)=>{const v=r.getCell(i+1).value;if(v==null)return '';if(v instanceof Date)return v.toISOString();if(typeof v==='object')return v.text??v.result??v.richText?.map(t=>t.text).join('')??'';return v;}));});return {name:ws.name,rows};});return sheets;
  }
  const text=await file.text();
  if(ext==='json') {const value=JSON.parse(text);if(!Array.isArray(value))throw new Error('Use a JSON array of objects or rows.');if(!value.length)return[{name:'Sheet1',rows:[]}];
    if(value.every(Array.isArray))return[{name:'Sheet1',rows:value}];
    if(!value.every(x=>x&&typeof x==='object'&&!Array.isArray(x)))throw new Error('JSON must contain an array of objects or rows.');
    const keys=[...new Set(value.flatMap(Object.keys))];return[{name:'Sheet1',rows:[keys,...value.map(row=>keys.map(k=>typeof row[k]==='object'?JSON.stringify(row[k]):row[k]??''))]}];
  }
  const {default:Papa}=await import('papaparse');const result=Papa.parse(text.replace(/^\uFEFF/,''),{delimiter:ext==='tsv'?'\t':',',skipEmptyLines:'greedy'});
  if(result.errors.length)throw new Error('This delimited file is malformed: '+result.errors[0].message);return[{name:'Sheet1',rows:result.data}];
}
async function dataOutput(sheets,target) {
  if(target==='xlsx'){const {default:ExcelJS}=await import('exceljs');const wb=new ExcelJS.Workbook();for(const sheet of sheets){const ws=wb.addWorksheet(sheet.name);ws.addRows(sheet.rows);if(ws.rowCount){ws.getRow(1).font={bold:true};ws.columns.forEach(c=>c.width=22);}}return blob(await wb.xlsx.writeBuffer(),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');}
  if(target==='json')return blob(JSON.stringify(sheets[0].rows,null,2),'application/json');
  const {default:Papa}=await import('papaparse');return blob('\uFEFF'+Papa.unparse(sheets[0].rows,{delimiter:target==='tsv'?'\t':','}),'text/'+(target==='tsv'?'tab-separated-values':'csv')+';charset=utf-8');
}
export async function convert(file,target,onProgress=()=>{}) {
  const ext=extension(file.name);if(file.size>MAX_SIZE)throw new Error('This file exceeds the 25 MB limit.');if(!file.size)throw new Error('This file is empty.');
  if(!targets(ext).includes(target))throw new Error('Conversion from '+ext.toUpperCase()+' to '+target.toUpperCase()+' is not supported. Choose Smart format or another output.');
  onProgress(12);let result,warning='';let outExt=target;
  if(ext==='pdf') {const {pdf,close}=await loadPDF(file);try {
    if(pdf.numPages>100)throw new Error('Please use a PDF with 100 pages or fewer.');
    if(['png','jpg'].includes(target)) {const {zipSync}=await import('fflate');const files={};
      for(let p=1;p<=pdf.numPages;p++){const page=await pdf.getPage(p);const base=page.getViewport({scale:1});const scale=Math.min(1.5,Math.sqrt(12_000_000/(base.width*base.height)));const vp=page.getViewport({scale});const canvas=document.createElement('canvas');canvas.width=vp.width;canvas.height=vp.height;const ctx=canvas.getContext('2d');await page.render({canvasContext:ctx,viewport:vp,background:'#ffffff'}).promise;const im=await canvasBlob(canvas,target==='png'?'image/png':'image/jpeg');files['page-'+String(p).padStart(3,'0')+'.'+target]=new Uint8Array(await im.arrayBuffer());canvas.width=canvas.height=0;onProgress(15+75*p/pdf.numPages);}
      if(pdf.numPages===1)result=blob(Object.values(files)[0],target==='png'?'image/png':'image/jpeg');else{result=blob(zipSync(files,{level:0}),'application/zip');outExt='zip';warning='One image per page, packed in a ZIP.';}
    }else{const pages=[];let noText=0;
      for(let p=1;p<=pdf.numPages;p++){const page=await pdf.getPage(p);const content=await page.getTextContent();let text='',lastY=null;for(const item of content.items){if(!('str'in item))continue;const y=item.transform[5];if(lastY!==null&&Math.abs(y-lastY)>4&&!text.endsWith('\n'))text+='\n';text+=item.str+(item.hasEOL?'\n':' ');lastY=y;}pages.push(text.trim());if(!text.trim())noText++;onProgress(15+60*p/pdf.numPages);}
      if(noText===pages.length)throw new Error('No selectable text found. Scanned PDFs need OCR, which is not included. You can export the pages as images.');
      result=await documentOutput(pages,target);warning='Editable text export; complex layouts and images are not preserved.'+(noText?' '+noText+' page(s) had no selectable text.':'');
    }
  }finally{await close();}}
  else if(images.includes(ext)){const canvas=await imageCanvas(file);try {onProgress(55);if(target==='pdf'){const {jsPDF}=await import('jspdf');const w=canvas.width,h=canvas.height;const pdf=new jsPDF({orientation:w>h?'landscape':'portrait',unit:'pt',format:'a4'});const pw=pdf.internal.pageSize.getWidth(),ph=pdf.internal.pageSize.getHeight();const scale=Math.min((pw-48)/w,(ph-48)/h);pdf.addImage(canvas.toDataURL('image/png'),'PNG',(pw-w*scale)/2,(ph-h*scale)/2,w*scale,h*scale);result=pdf.output('blob');}else{if(target==='jpg'){const ctx=canvas.getContext('2d');ctx.globalCompositeOperation='destination-over';ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);}result=await canvasBlob(canvas,'image/'+(target==='jpg'?'jpeg':target));}if(ext==='gif')warning='The first frame of the GIF was converted.';}finally{canvas.width=canvas.height=0;}}
  else if(data.includes(ext)){const sheets=await readRows(file,ext);onProgress(65);result=await dataOutput(sheets,target);if(sheets.length>1&&target!=='xlsx')warning='Only the first worksheet was exported. Formulas export their cached values.';else if(ext==='xlsx')warning='Cell values exported. Workbook formatting is not preserved.';}
  else{let text;if(ext==='docx'){const module=await import('mammoth/mammoth.browser.js');const mammoth=module.default??module;text=(await mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()})).value;warning='Text export; document layout and embedded images are not preserved.';}else text=await file.text();onProgress(60);result=await documentOutput([text],target);}
  onProgress(100);return{blob:result,name:file.name.replace(/\.[^.]+$/,'')+'.'+outExt,warning};
}
export {loadPDF,imageCanvas,canvasBlob,documentOutput,dataOutput,readRows};
