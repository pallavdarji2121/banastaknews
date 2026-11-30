export async function up(s:any,uid:string,file:File|null,kinds:string[],max:number){if(!file||!file.size||!kinds.includes(file.type)||file.size>max)return null;
const p=`${uid}/${Date.now()}-${Math.random().toString(36).slice(2)}.${file.type.split('/')[1]}`;const {error}=await s.storage.from('media').upload(p,file,{contentType:file.type});return error?null:s.storage.from('media').getPublicUrl(p).data.publicUrl}

// URL of a file the browser already uploaded straight to Storage (see lib/directUpload.ts).
// Only accepted when it points into the member's own folder of our own bucket.
export function urlOf(f:FormData,field:string,uid:string):string|null{const v=String(f.get(field)||'');const base=`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/${uid}/`;return v.startsWith(base)&&!v.includes('..')&&v.length<400?v:null}
