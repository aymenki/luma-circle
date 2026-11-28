import {convert,targets,extension,MAX_SIZE} from './universal.js';
const $=id=>document.getElementById(id);const native=window.luma;
const specs=[['docx','Word'],['pdf','PDF'],['txt','Text'],['md','Markdown'],['html','HTML'],['png','PNG'],['jpg','JPEG'],['webp','WebP'],['xlsx','Excel'],['csv','CSV'],['tsv','TSV'],['json','JSON']];
let expanded=false,busy=false,queue=[],history=[],active=null,activity=false,selected='docx',lastMessage='Your files stay on your device.';
let settings={language:'eng',pdfWordMode:'editable',outputFolder:''};
const terminal=job=>['done','error','cancelled'].includes(job.state);
async function syncLayout(){document.body.classList.toggle('expanded',expanded);document.body.classList.toggle('activity',activity);if(native?.layout)await native.layout({expanded,activity});else if(native)await native.expand(expanded);}
async function expand(value=true){expanded=value;await syncLayout();$('orb').setAttribute('aria-label',value?'Collapse conversion formats':'Show conversion formats');}
function status(title,subtitle,message,kind=''){ $('status-title').textContent=title;$('status-subtitle').textContent=subtitle;if(message){lastMessage=message;$('message').textContent=message;$('message').title=message;}$('message').className=kind;}
function el(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;}
function action(label,fn){const button=el('button','',label);button.onclick=()=>Promise.resolve(fn()).catch(error=>status('Action failed','See details',error.message,'error'));return button;}
function render(){
  $('jobs').replaceChildren();let pending=0;
  for(const job of history){const row=el('article','job '+job.state);row.dataset.jobId=job.id;
    const heading=el('div','job-heading');const name=el('strong','',job.name);name.title=job.name;heading.append(name,el('span','',job.target.toUpperCase()));row.append(heading);
    const labels={queued:'Waiting',working:'Converting · '+Math.round(job.progress||0)+'%',saving:'Saving…',done:'Saved',error:'Failed',cancelled:'Cancelled'};
    row.append(el('span','job-status',labels[job.state]));
    const progress=el('progress');progress.max=100;progress.value=job.progress||0;progress.setAttribute('aria-label',job.name+' progress');row.append(progress);
    if(job.error)row.append(el('p','job-error',job.error));
    if(job.warning)row.append(el('p','job-warning',job.warning));
    const controls=el('div','job-actions');
    if(job.state==='queued'||job.state==='working')controls.append(action('Cancel',()=>cancel(job)));
    if((job.state==='error'||job.state==='cancelled')&&job.file)controls.append(action('Retry',()=>{job.state='queued';job.error='';job.progress=0;job.id=crypto.randomUUID();job.options={language:settings.language,pdfWordMode:settings.pdfWordMode};queue.push(job);render();run();}));
    if(job.result?.id){controls.append(action('Open file',()=>native?.openResult(job.result.id)),action('Open folder',()=>native?.openResult(job.result.id,true)));}
    row.append(controls);$('jobs').append(row);if(!terminal(job))pending++;
  }
  $('activity-count').textContent=pending?pending+' remaining':history.length+' file'+(history.length===1?'':'s');
  $('cancel-all').disabled=!history.some(j=>j.state==='queued'||j.state==='working');
  $('clear-jobs').disabled=!history.some(terminal);
  const latest=history.findLast(j=>j.state==='done'&&j.result);
  $('latest-result').hidden=!latest;
  if(latest){$('result-name').textContent=latest.result.name;$('result-path').textContent=latest.result.path||settings.outputFolder;$('result-path').title=latest.result.path||settings.outputFolder;$('result-open').onclick=()=>native?.openResult(latest.result.id).catch(error=>status('Could not open','See details',error.message,'error'));$('result-folder').onclick=()=>native?.openResult(latest.result.id,true).catch(error=>status('Could not open','See details',error.message,'error'));}
  $('destination').textContent=settings.outputFolder||'Choose in Options';$('destination').title=settings.outputFolder;
}
function updateJob(job,event){if(terminal(job))return;if(event.state==='working'&&job.state==='saving')return;Object.assign(job,event);if(event.state==='working')$('orb-progress').textContent=Math.round(event.progress)+'%';if(event.state==='done'){job.file=null;status('Saved to your folder',event.result.name,event.result.path+(event.warning?' · '+event.warning:''),'success');}else if(event.state==='error')status('Couldn’t convert',job.name,event.error,'error');render();if(terminal(job))job.resolve?.();}
native?.onConversion?.(event=>{if(active?.id===event.id)updateJob(active,event);});
async function cancel(job){if(job.state==='queued'){job.state='cancelled';render();return;}if(job!==active||job.state!=='working')return;if(job.preparing){updateJob(job,{state:'cancelled'});return;}if(native?.cancelConversion)await native.cancelConversion(job.id);}
async function run(){
  if(busy)return;busy=true;$('orb-rim').classList.add('working');$('orb-logo').hidden=true;$('orb-progress').hidden=false;
  try{while(queue.length){const job=queue.shift();if(job.state!=='queued')continue;active=job;job.state='working';job.progress=0;status('Converting…',job.target.toUpperCase(),job.name);render();
    try{
      if(native?.startConversion){job.preparing=true;const bytes=await job.file.arrayBuffer();job.preparing=false;if(job.state==='cancelled')continue;const finished=new Promise(resolve=>job.resolve=resolve);await native.startConversion({id:job.id,name:job.name,bytes,target:job.target,options:job.options});await finished;}
      else{const result=await convert(job.file,job.target,p=>{job.progress=p;$('orb-progress').textContent=Math.round(p)+'%';render();},job.options);const output=native?await native.saveAutomatic(result.name,await result.blob.arrayBuffer()):null;job.state='done';job.progress=100;job.warning=result.warning;job.result=output;job.file=null;status(native?'Saved to your folder':'Converted',result.name,result.warning||output?.path||'Ready.','success');}
    }catch(error){if(!terminal(job)){job.state='error';job.error=error.name==='PasswordException'?'This PDF is password protected. Unlock it before converting.':error.message||'Could not convert this file.';status('Couldn’t convert',job.name,job.error,'error');}}
    finally{job.resolve=null;job.preparing=false;render();}await new Promise(r=>setTimeout(r,30));
  }}finally{active=null;busy=false;$('orb-rim').classList.remove('working');$('orb-logo').hidden=false;$('orb-progress').hidden=true;render();}
}
async function add(files,target){const incoming=[...files];if(!incoming.length)return;
  if(history.filter(j=>!terminal(j)).length+incoming.length>50){status('Too many files','50 at a time','Drop up to 50 files at a time.','error');return;}
  // Retain at most 100 past entries; queued files are never discarded.
  history=history.filter(j=>!terminal(j)).concat(history.filter(terminal).slice(-Math.max(0,100-incoming.length)));
  for(const file of incoming){const job={id:crypto.randomUUID(),file,name:file.name,target,options:{language:settings.language,pdfWordMode:settings.pdfWordMode},state:'queued',progress:0};history.push(job);queue.push(job);}
  activity=true;await expand(true);render();run();
}
for(let i=0;i<specs.length;i++){const [format,label]=specs[i],angle=(-90+i*30)*Math.PI/180;const button=document.createElement('button');button.className='format';button.dataset.format=format;button.style.left=(210+150*Math.cos(angle))+'px';button.style.top=(210+150*Math.sin(angle))+'px';button.title='Drop files here to convert to '+label+' (.'+format+')';button.setAttribute('aria-label','Convert to '+label);button.innerHTML='<svg class="mini-file" viewBox="0 0 16 18" aria-hidden="true"><path d="M10 1H2v16h12V5l-4-4Zm0 0v5h4M5 10h6M5 13h4"/></svg>';const title=document.createElement('strong');title.textContent=label;const ext=document.createElement('small');ext.textContent='.'+format;button.append(title,ext);button.ondragover=e=>{e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='copy';button.classList.add('drag-hover');};button.ondragleave=()=>button.classList.remove('drag-hover');button.ondrop=e=>{e.preventDefault();e.stopPropagation();button.classList.remove('drag-hover');add(e.dataTransfer.files,format);};button.onclick=()=>{selected=format;$('file-input').click();};$('formats').append(button);}
let pointerDrag=null,suppressClick=false;
$('orb').addEventListener('pointerdown',event=>{if(event.button!==0)return;suppressClick=false;pointerDrag={id:event.pointerId,x:event.screenX,y:event.screenY,moved:false};$('orb').setPointerCapture?.(event.pointerId);native?.startMove();});
$('orb').addEventListener('pointermove',event=>{if(!pointerDrag||event.pointerId!==pointerDrag.id)return;if(!pointerDrag.moved&&Math.hypot(event.screenX-pointerDrag.x,event.screenY-pointerDrag.y)<5)return;pointerDrag.moved=true;document.body.classList.add('moving');native?.move();});
function finishMove(event){if(!pointerDrag||event.pointerId!==pointerDrag.id)return;suppressClick=pointerDrag.moved;pointerDrag=null;document.body.classList.remove('moving');native?.endMove();if($('orb').hasPointerCapture?.(event.pointerId))$('orb').releasePointerCapture(event.pointerId);setTimeout(()=>{suppressClick=false;},0);}
$('orb').addEventListener('pointerup',finishMove);$('orb').addEventListener('pointercancel',finishMove);$('orb').addEventListener('lostpointercapture',finishMove);
$('file-input').onchange=e=>{add(e.target.files,selected);e.target.value='';};$('orb').onclick=event=>{if(suppressClick){event.preventDefault();suppressClick=false;return;}expand(!expanded);};$('collapse').onclick=()=>expand(false);$('orb').ondragover=e=>{e.preventDefault();e.stopPropagation();$('orb-rim').classList.add('drag-hover');expand(true);};$('orb').ondragleave=()=>$('orb-rim').classList.remove('drag-hover');$('orb').ondrop=e=>{e.preventDefault();e.stopPropagation();$('orb-rim').classList.remove('drag-hover');expand(true);status('Pick an outer circle','Drop onto your format','Drop the file onto Word, PDF, an image format or a data format.');};
window.addEventListener('dragover',e=>e.preventDefault());window.addEventListener('drop',e=>{e.preventDefault();status('Choose a format','Use an outer circle','Drop your file directly onto the output format you want.');});window.addEventListener('keydown',e=>{if(e.key==='Escape')expand(false);});window.addEventListener('contextmenu',e=>{e.preventDefault();native?.options();});$('open-folder').onclick=()=>native?.openFolder();$('options').onclick=()=>native?.options();
$('show-activity').onclick=async()=>{activity=!activity;await syncLayout();render();};
$('close-activity').onclick=async()=>{activity=false;await syncLayout();};
$('cancel-all').onclick=async()=>{for(const job of history)await cancel(job);};
$('clear-jobs').onclick=()=>{history=history.filter(j=>!terminal(j));render();};
$('choose-folder').onclick=()=>native?.chooseFolder().catch(error=>status('Could not choose folder','See details',error.message,'error'));
function setSettings(value){settings={...settings,...value};$('ocr-language').value=settings.language;$('pdf-mode').value=settings.pdfWordMode;render();}
for(const id of ['ocr-language','pdf-mode'])$(id).onchange=async()=>{const value={language:$('ocr-language').value,pdfWordMode:$('pdf-mode').value};setSettings(value);try{if(native?.updateSettings)setSettings(await native.updateSettings(value));}catch(error){status('Settings not saved','Try again',error.message,'error');}};
native?.onSettings?.(setSettings);native?.settings?.().then(setSettings).catch(()=>{});native?.onAction?.(async action=>{if(action==='activity'){activity=true;await expand(true);render();}});
render();
if(new URLSearchParams(location.search).has('test'))window.lumaTest={convert,targets,add,expand,queue:()=>queue,busy:()=>busy};
