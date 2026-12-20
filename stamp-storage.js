/* Stamp Book adapter for the Spiral Notepad GitHub sync engine.
   One content-addressed leaf per stamp; navigation stays on the current device. */
(() => {
'use strict';
const ID='stamp-book';
const stampCache=new WeakMap();
function copyStamp(s){const old=stampCache.get(s);if(old&&['src','w','h','fit','zoom','x','y','bg'].every(k=>old[k]===s[k]))return old;const next={...s};stampCache.set(s,next);return next;}
const makeData=book=>({entries:{book:{pages:book.pages.map((p,i)=>({id:'page-'+i,title:p.title,bg:p.bg,sheets:p.stamps.map(copyStamp)}))}}});
const validColor=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
function validate(data){
 const entries=data?.entries;
 if(!entries||Object.keys(entries).length!==1||!Object.hasOwn(entries,'book'))throw Error('Invalid stamp book backup.');
 const pages=entries.book?.pages;
 if(!Array.isArray(pages)||!pages.length||pages.length>200)throw Error('Invalid stamp book page count.');
 for(const p of pages){
  if(!p||typeof p.title!=='string'||p.title.length>80||!validColor(p.bg)||!Array.isArray(p.sheets)||p.sheets.length!==20)throw Error('Invalid stamp book page.');
  for(const s of p.sheets){
   if(!s||typeof s!=='object'||typeof s.src!=='string'||s.src.length>64*1024*1024||(s.src&&!/^data:image\/[a-z0-9.+-]+;base64,/i.test(s.src))||!validColor(s.bg)||!['cover','contain'].includes(s.fit))throw Error('Invalid stamp in backup.');
   for(const [k,min,max] of [['w',0,50000],['h',0,50000],['zoom',25,400],['x',-100,100],['y',-100,100]])if(typeof s[k]!=='number'||!Number.isFinite(s[k])||s[k]<min||s[k]>max)throw Error('Invalid image size or position.');
   if(s.src&&(!s.w||!s.h))throw Error('Missing stamp image dimensions.');
  }
 }
}
let cachedRevision=-1,cachedData=null;
function snapshot(){if(cachedRevision!==contentRev||!cachedData){cachedData=makeData(state);cachedRevision=contentRev;}return cachedData;}
function fromBackup(raw){
 // Original Stamp Book export was {version,page,selected,pages:[{stamps:…}]}.
 if(raw?.version!==1||!Array.isArray(raw.pages)||raw.pages.some(p=>!Array.isArray(p?.stamps)||p.stamps.length!==20))throw Error('This is not a Stamp Book backup.');
 const data=makeData(raw);validate(data);return data;
}
async function persist(candidate){
 if(db){await new Promise((resolve,reject)=>{const tx=db.transaction('book','readwrite');tx.objectStore('book').put(candidate,'data');tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(tx.error||Error('Could not save local storage.'));});}
 else{localStorage.setItem('stamp-book-offline-v1',JSON.stringify(candidate));}
}
const interacting=()=>applying||loadingImages>0||document.querySelector('.stamp.dragging')!==null||$('confirmDialog').open||document.activeElement===$('pageTitle')||document.activeElement?.matches('input[type=range],input[type=color]');
window.syncAdapter={
 id:ID, validate, emptyStamp:blank, fromBackup, interacting,
 async capture(){await appReady;return {data:snapshot(),rev:contentRev,unsavedState:false};},
 async unchanged(s){return !applying&&!loadingImages&&s.rev===contentRev;},
 empty(data){const p=data.entries.book.pages;return p.length===1&&p[0].title==='My stamp collection'&&p[0].bg===DEFAULT_PAGE&&p[0].sheets.every(s=>!s.src&&s.bg===DEFAULT_STAMP);},
 async apply(data,s,{preserveNavigation=false}={}){
  await appReady;validate(data);
  if(applying||loadingImages||$('confirmDialog').open||document.querySelector('.stamp.dragging')||s.rev!==contentRev)throw Error('Local stamps changed during sync. No data replaced. Sync again.');
  const next=normalize({version:1,page:preserveNavigation?state.page:0,selected:preserveNavigation?state.selected:0,pages:data.entries.book.pages.map(p=>({title:p.title,bg:p.bg,stamps:p.sheets}))});
  applying=true;clearTimeout(saveTimer);++saveRevision;
  const main=document.querySelector('main'),header=document.querySelector('header');main.inert=true;header.inert=true;
  try{await persist(next);state=next;++contentRev;render();$('saveStatus').textContent='Saved on this device';}
  catch(e){$('saveStatus').textContent='Restore failed — local collection kept';throw e;}
  finally{applying=false;main.inert=false;header.inert=false;}
 },
 async backup(){await appReady;const data=snapshot();validate(data);download(new Blob([JSON.stringify({version:1,app:ID,data})],{type:'application/json'}),'stamp-book-backup-'+new Date().toISOString().slice(0,10)+'.json');},
 async backupSnapshot(){await appReady;return snapshot();}
};
const dialog=document.createElement('dialog');dialog.id='storage-dialog';dialog.setAttribute('aria-labelledby','sm-title');
dialog.innerHTML='<div class="ds-head"><h2 id="sm-title">Storage Manager</h2><button id="sm-close" type="button" aria-label="Close">×</button></div><p id="sm-type"></p><div class="storage-stats"><div><small>Pages</small><strong id="sm-pages">—</strong></div><div><small>Filled stamps</small><strong id="sm-stamps">—</strong></div><div><small>Book data</small><strong id="sm-bytes">—</strong></div></div><p id="sm-quota">Calculating browser storage…</p><progress id="sm-progress" value="0" max="100" hidden aria-label="Browser storage used"></progress><p id="sm-persistent"></p><div class="ds-grid"><button id="sm-refresh">Refresh usage</button><button id="sm-persist">Request persistent storage</button><button id="sm-retry">Retry local save</button><button id="sm-backup">Download Local Backup</button><button id="sm-restore">Restore Backup</button><button id="sm-sync">Device Sync</button></div><p id="sm-status" role="status">Your book is saved on this device. Keep a backup for recovery.</p><small>Browser usage includes other data on the same website origin. GitHub storage is separate. Removing website data can remove your saved stamps.</small>';
document.body.append(dialog);
const format=n=>n>=1024**3?(n/1024**3).toFixed(2)+' GiB':n>=1024**2?(n/1024**2).toFixed(2)+' MiB':n>=1024?(n/1024).toFixed(1)+' KiB':n+' B';
async function refreshStorage(){
 await appReady;const data=snapshot(),pages=state.pages;let count=0,bytes=0;
 for(const p of pages){bytes+=new Blob([JSON.stringify({title:p.title,bg:p.bg})]).size;for(const s of p.stamps){if(s.src)count++;bytes+=new Blob([JSON.stringify(s)]).size;}}
 $('sm-type').textContent='Local storage: '+(db?'IndexedDB':'Browser localStorage (limited capacity)');
 $('sm-pages').textContent=pages.length;$('sm-stamps').textContent=count+' / '+(pages.length*20);$('sm-bytes').textContent=format(bytes);
 try{const e=await navigator.storage?.estimate?.();if(e?.quota){$('sm-quota').textContent='Browser estimate: '+format(e.usage||0)+' used / '+format(e.quota)+' quota';$('sm-progress').value=Math.min(100,(e.usage||0)/e.quota*100);$('sm-progress').hidden=false;}else{$('sm-quota').textContent='Browser storage estimate unavailable.';$('sm-progress').hidden=true;}
 const persistent=await navigator.storage?.persisted?.();$('sm-persistent').textContent='Persistent storage: '+(persistent?'Granted':'Not granted or unsupported');$('sm-persist').disabled=typeof navigator.storage?.persist!=='function'||!!persistent;
 }catch(e){$('sm-quota').textContent='Browser storage estimate unavailable.';$('sm-progress').hidden=true;}
}
$('storageManager').onclick=()=>{dialog.showModal();refreshStorage();};$('sm-close').onclick=()=>dialog.close();$('sm-refresh').onclick=refreshStorage;
$('sm-persist').onclick=async()=>{try{const ok=await navigator.storage.persist();$('sm-status').textContent=ok?'Browser granted persistent storage.':'Browser did not grant persistent storage. Keep regular backups.';await refreshStorage();}catch(e){$('sm-status').textContent='Persistent storage is unavailable.';}};
$('sm-retry').onclick=async()=>{await appReady;if(applying)return;const rev=contentRev;try{clearTimeout(saveTimer);await persist(structuredClone(state));if(rev!==contentRev){saveNow();$('sm-status').textContent='New edits are being saved.';}else{$('saveStatus').textContent='Saved on this device';$('sm-status').textContent='Local save completed.';}await refreshStorage();}catch(e){$('sm-status').textContent='Save failed. Download a backup before closing.';}};
function openSync(action){dialog.close();document.querySelector('.ds-open').click();if(action)document.getElementById(action).click();}
$('sm-backup').onclick=()=>openSync('ds-backup');$('sm-restore').onclick=()=>openSync('ds-restore');$('sm-sync').onclick=()=>openSync();
})();
