// Run once: writes salted hashes for the server, and the readable list for the school only.
import {writeFileSync,existsSync} from 'node:fs';import {hashPw,newPw} from './lib/core.mjs';
if(existsSync('lib/seed.mjs')){console.log('users already made');process.exit()}
const o={},rows=[['الفرع','Username','Password']];const add=(u,name,admin)=>{const p=newPw();o[u]={name,...(admin?{admin:true}:{}),v:1,...hashPw(p)};rows.push([name,u,p])};
for(let i=1;i<=10;i++)add('branch'+i,'Branch '+i);add('admin','الإدارة',true);
writeFileSync('lib/seed.mjs','export default '+JSON.stringify(o,null,1)+';\n');writeFileSync('passwords.csv','\ufeff'+rows.map(r=>r.join(',')).join('\n')+'\n',{mode:0o600});
