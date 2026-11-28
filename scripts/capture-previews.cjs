// Real renderer and conversion engine, using synthetic data and a preview-only bridge.
const {app,BrowserWindow,protocol,net,ipcMain}=require('electron'),fs=require('node:fs/promises'),path=require('node:path'),{pathToFileURL}=require('node:url');
const project=path.resolve(__dirname,'..'),root=path.join(project,'dist'),output=path.join(project,'.preview-output');
app.setPath('userData',path.join(project,'.preview-profile'));app.disableHardwareAcceleration();
protocol.registerSchemesAsPrivileged([{scheme:'luma',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true}}]);
const delay=ms=>new Promise(r=>setTimeout(r,ms));
app.whenReady().then(async()=>{try{
  await fs.mkdir(output,{recursive:true});protocol.handle('luma',request=>net.fetch(pathToFileURL(path.join(root,new URL(request.url).pathname)).href));
  const win=new BrowserWindow({width:100,height:100,frame:false,transparent:true,resizable:false,show:false,webPreferences:{preload:path.join(project,'scripts/preview-preload.cjs'),sandbox:true,nodeIntegration:false,contextIsolation:true,offscreen:true,backgroundThrottling:false}});
  ipcMain.handle('preview-layout',(_event,value)=>win.setSize(value.expanded?(value.activity?760:420):100,value.expanded?560:100));
  ipcMain.handle('preview-save',async(_event,name,bytes)=>{if(name!=='example.xlsx')throw Error('Unexpected demonstration output');await fs.writeFile(path.join(output,name),Buffer.from(bytes));return{id:'example',name,path:'C:\\Users\\You\\Downloads\\Luma Conversions\\'+name,folder:'C:\\Users\\You\\Downloads\\Luma Conversions'};});
  await win.loadURL('luma://app/index.html');await win.webContents.executeJavaScript('document.fonts.ready');await delay(200);
  await fs.writeFile(path.join(project,'docs/luma-circle-collapsed.png'),(await win.webContents.capturePage()).toPNG());
  await win.webContents.executeJavaScript("document.getElementById('orb').click()");await delay(250);
  await fs.writeFile(path.join(project,'docs/luma-circle.png'),(await win.webContents.capturePage()).toPNG());
  await win.webContents.executeJavaScript(`(()=>{const dt=new DataTransfer();dt.items.add(new File(['Item,Total\\nExample A,120\\nExample B,85'],'example.csv'));document.querySelector('[data-format=xlsx]').dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true}));})()`);
  await delay(100);for(let n=0;n<100&&await win.webContents.executeJavaScript("document.getElementById('orb-rim').classList.contains('working')");n++)await delay(100);
  if(!(await win.webContents.executeJavaScript("document.querySelector('.job.done')!==null")))throw Error('Demonstration conversion did not finish');
  const bytes=await fs.readFile(path.join(output,'example.xlsx'));if(bytes[0]!==80||bytes[1]!==75)throw Error('Invalid demonstration workbook');
  await delay(200);await fs.writeFile(path.join(project,'docs/luma-circle-converted.png'),(await win.webContents.capturePage()).toPNG());
  const hero=new BrowserWindow({width:1280,height:640,frame:false,show:false,webPreferences:{sandbox:true,nodeIntegration:false,contextIsolation:true,offscreen:true,backgroundThrottling:false}});
  await hero.loadURL(pathToFileURL(path.join(project,'docs/banner.svg')).href);await delay(200);await fs.writeFile(path.join(project,'docs/banner.png'),(await hero.webContents.capturePage()).toPNG());
  console.log('PREVIEWS_READY: collapsed, formats, results and banner; real CSV → XLSX');app.exit(0);
}catch(error){console.error(error);app.exit(1);}});
