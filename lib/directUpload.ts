'use server';
import {me,svc} from './supabase';
// Vercel functions refuse request bodies above ~4.5 MB, so big files (video / PDF) must NOT travel through our server.
// This action only hands the browser a one-time signed URL; the browser then uploads straight to Supabase Storage.
const KINDS:Record<string,{types:string[],max:number,ext:string,admin?:boolean}>={
  video:{types:['video/mp4'],max:50e6,ext:'mp4'},
  pdf:{types:['application/pdf'],max:50e6,ext:'pdf',admin:true},
};
export async function signUpload(kind:string,type:string,size:number):Promise<{ok:true,url:string,publicUrl:string}|{ok:false,err:string}>{
  const m:any=await me();if(!m||(m.role!=='admin'&&!m.active))return {ok:false,err:'પહેલા લૉગિન કરો'};
  const c=KINDS[kind];if(!c)return {ok:false,err:'ખોટો પ્રકાર'};
  if(c.admin&&m.role!=='admin')return {ok:false,err:'ફક્ત એડમિન માટે'};
  if(!c.types.includes(type))return {ok:false,err:kind==='pdf'?'ફક્ત PDF ફાઇલ ચાલશે':'ફક્ત MP4 વિડિયો ચાલશે'};
  if(!(size>0)||size>c.max)return {ok:false,err:`ફાઇલ ${Math.round(c.max/1e6)}MB થી નાની હોવી જોઈએ`};
  const path=`${m.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${c.ext}`;   // same folder rule as before: <user id>/…
  const x=svc();const {data,error}=await x.storage.from('media').createSignedUploadUrl(path);
  if(error||!data?.signedUrl)return {ok:false,err:'અપલોડ લિંક બની નહીં: '+(error?.message||'')};
  return {ok:true,url:data.signedUrl,publicUrl:x.storage.from('media').getPublicUrl(path).data.publicUrl};
}
