const {BrowserWindow,ipcMain,session}=require('electron');
const path=require('node:path');
const formats=new Set(['docx','pdf','txt','md','html','png','jpg','webp','xlsx','csv','tsv','json']);
module.exports=function installJobs({win,trusted,serve,save}){
  let active;const workers=session.fromPartition('luma-conversion',{cache:false});serve(workers);
  workers.setPermissionRequestHandler((_w,_p,cb)=>cb(false));
  const emit=(job,data)=>{if(!win.isDestroyed())win.webContents.send('conversion-event',{id:job.id,...data});};
  const dispose=job=>{if(active===job)active=undefined;if(!job.window.isDestroyed()){job.window.webContents.forcefullyCrashRenderer();job.window.destroy();}};
  const workerJob=e=>active&&e.sender===active.window.webContents&&e.senderFrame?.url==='luma://app/conversion.html'?active:null;
  ipcMain.handle('start-conversion',(e,payload)=>{
    if(!trusted(e))throw Error('Unavailable');if(active)throw Error('A conversion is already running.');
    if(!payload||typeof payload.id!=='string'||payload.id.length>100||typeof payload.name!=='string'||payload.name.length>1024||!(payload.bytes instanceof ArrayBuffer)||!payload.bytes.byteLength||payload.bytes.byteLength>25*1024*1024||!formats.has(payload.target))throw Error('Invalid conversion request.');
    if(!['eng','fra','ara','eng+fra+ara'].includes(payload.options?.language)||!['editable','appearance'].includes(payload.options?.pdfWordMode))throw Error('Invalid conversion settings.');
    const window=new BrowserWindow({show:false,webPreferences:{partition:'luma-conversion',preload:path.join(__dirname,'job-preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false}});
    const job=active={id:payload.id,window,payload,state:'working'};
    window.webContents.setWindowOpenHandler(()=>({action:'deny'}));window.webContents.on('will-navigate',ev=>ev.preventDefault());
    window.webContents.once('render-process-gone',()=>{if(active===job){emit(job,{state:'error',error:'The conversion process stopped. Retry this file.'});dispose(job);}});
    window.loadURL('luma://app/conversion.html').catch(error=>{if(active===job){emit(job,{state:'error',error:error.message});dispose(job);}});
    return {accepted:true};
  });
  ipcMain.handle('conversion-input',e=>{const job=workerJob(e);if(!job)throw Error('Unavailable');const payload=job.payload;job.payload=null;return payload;});
  ipcMain.on('conversion-progress',(e,value)=>{const job=workerJob(e);if(job&&job.state==='working'&&Number.isFinite(value))emit(job,{state:'working',progress:Math.min(99,Math.max(0,value))});});
  ipcMain.handle('conversion-result',async(e,result)=>{
    const job=workerJob(e);if(!job||job.state!=='working')throw Error('Unavailable');
    job.state='saving';emit(job,{state:'saving',progress:100});
    try{const output=await save(result?.name,result?.bytes);emit(job,{state:'done',progress:100,result:output,warning:typeof result.warning==='string'?result.warning.slice(0,3000):''});}
    catch(error){emit(job,{state:'error',error:error.message});}
    finally{dispose(job);}
  });
  ipcMain.on('conversion-error',(e,message)=>{const job=workerJob(e);if(job){emit(job,{state:'error',error:String(message).slice(0,3000)});dispose(job);}});
  ipcMain.handle('cancel-conversion',(e,id)=>{if(!trusted(e))throw Error('Unavailable');const job=active;if(!job||job.id!==id)return false;if(job.state==='saving')return false;emit(job,{state:'cancelled'});dispose(job);return true;});
  return {close(){if(active)dispose(active);}};
};
