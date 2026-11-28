const {contextBridge,ipcRenderer}=require('electron');
const listen=(channel,fn)=>{const handler=(_e,value)=>fn(value);ipcRenderer.on(channel,handler);return()=>ipcRenderer.removeListener(channel,handler);};
contextBridge.exposeInMainWorld('luma',{
  expand:value=>ipcRenderer.invoke('expand-widget',value),layout:value=>ipcRenderer.invoke('widget-layout',value),
  startMove:()=>ipcRenderer.send('move-widget-start'),move:()=>ipcRenderer.send('move-widget'),endMove:()=>ipcRenderer.send('move-widget-end'),
  saveAutomatic:(name,bytes)=>ipcRenderer.invoke('save-automatic',name,bytes),
  startConversion:value=>ipcRenderer.invoke('start-conversion',value),cancelConversion:id=>ipcRenderer.invoke('cancel-conversion',id),onConversion:fn=>listen('conversion-event',fn),
  settings:()=>ipcRenderer.invoke('widget-settings'),updateSettings:value=>ipcRenderer.invoke('update-settings',value),onSettings:fn=>listen('settings-changed',fn),onAction:fn=>listen('widget-action',fn),
  options:()=>ipcRenderer.send('widget-options'),openFolder:()=>ipcRenderer.invoke('open-output-folder'),chooseFolder:()=>ipcRenderer.invoke('choose-output-folder'),openResult:(id,folder=false)=>ipcRenderer.invoke('open-result',id,folder)
});
