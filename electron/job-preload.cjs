const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('conversionHost',{
  input:()=>ipcRenderer.invoke('conversion-input'),
  progress:value=>ipcRenderer.send('conversion-progress',value),
  result:value=>ipcRenderer.invoke('conversion-result',value),
  error:message=>ipcRenderer.send('conversion-error',message)
});
