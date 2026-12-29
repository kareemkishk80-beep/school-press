// The site on Cloudflare: the pages are static files, and one Durable Object keeps all the data and answers /api. It gives lib/core.mjs the same store it has on Netlify.
import {DurableObject} from 'cloudflare:workers';
import {handle} from '../lib/core.mjs';
import seed from '../lib/seed.mjs';
const PART=1e6; // a row holds 2 MB at most, so photos are cut into parts
const raw=async v=>typeof v==='string'?new TextEncoder().encode(v):new Uint8Array(v instanceof Blob?await v.arrayBuffer():v);
export function sqlStore(state){const sql=state.storage.sql,one=(q,...a)=>sql.exec(q,...a).toArray()[0];
 sql.exec('CREATE TABLE IF NOT EXISTS item(k TEXT PRIMARY KEY,tag TEXT NOT NULL,meta TEXT NOT NULL) WITHOUT ROWID');
 sql.exec('CREATE TABLE IF NOT EXISTS part(k TEXT NOT NULL,n INTEGER NOT NULL,v BLOB NOT NULL,PRIMARY KEY(k,n))');
 const read=(k,type)=>{const p=sql.exec('SELECT v FROM part WHERE k=? ORDER BY n',k).toArray().map(r=>new Uint8Array(r.v)),o=new Uint8Array(p.reduce((t,x)=>t+x.length,0));let i=0;for(const x of p){o.set(x,i);i+=x.length}
  if(type==='arrayBuffer')return o.buffer;const t=new TextDecoder().decode(o);return type==='json'?JSON.parse(t):t};
 const st={
  async get(k,o){return one('SELECT k FROM item WHERE k=?',k)?read(k,o?.type):null},
  async getWithMetadata(k,o){const r=one('SELECT tag,meta FROM item WHERE k=?',k);return r?{data:read(k,o?.type),etag:r.tag,metadata:JSON.parse(r.meta)}:null},
  async getMetadata(k){const r=one('SELECT tag,meta FROM item WHERE k=?',k);return r?{etag:r.tag,metadata:JSON.parse(r.meta)}:null},
  async set(k,v,o={}){const b=await raw(v),tag=crypto.randomUUID();return state.storage.transactionSync(()=>{const old=one('SELECT tag FROM item WHERE k=?',k);if((o.onlyIfNew&&old)||(o.onlyIfMatch&&old?.tag!==o.onlyIfMatch))return{modified:false};
   sql.exec('DELETE FROM part WHERE k=?',k);sql.exec('INSERT OR REPLACE INTO item VALUES(?,?,?)',k,tag,JSON.stringify(o.metadata||{}));for(let i=0,n=0;i<b.length;i+=PART,n++)sql.exec('INSERT INTO part VALUES(?,?,?)',k,n,b.slice(i,i+PART).buffer);return{modified:true,etag:tag}})},
  setJSON(k,v,o){return st.set(k,JSON.stringify(v),o)},
  async delete(k){state.storage.transactionSync(()=>{sql.exec('DELETE FROM part WHERE k=?',k);sql.exec('DELETE FROM item WHERE k=?',k)})},
  async list({prefix=''}={}){return{blobs:sql.exec('SELECT k,tag FROM item WHERE substr(k,1,?)=? ORDER BY k',prefix.length,prefix).toArray().map(r=>({key:r.k,etag:r.tag}))}}};
 return st}
export class Press extends DurableObject{
 constructor(state,env){super(state,env);this.store=sqlStore(state)}
 async fetch(req){const p=new URL(req.url).pathname;
  // moving the data in: works only while the site is published with MOVE_KEY, and never replaces what is already here
  if(p==='/api/move'){const k=this.env.MOVE_KEY||'';if(k.length<32||req.method!=='PUT'||req.headers.get('x-move')!==k)return new Response('{}',{status:404});
   const r=await this.store.set(decodeURIComponent(req.headers.get('x-key')),await req.arrayBuffer(),{onlyIfNew:true,metadata:JSON.parse(decodeURIComponent(req.headers.get('x-meta')||'%7B%7D'))});return Response.json(r)}
  return handle(req,{store:this.store,seed,ip:req.headers.get('cf-connecting-ip')||''})}}
export default{fetch(req,env){return new URL(req.url).pathname.startsWith('/api/')?env.PRESS.get(env.PRESS.idFromName('press')).fetch(req):env.ASSETS.fetch(req)}};
