const {app,BrowserWindow,protocol,net,ipcMain,dialog,session,screen,Menu,shell,Tray,nativeImage,globalShortcut}=require('electron');
const path=require('node:path'),fs=require('node:fs/promises'),{pathToFileURL}=require('node:url'),{randomUUID}=require('node:crypto');
protocol.registerSchemesAsPrivileged([{scheme:'luma',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true}}]);
let win,tray,jobs,expanded=false,activity=false,outputFolder,configPath,preferences={},anchor,dragState=null,expectedPosition=null,positionTimer;
let preferenceWrites=Promise.resolve();const results=new Map();
function writePreferences(){const text=JSON.stringify(preferences,null,2);preferenceWrites=preferenceWrites.catch(()=>{}).then(async()=>{await fs.mkdir(path.dirname(configPath),{recursive:true});await fs.writeFile(configPath+'.tmp',text);await fs.rename(configPath+'.tmp',configPath);});return preferenceWrites;}
function rememberPosition(){preferences.position={x:Math.round(anchor.x),y:Math.round(anchor.y)};return writePreferences();}
function visibleAnchor(point,area){return{x:Math.round(Math.max(area.x+42,Math.min(point.x,area.x+area.width-42))),y:Math.round(Math.max(area.y+42,Math.min(point.y,area.y+area.height-42)))};}
function place(bounds){expectedPosition={x:bounds.x,y:bounds.y};if(bounds.width)win.setBounds(bounds);else win.setPosition(bounds.x,bounds.y,false);}
function layout(value,showActivity=activity){expanded=Boolean(value);activity=Boolean(showActivity);const a=screen.getDisplayNearestPoint(anchor).workArea;const width=expanded?Math.min(activity?760:420,a.width):100,height=expanded?Math.min(560,a.height):100;if(expanded)place({x:Math.max(a.x,Math.min(anchor.x-210,a.x+a.width-width)),y:Math.max(a.y,Math.min(anchor.y-210,a.y+a.height-height)),width,height});else{anchor=visibleAnchor(anchor,a);place({x:anchor.x-50,y:anchor.y-50,width,height});}}
function settings(){return{language:['eng','fra','ara','eng+fra+ara'].includes(preferences.language)?preferences.language:'eng',pdfWordMode:preferences.pdfWordMode==='appearance'?'appearance':'editable',outputFolder};}
function reveal(showActivity=false){win.show();win.focus();if(showActivity)win.webContents.send('widget-action','activity');}
async function save(name,bytes){
  if(typeof name!=='string'||!(/\.(docx|pdf|txt|md|html|png|jpg|webp|xlsx|csv|tsv|json|zip)$/i.test(name)))throw Error('Invalid output format');
  if(!(bytes instanceof ArrayBuffer)||bytes.byteLength>300*1024*1024)throw Error('Output too large');
  name=path.basename(name).replace(/[<>:"|?*\x00-\x1f]/g,'_');if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])\./i.test(name))name='_'+name;
  const ext=path.extname(name),base=path.basename(name,ext).slice(0,150).replace(/[. ]+$/,'')||'converted',folder=outputFolder;
  await fs.mkdir(folder,{recursive:true});
  for(let n=1;n<10000;n++){
    const final=path.join(folder,base+(n===1?'':' ('+n+')')+ext);let handle;
    try{handle=await fs.open(final,'wx');}catch(err){if(err.code==='EEXIST')continue;throw err;}
    try{await handle.writeFile(Buffer.from(bytes));await handle.close();}
    catch(err){await handle.close().catch(()=>{});await fs.unlink(final).catch(()=>{});throw err;}
    const result={id:randomUUID(),name:path.basename(final),path:final,folder,size:bytes.byteLength};results.set(result.id,final);return result;
  }throw Error('Too many files with the same name');
}
async function openFolder(){await fs.mkdir(outputFolder,{recursive:true});const error=await shell.openPath(outputFolder);if(error)throw Error(error);}
async function chooseFolder(){const result=await dialog.showOpenDialog(win,{title:'Choose where converted files are saved',defaultPath:outputFolder,properties:['openDirectory','createDirectory']});if(!result.canceled&&result.filePaths[0]){outputFolder=result.filePaths[0];preferences.outputFolder=outputFolder;await writePreferences();win.webContents.send('settings-changed',settings());}}
function options(){Menu.buildFromTemplate([{label:'Luma Circle '+app.getVersion(),enabled:false},{label:'Show conversions',click:()=>reveal(true)},{label:'Open output folder',click:()=>openFolder().catch(showError)},{label:'Choose output folder…',click:()=>chooseFolder().catch(showError)},{type:'separator'},{label:'Always on top',type:'checkbox',checked:win.isAlwaysOnTop(),click:item=>win.setAlwaysOnTop(item.checked)},{label:'How it works',click:()=>dialog.showMessageBox(win,{title:'Luma Circle',message:'Drop files onto the format you want.',detail:'Drag the center or rim to move Luma. Click to open the formats. The activity card shows progress and the full saved location. Cancel a queued or active conversion, or retry a failed file. Open file and Open folder use the actual saved result.\n\nOCR runs offline in English, French, Arabic or mixed languages. PDF → Word: Editable reconstructs text, detected tables and images; review complex layouts. Page appearance preserves pages as images with no editable text.\n\nPDF, DOCX, TXT, Markdown, HTML, common images, XLSX, XLS, XLSM, XLSB, Excel templates, Excel XML, ODS, CSV, TSV and JSON can convert to the 12 formats. Macros and formulas are not executed; spreadsheet conversions use cell values. Multi-page images use ZIP.\n\n25 MB per file · 100 PDF pages · 40 megapixels per image · 50 active/queued files. Existing outputs are never overwritten. Closing the activity card keeps jobs running; quitting stops unfinished jobs.\n\nCtrl+Shift+Space restores the circle. Use the system tray if the shortcut is unavailable.\n\nSaved files: '+outputFolder+'\n\nThis build is unsigned. A trusted Windows signing certificate or service is required for verified publisher identity.'})},{type:'separator'},{label:'Hide circle',click:()=>win.hide()},{label:'Quit Luma',click:()=>app.quit()}]).popup({window:win});}
function showError(error){dialog.showMessageBox(win,{type:'error',message:error.message||String(error)}).catch(()=>{});}
if(!app.requestSingleInstanceLock())app.quit();else{
app.on('second-instance',()=>{if(win)reveal();});
app.whenReady().then(async()=>{
  app.setAppUserModelId('com.luma.converter');configPath=path.join(app.getPath('userData'),'preferences.json');outputFolder=path.join(app.getPath('downloads'),'Luma Conversions');
  try{const config=JSON.parse(await fs.readFile(configPath,'utf8'));if(config&&typeof config==='object'&&!Array.isArray(config))preferences=config;if(typeof preferences.outputFolder==='string'&&path.isAbsolute(preferences.outputFolder))outputFolder=preferences.outputFolder;}catch{}
  const root=path.resolve(__dirname,'../dist');
  function serve(s){s.protocol.handle('luma',request=>{const u=new URL(request.url);if(u.host!=='app')return new Response('Not found',{status:404});let rel;try{rel=decodeURIComponent(u.pathname);}catch{return new Response('Bad request',{status:400});}const asset=path.resolve(root,'.'+(rel==='/'?'/index.html':rel));if(!asset.startsWith(root+path.sep))return new Response('Forbidden',{status:403});return net.fetch(pathToFileURL(asset).href);});}
  serve(session.defaultSession);session.defaultSession.setPermissionRequestHandler((_w,_p,cb)=>cb(false));
  const icon=nativeImage.createFromBuffer(await fs.readFile(path.join(root,'icons/app.png')));
  const area=screen.getPrimaryDisplay().workArea;anchor={x:area.x+area.width-76,y:area.y+Math.round(area.height*.35)+50};
  if(preferences.position&&Number.isFinite(preferences.position.x)&&Number.isFinite(preferences.position.y)){const saved={x:Math.round(preferences.position.x),y:Math.round(preferences.position.y)};anchor=visibleAnchor(saved,screen.getDisplayNearestPoint(saved).workArea);}
  win=new BrowserWindow({x:anchor.x-50,y:anchor.y-50,width:100,height:100,frame:false,transparent:true,resizable:false,maximizable:false,minimizable:false,hasShadow:false,alwaysOnTop:true,skipTaskbar:true,show:false,title:'Luma Circle',icon,webPreferences:{preload:path.join(__dirname,'widget-preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true}});
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',(e,u)=>{if(!u.startsWith('luma://app/'))e.preventDefault();});
  const trusted=e=>!win.isDestroyed()&&e.sender===win.webContents&&e.senderFrame?.url.startsWith('luma://app/');
  ipcMain.handle('expand-widget',(e,value)=>{if(!trusted(e))throw Error('Unavailable');layout(value);});
  ipcMain.handle('widget-layout',(e,value)=>{if(!trusted(e))throw Error('Unavailable');layout(value?.expanded,value?.activity);});
  ipcMain.on('move-widget-start',e=>{if(trusted(e))dragState={cursor:screen.getCursorScreenPoint(),bounds:win.getBounds()};});
  ipcMain.on('move-widget',e=>{if(!trusted(e)||!dragState)return;const cursor=screen.getCursorScreenPoint(),offset=expanded?210:50;anchor=visibleAnchor({x:dragState.bounds.x+offset+cursor.x-dragState.cursor.x,y:dragState.bounds.y+offset+cursor.y-dragState.cursor.y},screen.getDisplayNearestPoint(cursor).workArea);place({x:anchor.x-offset,y:anchor.y-offset});});
  ipcMain.on('move-widget-end',e=>{if(trusted(e)&&dragState){dragState=null;rememberPosition().catch(console.error);}});
  win.on('moved',()=>{const b=win.getBounds();if(expectedPosition&&Math.abs(b.x-expectedPosition.x)<=2&&Math.abs(b.y-expectedPosition.y)<=2)return;expectedPosition=null;anchor={x:b.x+(expanded?210:50),y:b.y+(expanded?210:50)};clearTimeout(positionTimer);positionTimer=setTimeout(()=>rememberPosition().catch(console.error),150);});
  ipcMain.handle('save-automatic',(e,name,bytes)=>{if(!trusted(e))throw Error('Unavailable');return save(name,bytes);});
  ipcMain.handle('widget-settings',e=>{if(!trusted(e))throw Error('Unavailable');return settings();});
  ipcMain.handle('update-settings',async(e,value)=>{if(!trusted(e))throw Error('Unavailable');if(['eng','fra','ara','eng+fra+ara'].includes(value?.language))preferences.language=value.language;if(['editable','appearance'].includes(value?.pdfWordMode))preferences.pdfWordMode=value.pdfWordMode;await writePreferences();return settings();});
  ipcMain.handle('open-result',async(e,id,folder)=>{if(!trusted(e)||!results.has(id))throw Error('Result unavailable in this session.');const file=results.get(id);await fs.access(file);if(folder){shell.showItemInFolder(file);return;}const error=await shell.openPath(file);if(error)throw Error(error);});
  ipcMain.on('widget-options',e=>{if(trusted(e))options();});ipcMain.handle('open-output-folder',e=>{if(trusted(e))return openFolder();});ipcMain.handle('choose-output-folder',e=>{if(trusted(e))return chooseFolder();});
  jobs=require('./jobs.cjs')({win,trusted,serve,save});
  tray=new Tray(icon.resize({width:32,height:32}));tray.setToolTip('Luma Circle '+app.getVersion());tray.setContextMenu(Menu.buildFromTemplate([{label:'Show circle',click:()=>reveal()},{label:'Show conversions',click:()=>reveal(true)},{label:'Open output folder',click:()=>openFolder().catch(showError)},{type:'separator'},{label:'Hide circle',click:()=>win.hide()},{label:'Quit Luma',click:()=>app.quit()}]));tray.on('click',()=>reveal());
  globalShortcut.register('CommandOrControl+Shift+Space',()=>reveal());
  screen.on('display-removed',()=>layout(expanded,activity));
  win.once('ready-to-show',()=>win.show());await win.loadURL('luma://app/index.html');
}).catch(error=>{console.error(error);app.exit(1);});
app.on('will-quit',()=>{jobs?.close();globalShortcut.unregisterAll();tray?.destroy();});app.on('window-all-closed',()=>app.quit());
}
