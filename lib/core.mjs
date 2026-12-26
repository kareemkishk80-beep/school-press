// All access rules live here. A branch is always taken from the signed session, never from the page.
import {randomBytes,scryptSync,timingSafeEqual,createHmac,createHash} from 'node:crypto';
const DAY=864e5,json=(o,s=200,h={})=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...h}});
const err=(s,e)=>json({error:e},s);
export const hashPw=(p,salt=randomBytes(16).toString('hex'))=>({salt,hash:scryptSync(p,salt,32).toString('hex')});
const okPw=(p,r)=>timingSafeEqual(scryptSync(p,r.salt,32),Buffer.from(r.hash,'hex'));
const ALPH='abcdefghjkmnpqrstuvwxyz23456789';
export const newPw=()=>{let s='';while(s.length<12){const b=randomBytes(1)[0];if(b<248)s+=ALPH[b%31]}return s.replace(/(.{4})(?=.)/g,'$1-')};
const ID=/^[a-z0-9]{6,24}$/,USER=/^[a-z0-9]{2,20}$/;
const DUMMY=hashPw('x');
let keyCache;
async function key(st){if(keyCache?.st===st)return keyCache.k;let k=await st.get('secret/session');if(!k){await st.set('secret/session',randomBytes(32).toString('hex'),{onlyIfNew:true});k=await st.get('secret/session')}keyCache={st,k};return k}
const sign=(k,b)=>createHmac('sha256',k).update(b).digest('base64url');
const cookie=(v,age,secure)=>`press=${v}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${secure?'; Secure':''}`;
// a month's issue is due by the end of its 10th day (UTC+3). An issue is filed under its month
const month=m=>/^\d{4}-(0[1-9]|1[0-2])$/.test(m||'')?m:'0000-00';
// the editorial guidelines, same numbers as SEC in public/app.js: [words in each language], [photos]
const SEC=[[[120,150],[2,2]],[[120,150],[1,1]],[[80,120],[2,4]],[null,[6,6]]];
const words=t=>String(t||'').split(/\s+/).filter(x=>/[\p{L}\p{N}]/u.test(x)).length,inR=(n,r)=>n>=r[0]&&n<=r[1];
const full=s=>SEC.every(([w,n],i)=>{const q=s.sec?.[i];return q&&Array.isArray(q.photos)&&inR(q.photos.filter(p=>p?.img).length,n)&&(!w||(String(q.arT||'').trim()&&String(q.enT||'').trim()&&inR(words(q.ar),w)&&inR(words(q.en),w)))});
const LOCK=['submitted','approved'],NEW={status:'draft',n:0,notes:[]};
export async function handle(req,{store:st,seed,ip=''}){
 const url=new URL(req.url),path=url.pathname.replace(/^\/api\/?/,'').split('/'),m=req.method,secure=url.protocol==='https:';
 if(m!=='GET'&&(req.headers.get('x-press')!=='1'||(req.headers.get('origin')&&new URL(req.headers.get('origin')).host!==url.host)))return err(403,'origin');
 const user=async u=>USER.test(u||'')&&Object.hasOwn(seed,u)?(await st.get('user/'+u,{type:'json'}))||seed[u]:null;
 const save=(u,r)=>st.setJSON('user/'+u,r);
 const session=async(u,r)=>{const b=Buffer.from(JSON.stringify({u,v:r.v,x:Date.now()+7*DAY})).toString('base64url');return cookie(b+'.'+sign(await key(st),b),7*86400,secure)};
 const body=async n=>{const t=await req.text();if(t.length>n)throw 413;try{return JSON.parse(t)}catch{throw 400}};
 try{
 if(path[0]==='login'&&m==='POST'){const{u='',p=''}=await body(2000),name=String(u).trim().toLowerCase(),tk='try/'+createHash('sha256').update(name+'|'+ip).digest('hex').slice(0,32);
  const t=await st.get(tk,{type:'json'})||{n:0,at:0};if(Date.now()-t.at>6e5)t.n=0;if(t.n>=8)return err(429,'wait');
  const r=await user(name),good=okPw(String(p).trim(),r||DUMMY)&&!!r;
  if(!good){await st.setJSON(tk,{n:t.n+1,at:Date.now()});return err(401,'login')}
  if(t.n)await st.delete(tk);return json({u:name,name:r.name,admin:!!r.admin},200,{'set-cookie':await session(name,r)})}
 if(path[0]==='logout'&&m==='POST')return json({},200,{'set-cookie':cookie('',0,secure)});
 // session
 const c=(req.headers.get('cookie')||'').match(/(?:^|;\s*)press=([^;]+)/)?.[1]||'',[b,s]=c.split('.');let me=null;
 if(b&&s){const w=Buffer.from(sign(await key(st),b)),g=Buffer.from(s);if(w.length===g.length&&timingSafeEqual(w,g)){const o=JSON.parse(Buffer.from(b,'base64url'));if(o.x>Date.now()){const r=await user(o.u);if(r&&r.v===o.v)me={u:o.u,...r}}}}
 if(!me)return err(401,'session');
 if(path[0]==='me'&&m==='GET')return json({u:me.u,name:me.name,admin:!!me.admin});
 if(path[0]==='password'&&m==='POST'){const{old='',now=''}=await body(2000);if(!okPw(String(old).trim(),me))return err(403,'old');const p=String(now).trim();if(p.length<8||p.length>100)return err(400,'short');const r={name:me.name,admin:me.admin,v:me.v+1,...hashPw(p)};await save(me.u,r);return json({},200,{'set-cookie':await session(me.u,r)})}
 if(path[0]==='admin'){if(!me.admin)return err(403,'admin');
  const all=Object.keys(seed).filter(u=>!seed[u].admin);
  if(path[1]==='branches'&&m==='GET')return json(await Promise.all(all.map(async u=>({u,name:(await user(u)).name}))));
  if(path[1]==='month'&&m==='GET'){const w=month(url.searchParams.get('d'));return json({month:w,branches:await Promise.all(all.map(async u=>({u,items:await list(u,w)})))})}
  const o=await body(12000);
  if(path[1]==='review'&&m==='POST'){if(!all.includes(o.u)||!ID.test(o.id||''))return err(404,'issue');const t=String(o.text||'').trim().slice(0,4000),i=await st.get(`issue/${o.u}/${o.id}`,{type:'json'}),f=await flow(o.u,o.id);if(!i)return err(404,'issue');
   if(!['return','approve'].includes(o.act))return err(400,'act');if(!(f.status==='submitted'||(o.act==='return'&&f.status==='approved')))return err(409,'state');if(o.act==='return'&&!t)return err(400,'text');
   f.status=o.act==='return'?'returned':'approved';f.notes.push({by:'admin',act:o.act,text:t,at:Date.now()});await setFlow(o.u,o.id,f,i.s);return json({flow:f})}
  const r=await user(o.u);if(!r||r.admin)return err(404,'user');
  if(path[1]==='name'&&m==='POST'){const n=String(o.name||'').trim().slice(0,60);if(!n)return err(400,'name');await save(o.u,{...r,name:n});return json({})}
  if(path[1]==='reset'&&m==='POST'){const p=newPw();await save(o.u,{...r,v:r.v+1,...hashPw(p)});return json({password:p})}
  return err(404,'path')}
 // a branch reaches its own work only; the main office may read any branch
 let br=me.u;if(me.admin){br=url.searchParams.get('branch')||'';if(!Object.hasOwn(seed,br)||seed[br].admin)return err(400,'branch');if(m!=='GET')return err(403,'read only')}
 if(path[0]==='issues'&&m==='GET')return json(await list(br));
 const id=path[1]||'';if(!ID.test(id))return err(404,'id');
 if(path[0]==='issue'){const k=`issue/${br}/${id}`;
  if(m==='GET'){const r=await st.getWithMetadata(k,{type:'json'});return r?json({s:r.data.s,rev:r.data.r,flow:await flow(br,id)}):err(404,'issue')}
  if(m==='PUT'){const{s,rev,next,thumb}=await body(9e5);if(!s||typeof s!=='object'||!Array.isArray(s.sec))return err(400,'issue');
      const f=await flow(br,id);if(LOCK.includes(f.status))return err(423,f.status);
   // the revision is stored with the issue, so an older copy open on another device cannot overwrite it
   const old=await st.getWithMetadata(k,{type:'json'});const nr=ID.test(next||'')?next:randomBytes(9).toString('hex');
   if(old&&old.data.r===nr)return json({rev:nr}); // a retry of a save that did arrive
   if(old?old.data.r!==rev:rev)return err(409,'changed');
   const r=await st.setJSON(k,{r:nr,s},{...(!old?{onlyIfNew:true}:old.etag?{onlyIfMatch:old.etag}:{})});if(r?.modified===false)return err(409,'changed');
   if(old&&month(old.data.s.month)!==month(s.month))await st.delete(ix(br,id,old.data.s));
   if(typeof thumb==='string'&&/^data:image\/jpeg;base64,/.test(thumb)&&thumb.length<2e5)await st.set(`thumb/${br}/${id}`,new Blob([Buffer.from(thumb.slice(23),'base64')]));
   await index(br,id,s,f);return json({rev:nr})}
  if(m==='POST'&&(path[2]==='submit'||path[2]==='recall')){const{text=''}=await body(12000),i=await st.get(k,{type:'json'}),f=await flow(br,id);if(!i)return err(404,'issue');
   if(path[2]==='submit'){if(LOCK.includes(f.status))return err(409,'state');if(!full(i.s))return err(422,'guidelines');const t=String(text).trim().slice(0,4000);f.status='submitted';f.n++;f.first??=Date.now();f.notes.push({by:'branch',act:'submit',text:t,at:Date.now()})}
   else{if(f.status!=='submitted')return err(409,'state');f.status=f.notes.some(x=>x.act==='return')?'returned':'draft'}
   await setFlow(br,id,f,i.s);return json({flow:f})}
  if(m==='DELETE'){const i=await st.get(k,{type:'json'});if(!i)return json({});if(LOCK.includes((await flow(br,id)).status))return err(423,'locked');await st.delete(ix(br,id,i.s));await st.delete(`flow/${br}/${id}`);await st.delete(k);await st.delete(`thumb/${br}/${id}`);return json({})}}
 if(path[0]==='thumb'&&m==='GET')return pic(`thumb/${br}/${id}`,'no-cache');
 if(path[0]==='img'){const k=`img/${br}/${id}`;if(m==='GET')return pic(k,'private, max-age=31536000, immutable');
  if(m==='PUT'){const a=await req.arrayBuffer();if(a.byteLength>45e5)return err(413,'big');if(!kind(new Uint8Array(a)))return err(415,'type');await st.set(k,a,{onlyIfNew:true});return json({})}}
 return err(404,'path');
 }catch(e){if(typeof e==='number')return err(e,'body');console.error(e);return err(500,'server')}
 function kind(a){return a[0]===0xff&&a[1]===0xd8?'image/jpeg':a[0]===0x89&&a[1]===0x50?'image/png':''}
 async function pic(k,cc){const a=await st.get(k,{type:'arrayBuffer'}),t=a&&kind(new Uint8Array(a));return t?new Response(a,{headers:{'content-type':t,'cache-control':cc,'x-content-type-options':'nosniff'}}):err(404,'img')}
 async function flow(u,id){return await st.get(`flow/${u}/${id}`,{type:'json'})||structuredClone(NEW)}
 async function setFlow(u,id,f,s){await st.setJSON(`flow/${u}/${id}`,f);await index(u,id,s,f)}
 function ix(u,id,s){return`ix/${u}/${month(s.month)}/${id}`}
 async function index(u,id,s,f){const cut=(v,n)=>String(v??'').slice(0,n);await st.set(ix(u,id,s),'1',{metadata:{name:cut(s.name,60),issue:cut(s.issue,12),month:month(s.month),at:Date.now(),status:f.status,n:f.n,...(f.first&&{first:f.first})}})}
 async function list(u,w){const{blobs}=await st.list({prefix:`ix/${u}/${w?w+'/':''}`});const l=await Promise.all(blobs.map(async b=>{const g=await st.getMetadata(b.key);return g&&{id:b.key.split('/')[3],...g.metadata}}));return l.filter(Boolean).sort((a,b)=>String(b.month).localeCompare(String(a.month))||b.at-a.at)}
}
