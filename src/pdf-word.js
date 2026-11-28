import {loadPDF,canvasBlob} from './converter.js';

// PDF has positioned glyphs, not paragraphs or tables. Reconstruct conservative
// editable blocks; the explicit appearance mode is available for intricate pages.
export async function pdfToWord(file,options,progress,{pdfCanvas,recognize}) {
  const d=await import('docx');
  const {OPS}=await import('pdfjs-dist');
  const {pdf,close}=await loadPDF(file);
  const sections=[];let scanned=0,totalImages=0,totalTables=0;
  const appearance=options.pdfWordMode==='appearance';
  function picture(bytes,w,h,x=0,y=0){return new d.ImageRun({type:'png',data:bytes,transformation:{width:w*96/72,height:h*96/72},floating:{horizontalPosition:{relative:d.HorizontalPositionRelativeFrom.PAGE,offset:Math.round(x*12700)},verticalPosition:{relative:d.VerticalPositionRelativeFrom.PAGE,offset:Math.round(y*12700)},behindDocument:true,allowOverlap:true,wrap:{type:d.TextWrappingType.NONE}}});}
  function paragraph(items,extra={}){const rtl=items.some(i=>i.dir==='rtl'||/[\u0600-\u06ff]/.test(i.str));return new d.Paragraph({bidirectional:rtl,spacing:{before:0,after:0,line:240},children:items.map((i,n)=>new d.TextRun({text:i.str+(n<items.length-1?' ':''),font:i.font||'Arial',size:Math.max(8,Math.min(192,Math.round(i.size*2))),bold:i.bold,italics:i.italic,rightToLeft:rtl})),...extra});}
  try{
    if(pdf.numPages>100)throw Error('Please use a PDF with 100 pages or fewer.');
    for(let p=1;p<=pdf.numPages;p++){
      const page=await pdf.getPage(p),viewport=page.getViewport({scale:1});
      const width=viewport.width,height=viewport.height;let canvas;
      const children=[];
      if(appearance){
        canvas=await pdfCanvas(page,1.6);
        children.push(new d.Paragraph({spacing:{before:0,after:0,line:1,lineRule:d.LineRuleType.EXACT},children:[picture(new Uint8Array(await (await canvasBlob(canvas,'image/png')).arrayBuffer()),width,height)]}));
      }else{
        const content=await page.getTextContent();const operators=await page.getOperatorList();
        const items=content.items.filter(i=>i.str?.trim()).map(i=>{
          const [x,y]=viewport.convertToViewportPoint(i.transform[4],i.transform[5]);
          let name=content.styles[i.fontName]?.fontFamily||'Arial';try{name=page.commonObjs.get(i.fontName)?.name||name;}catch{}
          const family=/times/i.test(name)?'Times New Roman':/courier|mono/i.test(name)?'Courier New':/arial|helvetica|sans/i.test(name)?'Arial':name.replace(/^[A-Z]{6}\+/,'').replace(/[-,](Bold|Italic|Regular).*$/i,'');
          return {...i,x,y,size:Math.hypot(i.transform[2],i.transform[3])||12,font:family,bold:/bold|black|demi/i.test(name),italic:/italic|oblique/i.test(name)};
        }).sort((a,b)=>a.y-b.y||a.x-b.x);
        const rows=[];
        for(const i of items){let row=rows.findLast(r=>Math.abs(r.y-i.y)<Math.max(2,i.size*.25));if(!row){row={y:i.y,items:[]};rows.push(row);}row.items.push(i);}
        rows.sort((a,b)=>a.y-b.y);for(const r of rows)r.items.sort((a,b)=>a.x-b.x);
        function cells(row){const result=[];for(const i of row.items){const prev=result.at(-1)?.at(-1);if(!prev||i.x-(prev.x+prev.width)>Math.max(16,i.size*1.5))result.push([i]);else result.at(-1).push(i);}return result;}
        // Source images are cropped from the PDF renderer, preserving masks and color spaces.
        const multiply=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
        let matrix=[1,0,0,1,0,0];const stack=[],boxes=[];
        for(let n=0;n<operators.fnArray.length;n++){const op=operators.fnArray[n],args=operators.argsArray[n];if(op===OPS.save)stack.push([...matrix]);else if(op===OPS.restore)matrix=stack.pop()||[1,0,0,1,0,0];else if(op===OPS.transform)matrix=multiply(matrix,args);else if(op===OPS.paintImageXObject||op===OPS.paintInlineImageXObject){const points=[[0,0],[1,0],[0,1],[1,1]].map(([x,y])=>viewport.convertToViewportPoint(matrix[0]*x+matrix[2]*y+matrix[4],matrix[1]*x+matrix[3]*y+matrix[5]));const xs=points.map(v=>v[0]),ys=points.map(v=>v[1]);const b={x:Math.max(0,Math.min(...xs)),y:Math.max(0,Math.min(...ys))};b.w=Math.min(width,Math.max(...xs))-b.x;b.h=Math.min(height,Math.max(...ys))-b.y;if(b.w>3&&b.h>3&&b.w*b.h<width*height*.9)boxes.push(b);}}
        if(boxes.length){canvas=await pdfCanvas(page,1.6);const runs=[];for(const b of boxes.slice(0,100)){const crop=document.createElement('canvas');const sx=canvas.width/width,sy=canvas.height/height;crop.width=Math.max(1,Math.round(b.w*sx));crop.height=Math.max(1,Math.round(b.h*sy));crop.getContext('2d').drawImage(canvas,b.x*sx,b.y*sy,b.w*sx,b.h*sy,0,0,crop.width,crop.height);runs.push(picture(new Uint8Array(await (await canvasBlob(crop,'image/png')).arrayBuffer()),b.w,b.h,b.x,b.y));crop.width=crop.height=0;totalImages++;}children.push(new d.Paragraph({children:runs,spacing:{line:1,lineRule:d.LineRuleType.EXACT,after:0}}));}
        if(!rows.length){scanned++;canvas??=await pdfCanvas(page,2);const text=await recognize(canvas,v=>progress(5+85*(p-1+v)/pdf.numPages),options.language);children.push(...text.split('\n').map(str=>paragraph([{str,size:11}])));}
        else {
          let cursor=0;
          for(let n=0;n<rows.length;){const row=rows[n],first=cells(row),group=[first];let k=n+1;
            if(first.length>1)while(k<rows.length&&rows[k].y-rows[k-1].y<Math.max(35,row.items[0].size*3)){const next=cells(rows[k]);if(next.length!==first.length||next.some((c,j)=>Math.abs(c[0].x-first[j][0].x)>12))break;group.push(next);k++;}
            const gap=Math.max(0,row.y-row.items[0].size-cursor);
            if(group.length>=3||(group.length>=2&&(first.some(c=>c.some(i=>i.bold))||group[1].some(c=>/\d/.test(c.map(i=>i.str).join('')))))){
              if(gap>2)children.push(new d.Paragraph({spacing:{after:Math.round(gap*20),line:1,lineRule:d.LineRuleType.EXACT}}));
              const start=first[0][0].x,tableWidth=Math.max(100,width-start-24);const widths=first.map((c,j)=>Math.max(200,Math.round(((first[j+1]?.[0].x??(width-24))-c[0].x)*20)));
              children.push(new d.Table({width:{size:Math.round(tableWidth*20),type:d.WidthType.DXA},indent:{size:Math.round(start*20),type:d.WidthType.DXA},columnWidths:widths,rows:group.map((cols,index)=>new d.TableRow({tableHeader:index===0&&first.some(c=>c.some(i=>i.bold)),children:cols.map((c,j)=>new d.TableCell({width:{size:widths[j],type:d.WidthType.DXA},children:[paragraph(c)]}))}))}));totalTables++;cursor=rows[k-1].y+12;n=k;
            }else{children.push(paragraph(row.items,{indent:{left:Math.round(Math.max(0,row.items[0].x)*20)},spacing:{before:Math.round(gap*20),after:0,line:Math.round(Math.max(...row.items.map(i=>i.size))*20*1.08),lineRule:d.LineRuleType.EXACT}}));cursor=row.y+row.items[0].size*.15;n++;}
          }
        }
        if(!children.length)children.push(new d.Paragraph(''));
      }
      sections.push({properties:{type:d.SectionType.NEXT_PAGE,page:{size:{width:Math.round(Math.min(width,height)*20),height:Math.round(Math.max(width,height)*20),orientation:width>height?d.PageOrientation.LANDSCAPE:d.PageOrientation.PORTRAIT},margin:{top:0,bottom:0,left:0,right:0,header:0,footer:0}}},children});
      if(canvas)canvas.width=canvas.height=0;progress(5+88*p/pdf.numPages);page.cleanup();
    }
    const blob=await d.Packer.toBlob(new d.Document({sections}));
    return {blob,warning:appearance?'Page appearance preserved as images. Text in this Word file is not editable.':`Editable reconstruction: ${totalTables} detected table(s), ${totalImages} image(s). Fonts are substituted when unavailable. Review spacing, columns and reading order.${scanned?' OCR used on '+scanned+' scanned page(s); review recognition.':''}`};
  }finally{await close();}
}
