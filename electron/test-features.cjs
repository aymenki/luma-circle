const {app,BrowserWindow,shell}=require('electron');const fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const project=path.resolve(__dirname,'..'),profile=path.join(project,'.preview-profile/features'),output=path.join(project,'.preview-output/features');
app.disableHardwareAcceleration();app.setPath('userData',profile);BrowserWindow.prototype.show=function(){};
const opened=[];shell.openPath=async file=>{opened.push(file);return '';};shell.showItemInFolder=file=>opened.push(file);
const delay=ms=>new Promise(r=>setTimeout(r,ms));const reports=[];let w;
function check(ok,label){assert.ok(ok,label);reports.push(label);console.log('PASS',label);}
async function js(code){return w.webContents.executeJavaScript(code);}
async function until(fn,ms=30000){const end=Date.now()+ms;while(Date.now()<end){if(await fn())return;await delay(80);}throw Error('Timed out waiting for state');}
async function drop(name,text,target){await js(`(()=>{const dt=new DataTransfer();dt.items.add(new File([${JSON.stringify(text)}],${JSON.stringify(name)}));document.querySelector('[data-format=${target}]').dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true}));})()`);await until(()=>js(`Array.from(document.querySelectorAll('.job')).some(row=>row.querySelector('strong').textContent===${JSON.stringify(name)}&&!row.classList.contains('queued'))`));}
const sync=require('node:fs');sync.mkdirSync(profile,{recursive:true});sync.mkdirSync(output,{recursive:true});sync.writeFileSync(path.join(profile,'preferences.json'),JSON.stringify({outputFolder:output,position:{x:350,y:280}}));require(process.env.LUMA_PACKAGED_ROOT?path.join(process.env.LUMA_PACKAGED_ROOT,'electron/widget.cjs'):'./widget.cjs');
(async()=>{
await app.whenReady();await until(async()=>{w=BrowserWindow.getAllWindows()[0];try{return w&&await js('!!document.getElementById("orb")');}catch{return false;}});
await w.loadURL('luma://app/index.html?test=1');await until(()=>js('!!window.lumaTest'));
check(w.getBounds().width>=100&&w.getBounds().width<=108,'Starts as one compact circle');
await drop('batch-a.txt','Name,Score\nAlice,42','xlsx');await until(()=>js('document.querySelector(".job.working")!==null'));
await until(()=>BrowserWindow.getAllWindows().some(x=>x!==w));const child=BrowserWindow.getAllWindows().find(x=>x!==w);await until(()=>child.webContents.getOSProcessId()>0);check(child&&child.webContents.getOSProcessId()!==w.webContents.getOSProcessId(),'Conversion uses a separate renderer process');
await js(`(()=>{const dt=new DataTransfer();dt.items.add(new File(['second'],'batch-b.txt'));dt.items.add(new File(['third'],'batch-c.txt'));document.querySelector('[data-format=docx]').dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true}));})()`);
await js(`document.querySelectorAll('.job.queued')[1].querySelector('button').click()`);
await until(()=>js('!lumaTest.busy()'));
check(await js('document.querySelectorAll(".job.done").length===2&&document.querySelectorAll(".job.cancelled").length===1'),'Batch completes files and cancels queued item individually');
const saved=await js(`({name:document.getElementById('result-name').textContent,path:document.getElementById('result-path').textContent})`);
check(path.dirname(saved.path)===output&&(await fs.stat(saved.path)).size>0,'Result shows the actual full saved path');
await js(`document.getElementById('result-open').click();document.getElementById('result-folder').click()`);await delay(150);
check(opened.filter(x=>x===saved.path).length===2,'Open file and Open folder use the saved result');
await js(`document.querySelector('.job.cancelled button').click()`);await until(()=>js('!lumaTest.busy()'));
check(await js('document.querySelectorAll(".job.done").length===3'),'Retry converts the previously cancelled file');
// Cancel a real OCR process, then prove that the next job and UI remain functional.
await js(`(async()=>{const c=document.createElement('canvas');c.width=4000;c.height=4000;const x=c.getContext('2d');x.fillStyle='white';x.fillRect(0,0,4000,4000);x.fillStyle='black';x.font='45px Arial';for(let n=1;n<75;n++)x.fillText('LUMA CONVERTER CANCELLATION TEST '+n,50,n*50);const b=await new Promise(r=>c.toBlob(r));await lumaTest.add([new File([b],'cancel-ocr.png')],'txt');})()`);
await until(()=>js('parseInt(document.getElementById("orb-progress").textContent)>=15'),60000);const before=Date.now();
await js(`document.querySelector('.job.working button').click()`);await until(()=>js('!lumaTest.busy()'));
check(Date.now()-before<5000&&BrowserWindow.getAllWindows().length===1,'Active OCR cancellation terminates only its renderer promptly');
await drop('after-cancel.txt','still responsive','pdf');await until(()=>js('!lumaTest.busy()'));
check(await js('document.querySelectorAll(".job.done").length===4'),'Next conversion succeeds after active cancellation');
await drop('broken.pdf','invalid PDF','docx');await until(()=>js('!lumaTest.busy()'));
check(await js('document.querySelector(".job.error")?.textContent.includes("Retry")'),'Failed files show a useful error and Retry');
await js(`document.getElementById('ocr-language').value='ara';document.getElementById('ocr-language').dispatchEvent(new Event('change'));document.getElementById('pdf-mode').value='appearance';document.getElementById('pdf-mode').dispatchEvent(new Event('change'));`);await delay(300);
await until(async()=>{try{const p=JSON.parse(await fs.readFile(path.join(profile,'preferences.json'),'utf8'));return p.language==='ara'&&p.pdfWordMode==='appearance';}catch{return false;}});const prefs=JSON.parse(await fs.readFile(path.join(profile,'preferences.json'),'utf8'));check(prefs.language==='ara'&&prefs.pdfWordMode==='appearance','OCR language and Word mode persist to preferences');
const invalid=await js(`luma.openResult('arbitrary-path').then(()=>false,()=>true)`);check(invalid,'Result opener rejects unknown identifiers');
const duplicate=await js(`(async()=>{const a=await luma.saveAutomatic('same.txt',new TextEncoder().encode('first').buffer);const b=await luma.saveAutomatic('same.txt',new TextEncoder().encode('second').buffer);return[a,b]})()`);
check(duplicate[0].path!==duplicate[1].path&&await fs.readFile(duplicate[0].path,'utf8')==='first','Automatic saving never overwrites an existing output');
const {jsPDF}=require('jspdf');const pdf=new jsPDF({unit:'pt',format:'a4'});pdf.setFont('helvetica','bold');pdf.setFontSize(22);pdf.text('Luma quality report',50,55);pdf.setFontSize(12);pdf.text('Name',50,110);pdf.text('Score',280,110);pdf.setFont('helvetica','normal');pdf.text('Alice',50,135);pdf.text('42',280,135);pdf.text('Bob',50,160);pdf.text('7',280,160);pdf.addImage(await fs.readFile(path.join(project,'assets/icons/app.png')),'PNG',50,210,64,64);pdf.addPage();pdf.text('Second page',50,55);
const fixture=Array.from(new Uint8Array(pdf.output('arraybuffer')));
const exports=await js(`(async()=>{const file=new File([new Uint8Array(${JSON.stringify(fixture)})],'quality.pdf');const out=[];for(const mode of ['editable','appearance']){const r=await lumaTest.convert(file,'docx',()=>{},{pdfWordMode:mode});out.push({mode,warning:r.warning,bytes:Array.from(new Uint8Array(await r.blob.arrayBuffer()))});}return out;})()`);
const {unzipSync,strFromU8}=require('fflate');for(const out of exports){const zip=unzipSync(Uint8Array.from(out.bytes)),xml=strFromU8(zip['word/document.xml']);if(out.mode==='editable'){check(xml.includes('<w:tbl>')&&xml.includes('Alice')&&xml.includes('Second page'),'Editable PDF → Word reconstructs table cells and multiple pages');check(xml.includes('w:val="44"')&&xml.includes('<w:b'),'PDF → Word retains heading size and bold styling');check(Object.keys(zip).some(k=>k.startsWith('word/media/')),'Editable PDF → Word includes source image');}else check(Object.keys(zip).filter(k=>k.startsWith('word/media/')).length>=2&&!xml.includes('Alice')&&out.warning.includes('not editable'),'Appearance mode embeds each page and clearly labels non-editable text');await fs.writeFile(path.join(output,'quality-'+out.mode+'.docx'),Uint8Array.from(out.bytes));}
const ocr=await js(`(async()=>{const results=[];for(const [language,text] of [['eng','LUMA CONVERTER'],['fra','BONJOUR LE MONDE'],['ara','مرحبا بالعالم'],['eng+fra+ara','LUMA BONJOUR']]){const c=document.createElement('canvas');c.width=1500;c.height=300;const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,1500,300);ctx.fillStyle='black';ctx.font='80px Arial';ctx.textAlign='center';ctx.fillText(text,750,160);const blob=await new Promise(r=>c.toBlob(r));const result=await lumaTest.convert(new File([blob],language+'.png'),'txt',()=>{},{language});results.push({language,text:await result.blob.text()});}return results;})()`);
check(/LUMA/i.test(ocr[0].text),'English offline OCR recognizes text');check(/BONJOUR/i.test(ocr[1].text),'French offline OCR recognizes text');check(/[\u0600-\u06ff]{3}/.test(ocr[2].text),'Arabic offline OCR recognizes Arabic script');check(/LUMA/i.test(ocr[3].text)&&/BONJOUR/i.test(ocr[3].text),'Mixed-language OCR loads all bundled packs');
const images=require('electron').nativeImage.createFromPath(path.join(project,'assets/icons/app.ico'));check(!images.isEmpty(),'Windows multi-resolution app icon decodes');
await fs.mkdir(path.join(project,'docs/validation'),{recursive:true});await fs.writeFile(path.join(project,'docs/validation/features-1.4.json'),JSON.stringify({version:'1.4.0',packaged:!!process.env.LUMA_PACKAGED_ROOT,passed:reports,ocr},null,2)+'\n');console.log(JSON.stringify({passed:reports.length}));app.exit(0);
})().catch(error=>{console.error(error);app.exit(1);});
