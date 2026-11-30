'use client';
import {useEffect,useRef,useState} from 'react';import {signUpload} from '@/lib/directUpload';
// Big-file picker: uploads straight from the phone/PC to Supabase Storage (no Vercel size limit) with a progress bar.
// The finished file's link goes to the server in a hidden field called `name`.
export default function DirectUpload({name,kind,label,accept,hint,required}:{name:string,kind:'video'|'pdf',label:string,accept:string,hint?:string,required?:boolean}){
  const [st,setSt]=useState<'idle'|'up'|'done'|'err'>('idle');const [pct,setPct]=useState(0);const [url,setUrl]=useState('');const [msg,setMsg]=useState('');const [fn,setFn]=useState('');
  const box=useRef<HTMLDivElement>(null);const xhr=useRef<XMLHttpRequest|null>(null);const inp=useRef<HTMLInputElement>(null);const busy=st==='up';
  useEffect(()=>{const form=box.current?.closest('form');if(!form)return;const h=(e:Event)=>{if(busy){e.preventDefault();e.stopImmediatePropagation();alert('ફાઇલ અપલોડ થઈ રહી છે – 100% થાય ત્યાં સુધી રાહ જુઓ.')}};form.addEventListener('submit',h,true);return()=>form.removeEventListener('submit',h,true)},[busy]);
  const reset=()=>{xhr.current?.abort();setSt('idle');setUrl('');setPct(0);setMsg('');setFn('');if(inp.current)inp.current.value=''};
  const pick=async(e:React.ChangeEvent<HTMLInputElement>)=>{const f=e.target.files?.[0];if(!f)return;setFn(`${f.name} • ${(f.size/1048576).toFixed(1)} MB`);setUrl('');setMsg('');setPct(0);setSt('up');
    let s:any;try{s=await signUpload(kind,f.type,f.size)}catch{s={ok:false,err:'સર્વર સાથે જોડાણ નિષ્ફળ'}}
    if(!s.ok){setSt('err');setMsg(s.err);return}
    const fd=new FormData();fd.append('cacheControl','3600');fd.append('',f);   // same body the official Supabase client sends
    const x=new XMLHttpRequest();xhr.current=x;x.open('PUT',s.url);x.setRequestHeader('x-upsert','false');
    x.upload.onprogress=ev=>{if(ev.lengthComputable)setPct(Math.min(99,Math.round(ev.loaded/ev.total*100)))};
    x.onload=()=>{if(x.status>=200&&x.status<300){setPct(100);setUrl(s.publicUrl);setSt('done')}else{let t='';try{t=JSON.parse(x.responseText)?.message||''}catch{}setSt('err');setMsg(`અપલોડ નિષ્ફળ (${x.status}) ${t}`)}};
    x.onerror=()=>{setSt('err');setMsg('ઇન્ટરનેટ સમસ્યા – ફરી પ્રયત્ન કરો')};x.onabort=()=>{};x.send(fd)};
  return <div ref={box} className="relative">
    <label className="text-sm font-bold block mb-1.5">{label}</label>
    <input type="hidden" name={name} value={url}/>
    {required&&<input value={url} onChange={()=>{}} required tabIndex={-1} aria-hidden className="absolute inset-x-0 bottom-0 h-1 opacity-0 pointer-events-none"/>}
    <div className={`rounded-2xl border-2 border-dashed p-4 transition ${st==='done'?'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30':st==='err'?'border-red bg-red/5':'border-neutral-300 dark:border-neutral-600'}`}>
      {st==='idle'&&<input ref={inp} type="file" accept={accept} onChange={pick} className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-red file:text-white file:font-bold file:px-4 file:py-2.5"/>}
      {st!=='idle'&&<div className="space-y-2"><div className="flex items-center justify-between gap-2 text-sm"><span className="font-semibold truncate">{st==='done'?'✅':st==='err'?'❌':'⬆️'} {fn}</span><button type="button" onClick={reset} className="shrink-0 text-xs font-bold underline">{busy?'રદ કરો':st==='done'?'બદલો':'ફરી પ્રયત્ન'}</button></div>
        {st!=='err'&&<div className="h-2.5 rounded-full bg-neutral-200 dark:bg-neutral-700 overflow-hidden"><div className={`h-full rounded-full transition-all duration-200 ${st==='done'?'bg-emerald-500':'bg-gradient-to-r from-red to-orange-500'}`} style={{width:`${pct}%`}}/></div>}
        <div className="text-xs font-semibold">{busy?`અપલોડ થઈ રહ્યું છે… ${pct}% (પેજ બંધ ન કરો)`:st==='done'?'અપલોડ પૂરું – હવે નીચેનું બટન દબાવો':msg}</div></div>}
    </div>
    {hint&&<p className="text-xs text-neutral-500 mt-1">{hint}</p>}
  </div>}
