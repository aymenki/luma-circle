import {convert} from './universal.js';
try{
  const input=await window.conversionHost.input();
  const result=await convert(new File([input.bytes],input.name),input.target,p=>window.conversionHost.progress(p),input.options);
  await window.conversionHost.result({name:result.name,bytes:await result.blob.arrayBuffer(),warning:result.warning});
}catch(error){window.conversionHost.error(error.name==='PasswordException'?'This PDF is password protected. Unlock it before converting.':error.message||'Could not convert this file.');}
