const {app,BrowserWindow}=require('electron');const fs=require('node:fs/promises');const path=require('node:path');
app.disableHardwareAcceleration();app.setPath('userData',path.resolve(__dirname,'../.preview-profile'));
app.whenReady().then(async()=>{try{
  const dir=path.resolve(__dirname,'../assets/icons'),svg=await fs.readFile(path.join(dir,'app.svg'),'utf8');
  const win=new BrowserWindow({width:256,height:256,frame:false,transparent:true,show:false,webPreferences:{offscreen:true,backgroundThrottling:false,sandbox:true,contextIsolation:true,nodeIntegration:false}});
  await win.loadURL('data:text/html;charset=utf-8,'+encodeURIComponent('<style>html,body{margin:0;background:transparent;overflow:hidden}</style>'+svg));await new Promise(r=>setTimeout(r,200));
  const bitmap=await win.webContents.capturePage();await fs.writeFile(path.join(dir,'app.png'),bitmap.toPNG());
  const sizes=[16,24,32,48,64,128,256],images=sizes.map(size=>bitmap.resize({width:size,height:size,quality:'best'}).toPNG());
  const header=Buffer.alloc(6+16*sizes.length);header.writeUInt16LE(1,2);header.writeUInt16LE(sizes.length,4);let offset=header.length;
  sizes.forEach((size,i)=>{const at=6+i*16;header[at]=header[at+1]=size===256?0:size;header.writeUInt16LE(1,at+4);header.writeUInt16LE(32,at+6);header.writeUInt32LE(images[i].length,at+8);header.writeUInt32LE(offset,at+12);offset+=images[i].length;});
  await fs.writeFile(path.join(dir,'app.ico'),Buffer.concat([header,...images]));console.log('ICON_READY',sizes);app.exit(0);
}catch(error){console.error(error);app.exit(1);}});
