const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
/* the editorial guidelines: four fixed sections, one page each. w = words in each language, n = photos. lib/core.mjs checks the same numbers */
const SEC=[
{ic:'star',s:tr("التميز"),ar:'نافذة على التميز',en:'A Glimpse of Excellence',w:[120,150],n:[2,2],hint:tr("مبادرة، مشروع، إنجاز أو قصة تميز مدرسية")},
{ic:'face',s:tr("وجه ملهم"),ar:'وجه ملهم',en:'Face of Inspiration',w:[120,150],n:[1,1],hint:tr("شخصية مميزة من الطلاب أو المعلمين أو الموظفين أو القيادات")},
{ic:'award',s:tr("الشرف"),ar:'قاعة الشرف',en:'Hall of Honor',w:[80,120],n:[2,4],hint:tr("جوائز، تكريمات، بطولات، شهادات أو إنجازات مميزة")},
{ic:'pic',s:tr("لحظات"),ar:'لحظات من مدارسنا',en:'Highlights from Our Campuses',n:[6,6],hint:tr("صور فقط، من غير كلام")}];
const DUE=10,MINPX=[1000,700];
const isAr=t=>/[\u0600-\u06FF]/.test(t),words=t=>String(t||'').split(/\s+/).filter(x=>/[\p{L}\p{N}]/u.test(x)).length;
/* a month's issue is due by the end of its 10th day. After the 20th everyone is working on the next month */
const addM=(m,n)=>{const[y,a]=m.split('-').map(Number),d=new Date(y,a-1+n,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const nowM=()=>{const d=new Date(),m=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');return d.getDate()>20?addM(m,1):m};
const dueAt=m=>{const[y,a]=m.split('-').map(Number);return Date.UTC(y,a-1,DUE+1)-108e5};
const secs=()=>SEC.map((q,i)=>({arT:'',ar:'',enT:'',en:'',photos:[],at:i==1?'r':'t',split:true,pos:i==1?'0.2':'0.5'}));
const empty=()=>({v:2,name:'جريدة المدرسة',nameEn:'School Newspaper',school:BR.school,branch:BR.sub,issue:'1',month:nowM(),logo:'br',accent:BR.a,accent2:BR.b,sec:secs()});
let BR=B('Britus Education','','edu'),FLOW=null,ME=null,S=null,hist=[],last='',step=0,ID='',REV='',RO=false;const pics={};
const loadPic=(id,url)=>new Promise(r=>{const i=new Image;i.onload=()=>{pics[id]=i;r()};i.onerror=r;i.src=url});
const used=o=>[...o.sec.flatMap(s=>s.photos.map(p=>p.img))].filter(Boolean);
function say(t){$('msg').textContent=t;$('msg').hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>$('msg').hidden=true,5000)}
async function api(m,p,b){const raw=b instanceof Blob,r=await fetch('/api/'+p,{method:m,headers:{'x-press':'1',...(b&&!raw?{'content-type':'application/json'}:{})},body:b?raw?b:JSON.stringify(b):undefined});let j={};try{j=await r.json()}catch{}if(!r.ok)throw Object.assign(new Error(j.error||'net'),{status:r.status});return j}

/* saving: one write at a time, newest state wins */
let sent={},busy=null,dirty=false,wt;const mark=t=>$('saved').textContent=t;
function later2(){dirty=true;mark(tr("بيتحفظ…"));clearTimeout(wt);wt=setTimeout(flush,900)}
async function flush(){clearTimeout(wt);if(busy){await busy;return dirty?flush():undefined}if(!dirty||RO||!ID)return;dirty=false;busy=(async()=>{const j=JSON.stringify(S);if(sent.j!==j)sent={j,next:uid()};try{const thumb=canv(best(),0,.32).toDataURL('image/jpeg',.8);REV=(await api('PUT','issue/'+ID,{s:S,rev:REV,next:sent.next,thumb})).rev;if(!dirty)mark(tr("محفوظ"))}catch(e){dirty=true;
 if(e.status==409){RO=true;mark(tr("مش محفوظ"));dlg(tr("<div><h2>العدد اتعدل من جهاز تاني</h2><p>افتح آخر نسخة عشان تكمل.</p><button class=\"go\" id=\"re\">افتح آخر نسخة</button></div>"));$('re').onclick=()=>{dirty=false;$('dlg').close();route()}}
 else if(e.status==423){dirty=false;mark('');route()}else if(e.status==401){mark(tr("مش محفوظ"));say(tr("سجّل الدخول تاني من صفحة جديدة، وبعدها ارجع هنا والحفظ هيكمل."));wt=setTimeout(flush,8000)}else{mark(tr("مفيش اتصال، هنحاول تاني"));wt=setTimeout(flush,5000)}}})();await busy;busy=null}
addEventListener('beforeunload',e=>{if(dirty||busy){flush();e.preventDefault()}});

/* form */
const IC={school:'<path d="M3 21h18M5 21V10l7-5 7 5v11M10 21v-5h4v5M12 5V2l4 1.2L12 4.5"/>',face:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-4.200 3.700-6 7.500-6s6.700 1.800 7.500 6"/>',award:'<circle cx="12" cy="9" r="5.500"/><path d="m8.500 13.500-1.500 7.500 5-2.800 5 2.800-1.500-7.500"/>',pic:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.500" cy="10" r="1.700"/><path d="m4 18 5.500-5 3.500 3 3-2.500 5 4.500"/>',star:'<path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>',down:'<path d="M12 4v11m-4.500-4.500L12 15l4.500-4.500M5 20h14"/>',plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4"/>',cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',say:'<path d="M4 5h16v11H11l-4 4v-4H4z"/>',ad:'<path d="M4 10v4h3l8 4V6l-8 4zM18 9.500a4 4 0 0 1 0 5"/>',ok:'<path d="m5 12.500 4.500 4.500L19 7.500"/>',
grid:'<rect x="3" y="5" width="18" height="14" rx="1.500"/><path d="M3 10h18M3 14.500h18M12 5v14"/>',send:'<path d="M20 4 3.500 10.500l6.500 3 3 6.500zM10 13.500 20 4"/>',mv:'<path d="M12 19V5M6 11l6-6 6 6"/>',pt:'<rect x="4" y="4" width="16" height="8" rx="1"/><path d="M4 16h16M4 20h10"/>',pb:'<rect x="4" y="12" width="16" height="8" rx="1"/><path d="M4 4h16M4 8h10"/>',pr:'<rect x="12" y="4" width="8" height="10" rx="1"/><path d="M4 5h5M4 9h5M4 13h5M4 18h16"/>',pl:'<rect x="4" y="4" width="8" height="10" rx="1"/><path d="M15 5h5M15 9h5M15 13h5M4 18h16"/>',hand:'<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',cover:'<rect x="5" y="3" width="14" height="18" rx="1.500"/><path d="M9 7h6M8 16h8"/>',one:'<rect x="4" y="4" width="16" height="16" rx="1.500"/><path d="M8 9h8M8 13h8"/>',two:'<rect x="4" y="4" width="16" height="16" rx="1.500"/><path d="M12 4v16M15 9h2M7 9h2M15 13h2M7 13h2"/>',mos:'<rect x="4" y="4" width="10" height="16" rx="1"/><path d="M17 4h3v7h-3zM17 14h3v6h-3z"/>',four:'<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const STEPS=[...SEC.map(q=>[q.ic,q.s]),['send',tr("التسليم")]],END=4;
const get=p=>p.split('.').reduce((o,k)=>o[k],S),set=(p,v)=>{const k=p.split('.'),l=k.pop();k.reduce((o,k)=>o[k],S)[l]=v};
const url=id=>{const p=pics[id];return p?p.src||(p._u=p._u||p.toDataURL('image/jpeg',.7)):''};
const seg=(l,B,c='')=>`<div class="lab"><span>${l}</span><div class="seg ${c}" role="group" aria-label="${l}">${B.map(([z,i,x,on])=>`<button data-z="${z}" aria-pressed="${!!on}">${i?ic(i):''}${x}</button>`).join('')}</div></div>`;

/* what each section still needs */
const range=r=>`<bdi dir="ltr">${r[0]==r[1]?r[0]:r[0]+'–'+r[1]}</bdi>`,inR=(n,r)=>n>=r[0]&&n<=r[1];
const count=(i,l)=>{const t=S.sec[i][l],n=words(t),r=SEC[i].w,A=(t.match(/[\u0600-\u06FF]/g)||[]).length,L=(t.match(/[a-z]/gi)||[]).length,no=n>4&&(l=='ar'?A<L:L<A);return{n,ok:inR(n,r)&&!no,no}};
const ctext=(i,l)=>{const c=count(i,l);return c.no?l=='ar'?tr("النص ده لازم يكون بالعربي"):tr("النص ده لازم يكون بالإنجليزي"):`<b>${c.n}</b> ${tr("كلمة")} · ${tr("المطلوب")} ${range(SEC[i].w)}`};
const pcount=i=>`<b>${S.sec[i].photos.length}</b> ${tr("صور")} · ${tr("المطلوب")} ${range(SEC[i].n)}`;
const needs=i=>{const s=S.sec[i],q=SEC[i],N=[];if(q.w){if(!s.arT.trim())N.push(tr("العنوان العربي"));if(!count(i,'ar').ok)N.push(tr("النص العربي")+': '+ctext(i,'ar'));if(!s.enT.trim())N.push(tr("العنوان الإنجليزي"));if(!count(i,'en').ok)N.push(tr("النص الإنجليزي")+': '+ctext(i,'en'))}if(!inR(s.photos.length,q.n))N.push(pcount(i));if(OVER.has(i))N.push(tr("الكلام مش مكفي الصفحة. صغّر الصور."));return N};
let OVER=new Set;
const checks=()=>`<div class="req">${SEC.map((q,i)=>{const N=needs(i);return`<button data-z="s-${i}" class="${N.length?'':'yes'}">${ic(N.length?q.ic:'ok')}<span><b>${UI=='en'?q.en:q.ar}</b>${N.map(x=>`<small>${x}</small>`).join('')}</span></button>`}).join('')}</div>`;
// Deadline notice for the school: days left in a ring, wording gets firmer as the 10th comes closer
const dueCard=(m,h='h1')=>{const d=Math.ceil((dueAt(m)-Date.now())/864e5),en=UI=='en',M=new Intl.DateTimeFormat(LOC(UI),{month:'long'}).format(new Date(+m.slice(0,4),+m.slice(5)-1,15)),day=`${DUE} ${M}`;
 const t=d<1?(en?`The ${M} deadline has passed`:`انتهى موعد جريدة ${M}`):d==1?(en?'Today is the last day':'اليوم آخر موعد للتسليم'):d<8?(en?'Time is almost up':'الوقت أوشك على الانتهاء'):d<21?(en?`The ${M} deadline is close`:`اقترب موعد جريدة ${M}`):(en?`Time to prepare the ${M} issue`:`حان وقت تجهيز جريدة ${M}`);
 const s=d<1?(en?'Hand it in as soon as you can.':'سلّموها في أقرب وقت.'):d==1?(en?'Hand in the newspaper before midnight.':'سلّموا الجريدة قبل منتصف الليل.'):(en?`Hand it in by the end of ${day}.`:`سلّموها قبل نهاية يوم ${day}.`);
 const u=en?(d==1?'day':'days'):d>10?'يومًا':d>2?'أيام':d==2?'يومان':'يوم';
 return`<div class="dl${d<8?' hot':''}"><div class="ring" style="--p:${Math.max(0,Math.min(100,d/30*100))}%"><span>${d<1?ic('send'):`<b>${d}</b><small>${u}</small>`}</span></div><div><${h}>${t}</${h}><p>${s}</p></div></div>`};
const dueLine=m=>{const d=Math.ceil((dueAt(m)-Date.now())/864e5);return`${tr("آخر موعد للتسليم")}: ${new Intl.DateTimeFormat(LOC(UI),{day:'numeric',month:'long',year:'numeric'}).format(new Date(+m.slice(0,4),+m.slice(5)-1,DUE))} · ${d>0?`${tr("الأيام الباقية")}: ${d}`:tr("الموعد عدّى")}`};
const secForm=i=>{const s=S.sec[i],q=SEC[i],hand=s.at=='m',P=s.photos,b='sec.'+i,rg=(k,l,j,a)=>`<label>${l}<input type="range" dir="ltr" min="${a}" max="1" step="0.005" id="f-${b}.photos.${j}.${k}" data-p="${b}.photos.${j}.${k}" value="${P[j][k]}"></label>`;
 const lang=(l,t,d,T)=>`<fieldset dir="${d}"><legend>${T}</legend><label>${t[0]}<input type="text" id="f-${b}.${l}T" data-p="${b}.${l}T" dir="${d}" maxlength="120" value="${esc(s[l+'T'])}"></label><label>${t[1]}<textarea class="big" id="f-${b}.${l}" data-p="${b}.${l}" dir="${d}">${esc(s[l])}</textarea></label><p class="cnt ${count(i,l).ok?'yes':''}" data-c="${l}" role="status" dir="${UI=='en'?'ltr':'rtl'}">${ctext(i,l)}</p></fieldset>`;
 return`<div class="sh"><h2>${UI=='en'?q.en:q.ar}</h2><p>${q.hint}</p></div><div class="lab"><p class="cnt ${inR(P.length,q.n)?'yes':''}">${pcount(i)}</p>${P.length<q.n[1]?`<div class="pick low">${ic('pic')}${tr("أضف صور")}<input type="file" accept="image/*" multiple id="u-${b}" data-u="${b}" aria-label="${tr("أضف صور")}"></div>`:''}<div class="grid ${hand?'solo':''}">${P.map((p,j)=>`<div class="has"><img src="${url(p.img)}" alt=""><button class="x" data-a="delP" data-i="${j}" aria-label="${tr("حذف الصورة")}">${ic('x')}</button>${j&&!hand?`<button class="x mv" data-a="upP" data-i="${j}" aria-label="${tr("قدّم الصورة")}" title="${tr("قدّم الصورة")}">${ic('mv')}</button>`:''}<input id="f-${b}.photos.${j}.cap" data-p="${b}.photos.${j}.cap" type="text" dir="auto" value="${esc(p.cap)}" placeholder="${tr("وصف")}" aria-label="${tr("وصف الصورة")}">${hand?`<div class="hand">${rg('x',tr("شمال ويمين"),j,0)+rg('y',tr("فوق وتحت"),j,0)+rg('w',tr("الحجم"),j,.18)}</div>`:''}</div>`).join('')}</div></div>`
 +(q.w?lang('ar',['العنوان','النص'],'rtl','عربي')+lang('en',['Headline','Text'],'ltr','English'):'')
 +(q.w?seg(tr("مكان الصور"),[['at-t','pt',tr("فوق"),s.at=='t'],['at-b','pb',tr("تحت"),s.at=='b'],['at-r','pr',tr("يمين"),s.at=='r'],['at-l','pl',tr("شمال"),s.at=='l'],['at-m','hand',tr("يدوي"),hand]],'six')+(s.at=='r'||s.at=='l'?'':seg(tr("العربي والإنجليزي"),[['two','two',tr("نصين جنب بعض"),s.split],['one','one',tr("تحت بعض"),!s.split]])):seg(tr("ترتيب الصور"),[['at-t','mos',tr("متنوع"),s.at=='t'],['at-g','four',tr("متساوي"),s.at=='g'],['at-m','hand',tr("يدوي"),hand]],'six'))
 +(hand?'':`<label>${tr("ظهور الصورة")}<select id="f-pos" data-p="${b}.pos">${[['0.2',tr("من فوق")],['0.5',tr("النص")],['0.85',tr("من تحت")]].map(([v,t])=>`<option value="${v}" ${s.pos==v?'selected':''}>${t}</option>`).join('')}</select></label>`)};
const PG=n=>n<END?secForm(n)
 :`<div class="sh"><h2>${tr("التسليم")}</h2><p>${dueLine(S.month)}</p></div>`+checks()+`<label>${FLOW.status=='returned'?tr("إيه اللي اتعدل؟"):tr("رسالة للإدارة")}<textarea id="reply" placeholder="${tr("اختياري")}"></textarea></label><div class="end"><button class="go" data-z="send" ${ready()?'':'disabled'}>${ic('send')}${FLOW.status=='returned'?tr("تسليم التعديل"):tr("تسليم الجريدة")}</button>${ready()?'':`<p>${tr("كمّل الناقص فوق عشان تقدر تسلّم.")}</p>`}</div>`;
const ready=()=>SEC.every((q,i)=>!needs(i).length);
const curS=()=>step<END?S.sec[step]:null;
function navs(){$('nav').innerHTML=STEPS.map(([k,t],i)=>{const ok=i<END&&!needs(i).length;return`<button data-n="${i}" class="${ok?'done':''}" ${i==step?'aria-current="step"':''}>${ic(ok?'ok':k)}${t}</button>`}).join('')}
function form(){$('edit').dataset.s=RO?'end':step==END?'end':step;$('edit').classList.toggle('ro',RO);$('edit').classList.toggle('byhand',!RO&&curS()?.at=='m');$('nav').hidden=RO;document.querySelector('.foot').hidden=RO;$('note').hidden=RO||FLOW.status!='returned';if(RO)return panel();
 const nt=FLOW.notes.filter(n=>n.act=='return').at(-1);if(nt)$('note').innerHTML=`<b>${tr("ملاحظات الإدارة")}</b><p>${esc(nt.text)}</p>`;
 best();navs();$('f').innerHTML=PG(step);$('prev').disabled=!step;$('next').hidden=step==END}
$('f').addEventListener('click',e=>{const z=e.target.closest('[data-z]')?.dataset.z;if(!z)return;const s=curS();
 if(z=='send')return send();if(z.startsWith('s-'))return go(+z.slice(2));if(z=='one')s.split=false;if(z=='two')s.split=true;
 if(z.startsWith('at-')){const n=z.slice(3);
  /* by hand starts from where the photos already are */
  if(n=='m'&&s.at!='m')for(const r of best().pages.find(p=>p.sec==step).R)if(r.p){const p=r.p;p.w=Math.min(1,r.w/CW);p.x=r.w<CW?(r.x-M)/(CW-r.w):0;const h=p.w*CW*asp(p.img);p.y=Math.min(1,Math.max(0,(r.y-r.Y0)/Math.max(1,r.AH-h)))}
  s.at=n;SEE=1}
 commit(1)});
function dark(c){let v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const L=()=>v.map(x=>(x/=255)<=.03928?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);while(L()>.17)v=v.map(x=>x*.94);return'#'+v.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('')}

function commit(re){const j=JSON.stringify(S);if(j!==last){hist.push(last);if(hist.length>80)hist.shift();last=j;later2()}$('undo').disabled=!hist.length;if(re){const f=document.activeElement?.closest?.('#f [data-z]')?.dataset.z;form();if(f)$('f').querySelector(`[data-z="${f}"]`)?.focus({preventScroll:true})}later()}
let ct,lt;const later=()=>{clearTimeout(lt);lt=setTimeout(draw,120)};
const go=n=>{step=Math.max(0,Math.min(END,n));SEE=1;form();scrollTo(0,0);$('side').scrollTop=0;later()};
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.n)};$('prev').onclick=()=>go(step-1);$('next').onclick=()=>go(step+1);
$('f').addEventListener('input',e=>{const p=e.target.dataset.p;if(!p)return;set(p,e.target.value);const l=p.match(/^sec\.(\d)\.(ar|en)$/);if(l){const c=$('f').querySelector(`[data-c=${l[2]}]`);c.innerHTML=ctext(+l[1],l[2]);c.classList.toggle('yes',count(+l[1],l[2]).ok)}later();clearTimeout(ct);ct=setTimeout(()=>{commit();if(!RO&&!$('edit').hidden)navs()},500)});
$('f').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.dataset.a)return;const{a}=b.dataset,i=+b.dataset.i;
 if(a=='pdf'||a=='png')return save(a,b);
 const P=curS()?.photos;if(a=='upP')P.splice(i-1,0,...P.splice(i,1));if(a=='delP'){P.splice(i,1);say(tr("اتحذف. ممكن ترجعه من تراجع."))}commit(1)});
$('f').addEventListener('change',async e=>{const t=e.target,p=t.dataset.u;if(!p)return;const n=+p.slice(4),s=S.sec[n],fs=[...t.files].slice(0,SEC[n].n[1]-s.photos.length),ids=[];let small=0;say(tr("بنرفع الصورة…"));const at=ID;
 for(const f of fs){try{const u=URL.createObjectURL(f),i=new Image;i.src=u;await i.decode();const nw=i.naturalWidth||600,nh=i.naturalHeight||600;if(Math.max(nw,nh)<MINPX[0]||Math.min(nw,nh)<MINPX[1]){small++;continue}
  const k=Math.min(1,2400/Math.max(nw,nh)),c=document.createElement('canvas');c.width=nw*k;c.height=nh*k;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);const id=uid(),b=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));
  try{await api('PUT','img/'+id,b)}catch{say(tr("الصورة ما اترفعتش. جرّب تاني."));continue}await loadPic(id,URL.createObjectURL(b));ids.push(id)}catch{say(tr("الصورة مش بتفتح. جرّب JPG أو PNG."))}}
 t.value='';if(at!==ID)return;if(small)say(tr("جودة الصورة قليلة. المطلوب 1000×700 بكسل على الأقل."));if(!ids.length)return;if(!small)$('msg').hidden=true;ids.forEach((img,j)=>s.photos.push({img,cap:'',x:j%2,y:.1*s.photos.length,w:.42}));commit(1)});
$('undo').onclick=()=>{clearTimeout(ct);if(JSON.stringify(S)!==last)commit();if(!hist.length)return;last=hist.pop();S=JSON.parse(last);later2();$('undo').disabled=!hist.length;form();later()};

/* page engine: 1240 x 1754 is A4 at 150 dpi. Arabic always sits on the right, English on the left */
const W=1240,H=1754,M=70,CW=W-2*M,BOT=H-92;
const mc=document.createElement('canvas').getContext('2d');let wc=new Map;
const mw=(t,f)=>{const k=f+'|'+t;let v=wc.get(k);if(v==null){mc.font=f;v=mc.measureText(t).width;wc.set(k,v)}return v};
const FB='"IBM Plex Sans Arabic",sans-serif',FH='"Markazi Text",serif',FE='"PT Serif",serif',INK='#26262b',MUT='#6d6a65',GOLD='#b8a27a',PALE='#b9b4a9';
const A=()=>dark(S.accent),Z=()=>dark(S.accent2||S.accent),hair=(g,x,y,w)=>{g.fillStyle='#dfdad0';g.fillRect(x,y,w,1.5)};
function T(g,t,x,y,f,c=INK,al='right'){g.font=f;g.fillStyle=c;g.direction=isAr(t)?'rtl':'ltr';g.textAlign=al;g.fillText(t,x,y)}
/* lines of words, with room given by at(i) = [left, right] or null for a line that has no room */
function run(P,st,n,f,at){const out=[],sp=mw(' ',f);for(let i=0;i<n&&st.a<P.length;i++){const B=at(i);if(!B)continue;const w=B[1]-B[0];let t='',tw=0;while(st.b<P[st.a].length){const k=P[st.a][st.b],z=mw(k,f);if(t&&tw+sp+z>w)break;if(!t&&z>w){let c=k.length;while(c>1&&mw(k.slice(0,c),f)>w)c--;t=k.slice(0,c);tw=mw(t,f);if(c<k.length)P[st.a][st.b]=k.slice(c);else st.b++;break}t+=(t?' ':'')+k;tw+=(tw?sp:0)+z;st.b++}
 const end=st.b>=P[st.a].length;out.push({t,w:tw,end,i,l:B[0],r:B[1]});if(end){st.a++;st.b=0}}return out}
const paras=t=>String(t).split(/\n+/).map(s=>s.trim()).filter(Boolean).map(p=>p.split(/\s+/));
const wrap=(t,f,w)=>run(paras(t),{a:0,b:0},999,f,()=>[0,w]);
/* a headline never leaves one short word alone on its last line */
function balW(t,f,w){let L=wrap(t,f,w),q=w;if(L.length<2)return w;for(let k=w*.96;k>w*.55&&L.at(-1).w<k*.6;k-=w*.04){const N=wrap(t,f,k);if(N.length!==L.length)break;L=N;q=k}return q}
const bal=(t,f,w)=>wrap(t,f,balW(t,f,w));
function img(g,id,x,y,w,h,pos=.5){const p=pics[id];if(!p)return;const pw=p.naturalWidth||p.width,ph=p.naturalHeight||p.height,k=Math.max(w/pw,h/ph),sw=w/k,sh=h/k;g.drawImage(p,(pw-sw)/2,(ph-sh)*pos,sw,sh,x,y,w,h)}
const asp=id=>{const p=pics[id];return p?Math.min(1.6,Math.max(.4,(p.naturalHeight||p.height)/(p.naturalWidth||p.width))):.66};
const lines=(g,L,xr,y,w,lh,f,c)=>L.forEach((l,i)=>isAr(l.t)?T(g,l.t,xr,y+i*lh+lh*.74,f,c):T(g,l.t,xr-w,y+i*lh+lh*.74,f,c,'left'));
/* the four-point star comes from the Britus mark */
const orn=(g,x,y,r)=>{g.fillStyle=GOLD;g.beginPath();g.moveTo(x,y-r);g.arc(x+r,y-r,r,Math.PI,Math.PI/2,true);g.arc(x+r,y+r,r,-Math.PI/2,Math.PI,true);g.arc(x-r,y+r,r,0,-Math.PI/2,true);g.arc(x-r,y-r,r,Math.PI/2,0,true);g.fill()};
const rule=(g,x,y,w)=>{const c=x+w/2;hair(g,x,y,w/2-26);hair(g,c+26,y,w/2-26);orn(g,c,y+.75,11)};

const HG=46,HW=(CW-HG*2)/2,hits=(R,y0,y1)=>R.filter(r=>y1>r.y-6&&y0<r.y+r.h+10);
/* a column that goes around photos: every line takes the widest room left beside them */
const room=(x0,x1,y,lh,fs,R)=>i=>{let S0=[[x0,x1]];for(const r of hits(R,y+i*lh+lh*.12,y+i*lh+lh*.88))S0=S0.flatMap(([a,b])=>r.x-24>=b||r.x+r.w+24<=a?[[a,b]]:[[a,r.x-24],[r.x+r.w+24,b]]).filter(([a,b])=>b>a);const m=S0.sort((p,q)=>q[1]-q[0]-p[1]+p[0])[0];return m&&m[1]-m[0]>=Math.min(x1-x0,Math.max(130,fs*6.5))?m:null};
const put=(L,y,lh,f,c,fs,ar,just)=>L.map(l=>{const n=l.t.split(' ').length-1,w=l.r-l.l;return{t:l.t,x:ar?l.r:l.l,y:y+l.i*lh+lh*.74,f,c,ar,ws:just&&ar&&!l.end&&n>0&&w>fs*12?(w-l.w)/n:0}});
/* one language of a story inside its columns; gives its lines and where it ends */
function speak(ar,s,cols,y,fs,R){const T0=ar?s.arT:s.enT,B0=ar?s.ar:s.en,no=!T0.trim(),t=no?ar?'العنوان العربي':'English headline':T0,b=B0.trim()?B0:'',ts=fs*(ar?2.3:2.15),tl=ts*1.04,tf=`600 ${ts}px ${FH}`,bf=`400 ${ar?fs:fs*.96}px ${FB}`,lh=Math.round(fs*1.76),x0=Math.min(...cols.map(c=>c[0])),x1=Math.max(...cols.map(c=>c[1]));
 const q=balW(t,tf,x1-x0),TL=run(paras(t),{a:0,b:0},60,tf,room(ar?x1-q:x0,ar?x1:x0+q,y,tl,fs,R)),ty=y+(TL.length?(TL.at(-1).i+1)*tl:0)+fs*.55,out=put(TL,y,tl,tf,no?PALE:A(),ts,ar);
 if(!b)return{L:out,end:ty+lh*3};let L,n=cols.length>1?Math.max(1,Math.floor(wrap(b,bf,cols[0][1]-cols[0][0]).length/cols.length)):900;for(;;n++){const P=paras(b),st={a:0,b:0};L=[];for(const c of cols)L.push(...run(P,st,n,bf,room(c[0],c[1],ty,lh,fs,R)));if(st.a>=P.length||n>=900)break}
 return{L:out.concat(put(L,ty,lh,bf,INK,fs,ar,1)),end:ty+Math.max(...L.map(l=>l.i+1))*lh}}
function words2(s,mode,fs,y,R,sx){const X=M+CW;if(mode=='two'){const a=speak(1,s,[[X-HW,X]],y,fs,R),b=speak(0,s,[[M,M+HW]],y,fs,R);return{L:a.L.concat(b.L),end:Math.max(a.end,b.end),bar:1}}
 const C=mode=='side'?[[sx,sx+CW*.55]]:null,a=speak(1,s,C||[[X-HW,X],[M,M+HW]],y,fs,R),m=a.end+fs*.9,b=speak(0,s,C||[[M,M+HW],[X-HW,X]],m+fs*1.5,fs,R);return{L:a.L.concat(b.L),end:b.end,rule:hits(R,m-14,m+14).length?0:[C?sx:M,m,C?CW*.55:CW]}}
function boxes(n,x,y,w,h){const g=16,r=(a,b,c,d)=>({x:x+a,y:y+b,w:c,h:d}),v=(w-g)/2;if(n<2)return[r(0,0,w,h)];if(n==2)return[r(v+g,0,v,h),r(0,0,v,h)];const u=(h-g)/2;if(n==3){const b=w*.62,s=w-b-g;return[r(s+g,0,b,h),r(0,0,s,u),r(0,u+g,s,u)]}if(n==4)return[r(v+g,0,v,u),r(0,0,v,u),r(v+g,u+g,v,u),r(0,u+g,v,u)];
 const a=h*.56,l=h-a-g,t=(w-2*g)/3;return[...boxes(3,x,y,w,a),...[2,1,0].slice(0,n-3).map(k=>r(k*(t+g),a+g,t,l))]}
const gridB=(n,x,y,w,h)=>{const g=16,k=Math.ceil(n/2),v=(w-g)/2,u=(h-g*(k-1))/k;return Array.from({length:n},(_,i)=>({x:x+(i%2?0:v+g),y:y+(i>>1)*(u+g),w:v,h:u}))};
const byHand=(P,Y0,AH)=>P.map(p=>{let w=Math.min(1,Math.max(.18,+p.w))*CW,h=w*asp(p.img);if(h>AH){h=AH;w=h/asp(p.img)}return{x:M+p.x*(CW-w),y:Y0+p.y*(AH-h),w,h}});
/* one section = one page: the biggest type that fits, the photos take what is left */
function secPage(i,cap=30){const q=SEC[i],s=S.sec[i],hy=150,Y0=hy+170,Y1=BOT-8,AH=Y1-Y0,n=Math.max(s.photos.length,q.n[0]),P=Array.from({length:n},(_,j)=>s.photos[j]||null);let R,X=null,fs=0,over=false;
 if(!q.w)R=s.at=='m'?byHand(s.photos,Y0,AH):(s.at=='g'?gridB:boxes)(n,M,Y0,CW,AH);
 /* one photo: Arabic beside it, English across the page below */
 else if(n==1&&(s.at=='r'||s.at=='l')){const X1=M+CW,ri=s.at=='r',c=ri?[M,M+HW]:[X1-HW,X1];let h;for(fs=Math.min(cap,30);fs>=13;fs--){const a=speak(1,s,[c],Y0-4,fs,[]);h=Math.min(HW*1.32,Math.max(HW*.95,a.end-Y0-4));const m=Math.max(a.end,Y0+h+30)+fs*.8,b=speak(0,s,[[M,M+HW],[X1-HW,X1]],m+fs*1.5,fs,[]);X={L:a.L.concat(b.L),end:b.end,rule:[M,m,CW]};if(X.end<=Y1)break}over=X.end>Y1;R=[{x:ri?X1-HW:M,y:Y0+4,w:HW,h}]}
 else if(s.at=='r'||s.at=='l'){const pw=CW*.41,px=s.at=='r'?M+CW-pw:M,sx=s.at=='r'?M:M+CW*.45,h=Math.min((AH-16*(n-1))/n,pw*1.3);R=P.map((_,j)=>({x:px,y:Y0+6+j*(h+16),w:pw,h}));for(fs=Math.min(cap,30);fs>=13;fs--){X=words2(s,'side',fs,Y0-4,[],sx);if(X.end<=Y1)break}over=X.end>Y1}
 else{const mode=s.split?'two':'one';if(s.at=='m'){R=byHand(s.photos,Y0,AH);for(fs=Math.min(cap,30);fs>=13;fs--){X=words2(s,mode,fs,Y0,R);if(X.end<=Y1)break}over=X.end>Y1}
  else{const best=n==1?600:n==2?480:620,max=n==2?640:820;let ph=0;out:for(const k of[1,.8,.6,.45,.3])for(fs=30;fs>=(k<.4?13:20);fs--){X=words2(s,mode,fs,0,[]);ph=AH-X.end-34;if(ph>=best*k)break out}over=ph<best*.28;fs=Math.max(13,fs);ph=Math.max(150,Math.min(max,ph));const low=s.at=='b';R=boxes(n,M,low?Y0+Math.min(X.end+34,AH-ph):Y0,CW,ph);X=words2(s,mode,fs,low?Y0:Y0+ph+34,[])}}
 R=R.map((r,j)=>({...r,p:s.at=='m'?s.photos[j]:P[j],Y0,AH}));
 return{sec:i,R,fs,over,draw(g){const c=W/2,y=hy;const f=`600 76px ${FH}`,h=mw(q.ar,f)/2+34;T(g,q.ar,c,y+62,f,Z(),'center');T(g,q.en,c,y+116,`400 29px ${FE}`,INK,'center');hair(g,M,y+42,CW/2-h);hair(g,c+h,y+42,CW/2-h);orn(g,c-h,y+42.75,9);orn(g,c+h,y+42.75,9);
  for(const r of R)if(r.p){if(q.n[1]==1&&s.at!='m'){g.strokeStyle=GOLD;g.lineWidth=1.5;const d=s.at=='r'?-14:s.at=='l'?14:0;if(d)g.strokeRect(r.x+d,r.y+14,r.w,r.h)}shot(g,r.p,r,s.at=='m'?.5:+s.pos)}else{g.fillStyle='#f6f4ef';g.fillRect(r.x,r.y,r.w,r.h);g.strokeStyle='#ddd7ca';g.lineWidth=2;g.setLineDash([10,9]);g.strokeRect(r.x+1,r.y+1,r.w-2,r.h-2);g.setLineDash([]);T(g,'صورة  |  Photo',r.x+r.w/2,r.y+r.h/2+8,`400 24px ${FB}`,PALE,'center')}
  if(X){if(X.bar){const y0=Math.min(...X.L.map(l=>l.y))-30,y1=Math.min(Y1,X.end);g.fillStyle='#e6e1d7';for(let y=y0;y<y1;y+=6)if(!R.some(r=>r.x-12<c&&r.x+r.w+12>c&&y>r.y-14&&y<r.y+r.h+10))g.fillRect(c-.75,y,1.5,6)}if(X.rule)rule(g,...X.rule);
   for(const l of X.L)if(l.y<Y1+4){if(l.ws&&'wordSpacing'in g)g.wordSpacing=l.ws.toFixed(2)+'px';T(g,l.t,l.x,l.y,l.f,l.c,l.ar?'right':'left');if('wordSpacing'in g)g.wordSpacing='0px'}}}}}
function shot(g,p,{x,y,w,h},pos){img(g,p.img,x,y,w,h,pos);if(!p.cap)return;const cf=`600 19px ${FB}`;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const q=g.createLinearGradient(0,y+h-84,0,y+h);q.addColorStop(0,'#0000');q.addColorStop(1,'#000b');g.fillStyle=q;g.fillRect(x,y+h-84,w,84);const l=wrap(p.cap,cf,w-36),t=l[0].t+(l.length>1?'…':'');T(g,t,isAr(t)?x+w-18:x+18,y+h-16,cf,'#fff',isAr(t)?'right':'left');g.restore()}

const mon=(m,l)=>new Intl.DateTimeFormat(LOC(l),{month:'long',year:'numeric'}).format(new Date(+m.slice(0,4),+m.slice(5)-1,15)),mlab=m=>/^\d{4}-\d\d$/.test(m)?mon(m,UI):'';
const logo=(g,cx,cy,s)=>{const l=pics[S.logo];if(!l)return 0;const k=Math.min(s/(l.naturalWidth||l.width),s/(l.naturalHeight||l.height)),w=(l.naturalWidth||l.width)*k,h=(l.naturalHeight||l.height)*k;g.drawImage(l,cx-w/2,cy-h/2,w,h);return s};
/* the whole newspaper. cap keeps the type steady on one page while its photos are being moved */
function best(cap){if(wc.size>60000)wc=new Map;const p=SEC.map((q,i)=>secPage(i,cap?.i==i?cap.fs:30));OVER=new Set(p.filter(q=>q.over).map(q=>q.sec));return{pages:p}}
function paint(g,P,n){const pg=P.pages[n];g.textBaseline='alphabetic';g.fillStyle='#fff';g.fillRect(0,0,W,H);
 const w=logo(g,W-M-30,62,60)?74:0;T(g,S.name,W-M-w,76,`600 42px ${FH}`,A());T(g,S.nameEn,M,72,`400 25px ${FE}`,A(),'left');rule(g,M,110,CW);pg.draw(g);
 rule(g,M,H-68,CW);const f=`400 19px ${FB}`;T(g,[S.school,S.branch].filter(Boolean).join(' · '),W-M,H-32,f,MUT);if(mlab(S.month))T(g,`${mon(S.month,'ar')}  |  ${mon(S.month,'en')}`,W/2,H-32,f,MUT,'center');T(g,`${n+1}`,M,H-32,f,MUT,'left')}
const canv=(P,n,k,c=document.createElement('canvas'))=>{c.width=Math.round(W*k);c.height=Math.round(H*k);const g=c.getContext('2d');g.scale(k,k);paint(g,P,n);return c};
let NOW=null,SEE=0,CAP=null;
const px=()=>Math.min(2,Math.min(760,$('out').clientWidth)*(devicePixelRatio||1)/W);
function draw(only){const o=$('out');if(!o.clientWidth||!S)return;const P=NOW=best(CAP),C=o.getElementsByTagName('canvas');while(C.length>P.pages.length)C[C.length-1].remove();while(C.length<P.pages.length)o.append(document.createElement('canvas'));
 [...C].forEach((c,n)=>{if(only>=0&&only!=n)return;c.setAttribute('role','img');c.setAttribute('aria-label',tr("صفحة")+' '+(n+1));canv(P,n,px(),c)});frames();if(SEE)seeS()}
/* bring the page that is being filled into view */
function seeS(){SEE=0;if(RO||innerWidth<=860||step==END)return;const n=NOW.pages.findIndex(p=>p.sec===step);if(n<0)return;const t=$('out').getElementsByTagName('canvas')[n].getBoundingClientRect().top;if(Math.abs(t-14)>60)scrollBy({top:t-14,behavior:'smooth'})}
/* photos placed by hand: a frame over each photo on the page. Drag to move, corner to resize; arrows and +/- do the same */
let drag=null,raf;const FR=[];
function frames(){const s=!RO&&curS(),n=NOW.pages.findIndex(p=>p.sec===step),pg=s&&s.at=='m'?NOW.pages[n]:null,R=pg?pg.R:[],c=$('out').getElementsByTagName('canvas')[n],k=c?c.clientWidth/W:1;
 while(FR.length<R.length){const j=FR.length,b=document.createElement('div');b.className='grab';b.tabIndex=0;b.setAttribute('role','group');b.innerHTML='<i></i>';FR.push(b);
  b.onpointerdown=e=>{if(e.button)return;e.preventDefault();b.focus({preventScroll:true});b.setPointerCapture(e.pointerId);const r=b._r;drag={x:e.clientX,y:e.clientY,z:e.target!=b,r,k:b._k};CAP={i:step,fs:b._fs};b.classList.add('on')};
  b.onpointermove=e=>{if(!drag)return;const dx=(e.clientX-drag.x)/drag.k,dy=(e.clientY-drag.y)/drag.k,r=drag.r;place(j,drag.z?[r.x,r.y,r.w+dx]:[r.x+dx,r.y+dy,r.w])};
  b.onpointerup=b.onpointercancel=()=>{if(!drag)return;drag=null;CAP=null;cancelAnimationFrame(raf);b.classList.remove('on');commit(1)};
  b.onkeydown=e=>{const m={ArrowLeft:[-24,0,0],ArrowRight:[24,0,0],ArrowUp:[0,-24,0],ArrowDown:[0,24,0],'+':[0,0,40],'=':[0,0,40],'-':[0,0,-40]}[e.key];if(!m)return;e.preventDefault();const r=b._r;place(j,[r.x+m[0],r.y+m[1],r.w+m[2]]);clearTimeout(ct);ct=setTimeout(()=>commit(1),500)}}
 FR.forEach((b,j)=>{const r=R[j];if(!r){b.remove();return}if(!b.isConnected)$('out').append(b);b._r=r;b._k=k;b._fs=pg.fs||30;b._n=n;b.setAttribute('aria-label',tr("حرّك الصورة")+' '+(j+1));b.style.cssText=`left:${c.offsetLeft+r.x*k}px;top:${c.offsetTop+r.y*k}px;width:${r.w*k}px;height:${r.h*k}px`})}
function place(j,[x,y,w]){const p=curS()?.photos[j],b=FR[j],r=b._r;if(!p)return;const cl=v=>Math.min(1,Math.max(0,v)),q=asp(p.img);w=Math.min(CW,r.AH/q,Math.max(CW*.18,w));const h=w*q;let u=CW-w>1?cl((x-M)/(CW-w)):0;for(const z of[0,.5,1])if(Math.abs(u-z)<.02)u=z;p.x=+u.toFixed(4);p.y=+(r.AH-h>1?cl((y-r.Y0)/(r.AH-h)):0).toFixed(4);p.w=+(w/CW).toFixed(4);cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>draw(b._n))}
let ow=0;const ro=new ResizeObserver(()=>{const w=$('out').clientWidth;if(w&&w!==ow){ow=w;later()}});ro.observe($('out'));

const fonts=()=>Promise.race([new Promise(r=>setTimeout(r,8000)),Promise.allSettled([`400 20px ${FB}`,`600 20px ${FB}`,`500 20px ${FH}`,`600 20px ${FH}`,`700 20px ${FH}`,`400 20px ${FE}`].flatMap(f=>[document.fonts.load(f,'جريدة'),document.fonts.load(f,'Ab1')]))]);
async function save(kind,b){b.disabled=true;say(tr("بنجهز الجريدة…"));const fn=[UI=='en'?S.nameEn||S.name:S.name,[S.school,S.branch].filter(Boolean).join(' '),mlab(S.month)].filter(Boolean).join(' - ').replace(/[\\/:*?"<>|]/g,' ');const dl=(blob,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
 try{await fonts();const P=best();if(kind=='pdf'){const D=new jspdf.jsPDF({unit:'mm',format:'a4'});for(let n=0;n<P.pages.length;n++){if(n)D.addPage();D.addImage(canv(P,n,2).toDataURL('image/jpeg',.93),'JPEG',0,0,210,297)}dl(D.output('blob'),fn+'.pdf')}
 else for(let n=0;n<P.pages.length;n++){dl(await new Promise(r=>canv(P,n,2).toBlob(r,'image/png')),`${fn} - ${tr("صفحة")} ${n+1}.png`);await new Promise(r=>setTimeout(r,400))}say(tr("الجريدة جاهزة."))}catch(e){console.error(e);say(tr("التنزيل ما كملش. جرّب تاني."))}b.disabled=false}

/* screens */
const dlg=h=>{$('dlg').innerHTML=h;if(!$('dlg').open)$('dlg').showModal()};
const go2=h=>{if(location.hash==h)route();else location.hash=h};
const VIEWS=['home','edit','done'];
const show=v=>{$('home').classList.toggle('adm2',!!ME?.admin);$('login').hidden=v!='login';$('app').hidden=v=='login';VIEWS.forEach(x=>$(x).hidden=v!=x);$('back').hidden=v=='home';$('undo').hidden=v!='edit'||RO;$('pw').hidden=v!='home';if(v!='edit')mark('')};
const ST={draft:tr("بيتكتب"),submitted:tr("وصل للإدارة"),returned:tr("محتاج تعديل"),approved:tr("معتمد")},stat=i=>ME.admin&&i.status=='submitted'?i.n>1?tr("وصل التعديل"):tr("مستني مراجعتك"):ME.admin&&i.status=='returned'?tr("عند الفرع للتعديل"):ST[i.status]||ST.draft;
const chip=i=>`<span class="chip ${esc(i.status)}">${stat(i)}</span>`;
/* each school's own emblem and colours */
async function brand(u){const b=BRANDS[u];BR=b||B('Britus Education','','edu');const R=document.documentElement.style;R.setProperty('--red',BR.b||BR.a);if(b)await loadPic('br',b.em);$('hl').src=b?b.em:'brand/em-sheff.png'}
/* the group's mark, shown while real work happens and long enough to finish its opening */
async function loader(t,work,min=2300){const L=$('load');L.innerHTML=`<div class="lg" role="img" aria-label="Britus Education">${'<i></i>'.repeat(9)}</div><hr><p role="status">${esc(t)}</p>`;L.className='';L.hidden=false;try{const[r]=await Promise.all([work(),new Promise(r=>setTimeout(r,min))]);return r}finally{L.className='bye';setTimeout(()=>{if(L.className=='bye')L.hidden=true},560)}}

let turn=0;
async function route(){const t=++turn;await flush();const h=location.hash.slice(1);if(!ME)return login(h.match(/^in-(branch\d+|admin)$/)?.[1]);scrollTo(0,0);$('who').textContent=ME.admin?tr("الإدارة"):full(ME.u);
 try{const e=h.match(/^([ed])-([a-z0-9]+)(?:-(branch\d+))?$/);if(e)return await openIssue(e[2],ME.admin?e[3]:'',e[1]=='d');ID='';await brand(ME.u);if(ME.admin)return h=='users'?await users():await board(h.match(/^m-(\d{4}-\d\d)$/)?.[1]);await issues()}
 catch(x){if(t!==turn)return;console.error(x);if(x.status==401){ME=null;route()}else{show('home');$('home').innerHTML=tr("<div class=\"head\"><h1>الصفحة ما فتحتش</h1><button class=\"go\" id=\"again\">حاول تاني</button></div>");$('again').onclick=route}}}

/* sign in: pick the school, then its own page with its own link */
async function login(u){show('login');await brand(u);const L=$('login');L.className=u?'one':'';
 if(!u){L.innerHTML=langBtn('corner')+`<div class="pickb"><img class="edu" src="brand/edu.png" alt="Britus Education"><h1>${tr("اختر مدرستك")}</h1><div class="schools">${Object.keys(BRANDS).map(k=>`<a href="#in-${k}"><img src="${BRANDS[k].lock}" alt="${esc(full(k))}"></a>`).join('')}</div><a class="adm" href="#in-admin">${tr("دخول الإدارة")}</a></div>`;return}
 const b=BRANDS[u];L.innerHTML=langBtn('corner')+`<form>${b?`<img class="lock" src="${b.lock}" alt="${esc(full(u))}">`:`<img class="edu" src="brand/edu.png" alt="Britus Education">`+tr("<h1>الإدارة</h1>")}<label>${tr("اسم المستخدم")}<input id="u" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" dir="ltr" required value="${u}"></label><label>${tr("كلمة المرور")}<input id="p" name="password" type="password" autocomplete="current-password" dir="ltr" required></label><button class="go" id="lb">${tr("دخول")}</button><p class="err" id="le" role="alert"></p><a class="adm" href="#">${tr("مدرسة تانية")}</a></form>`;
 $('p').focus({preventScroll:true});L.querySelector('form').onsubmit=async e=>{e.preventDefault();$('lb').disabled=true;$('le').textContent='';try{const m=await api('POST','login',{u:$('u').value,p:$('p').value});ME=m;await brand(m.u);history.replaceState(null,'','#');await loader(tr("أهلا بك"),route)}catch(x){if($('lb')){$('le').textContent=x.status==401?tr("اسم المستخدم أو كلمة المرور غلط."):x.status==429?tr("محاولات كتير. جرّب بعد 10 دقايق."):tr("مفيش اتصال. جرّب تاني.");$('lb').disabled=false}}}}

const cover=(i,b)=>`<img class="cv" src="/api/thumb/${esc(i.id)}?${b?'branch='+b+'&':''}t=${+i.at||0}" alt="">`;
/* the first month from now on that has no issue yet */
const nextM=L=>{let m=nowM();while(L.some(i=>i.month==m))m=addM(m,1);return m};
async function issues(){const L=await api('GET','issues');show('home');const H=$('home');
 if(!L.length){H.innerHTML=`<div class="first"><div><img class="lock" src="${BR.lock}" alt="${esc(full(ME.u))}">${dueCard(nowM())}<button class="go" id="mk">${tr("ابدأ أول عدد")}</button></div></div>`}
 else H.innerHTML=`<div class="head"><div><h1>${tr("أعدادي")}</h1></div><button class="go" id="mk">${tr("عدد جديد")}</button></div>${dueCard(L.filter(i=>!['submitted','approved'].includes(i.status)&&/^\d{4}-\d\d$/.test(i.month)).map(i=>i.month).sort()[0]||nextM(L),'h2')}<div class="list">${L.map(i=>`<div class="iss"><button data-id="${esc(i.id)}" data-s="${esc(i.status)}">${cover(i)}<strong>${tr("العدد")} ${esc(i.issue)}</strong><span>${esc(mlab(i.month))}</span></button><div class="under">${chip(i)}${['submitted','approved'].includes(i.status)?'':`<button class="txt del" data-del="${esc(i.id)}">${tr("حذف")}</button>`}</div></div>`).join('')}</div>`;
 H.onclick=async e=>{const x=e.target.closest('button');if(!x)return;if(x.dataset.id)return go2((['submitted','approved'].includes(x.dataset.s)?'#d-':'#e-')+x.dataset.id);
  if(x.dataset.del){if(!x.dataset.sure){x.dataset.sure=1;x.textContent=tr("تأكيد الحذف");x.classList.add('warn');setTimeout(()=>{if(x.isConnected){delete x.dataset.sure;x.textContent=tr("حذف");x.classList.remove('warn')}},4000);return}x.disabled=true;try{await api('DELETE','issue/'+x.dataset.del);route()}catch{x.disabled=false;say(tr("ما اتحذفش. جرّب تاني."))}}
  if(x.id=='mk'){x.disabled=true;const n=empty();try{if(L[0]){const o=(await api('GET','issue/'+L[0].id)).s;n.month=nextM(L);n.issue=/^\d+$/.test(o.issue)?String(+o.issue+1):''}const id=uid();await api('PUT','issue/'+id,{s:n});go2('#e-'+id)}catch{x.disabled=false;say(tr("ما قدرناش نبدأ عدد. جرّب تاني."))}}}}

async function openIssue(id,b,done){const q=b?'?branch='+b:'',r=await api('GET','issue/'+id+q);await brand(b||ME.u);const e=empty();FLOW=r.flow;ID=id;REV=r.rev;RO=!!ME.admin;S={...e,issue:r.s.issue,month:r.s.month,sec:r.s.sec};
 await Promise.all(used(S).filter(i=>!pics[i]).map(i=>loadPic(i,'/api/img/'+encodeURIComponent(i)+q)));last=JSON.stringify(S);hist=[];dirty=false;$('undo').disabled=true;wc.clear();$('back').textContent=RO?tr("رجوع"):tr("أعدادي");
 $('back').onclick=()=>{clearTimeout(ct);if(!RO&&!$('edit').hidden&&JSON.stringify(S)!==last)commit();go2(RO?'#m-'+S.month:'#')};if(!RO&&(done||['submitted','approved'].includes(FLOW.status)))return finished();
 step=0;scrollTo(0,0);show('edit');if(!RO)mark(tr("محفوظ"));form();draw()}

/* hand in, then the school's own download page */
async function send(){clearTimeout(ct);if(JSON.stringify(S)!==last)commit();best();if(!ready())return go(END);const text=$('reply')?.value||'';
 try{await loader(tr("بنصمم جريدتكم…"),async()=>{await flush();if(dirty)throw Error('unsaved');FLOW=(await api('POST','issue/'+ID+'/submit',{text})).flow;await fonts();history.replaceState(null,'','#d-'+ID);finished()},4200)}catch{say(tr("التسليم ما كملش. اتأكد من النت وجرّب تاني."))}}
function thread(){const N=FLOW.notes.filter(n=>n.text||n.act!='submit');return N.length?`<div class="thread">${N.map(n=>`<div class="${n.by=='admin'?'ad':''}"><b>${n.by=='admin'?n.act=='approve'?tr("الإدارة: معتمد"):tr("الإدارة"):tr("الفرع")}</b><time>${esc(new Intl.DateTimeFormat(LOC(UI),{day:'numeric',month:'long',hour:'numeric',minute:'2-digit'}).format(new Date(n.at)))}</time>${n.text?`<p>${esc(n.text)}</p>`:''}</div>`).join('')}</div>`:''}
function finished(){show('done');const P=best(),D=$('done'),a=FLOW.status=='approved';D.innerHTML=`<div class="stage"><div class="fan n${Math.min(3,P.pages.length)}"></div></div><div class="get"><img class="edu" src="brand/edu.png" alt="Britus Education"><img class="lock" src="${BR.lock}" alt="${esc(full(ME.u))}"><h1>${a?`${tr("العدد")} ${esc(S.issue)} ${tr("معتمد")}`:`${tr("العدد")} ${esc(S.issue)} ${tr("جاهز")}`}</h1><p>${esc(mlab(S.month))}</p><div>${chip(FLOW)}</div><div class="end"><button class="go" data-a="pdf">${ic('down')}${tr("تنزيل")} PDF</button><button data-a="png">${ic('pic')}${tr("تنزيل صور")}</button></div>${a?'':tr("<button class=\"txt\" id=\"recall\">رجوع للتعديل</button>")}${thread()}</div>`;
 for(let n=Math.min(3,P.pages.length)-1;n>=0;n--)D.querySelector('.fan').append(canv(P,n,1));D.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a)return save(b.dataset.a,b);if(b.id=='recall'){b.disabled=true;try{await api('POST','issue/'+ID+'/recall',{});go2('#e-'+ID)}catch(x){b.disabled=false;x.status==409?route():say(tr("ما اتفتحش. جرّب تاني."))}}}}

/* main office: one month, ten schools */
let FIL='';const isLate=i=>(i?.first||Date.now())>dueAt(i?.month||M0),late=i=>isLate(i)?`<span class="chip late">${tr("متأخر")}</span>`:'';let M0='';
async function board(d){M0=d||nowM();const w=await api('GET','admin/month?d='+M0),st=b=>b.items[0]?.status||'none',G=[['',tr("كل المدارس"),()=>true],['submitted',tr("مستني مراجعتك"),k=>k=='submitted'],['returned',tr("عند الفرع للتعديل"),k=>k=='returned'],['approved',tr("معتمد"),k=>k=='approved'],['none',tr("لسه ما سلّمش"),k=>k=='none'||k=='draft']];show('home');
 $('home').innerHTML=`<div class="head"><div><h1>${tr("جرايد")} ${esc(mlab(M0))}</h1><p>${dueLine(M0)}</p></div><div class="bar"><button data-w="${addM(M0,-1)}">${tr("الشهر السابق")}</button>${M0==nowM()?'':`<button data-w="${nowM()}">${tr("الشهر الحالي")}</button>`}<button data-w="${addM(M0,1)}">${tr("الشهر التالي")}</button><button data-users>${tr("الحسابات")}</button></div></div>
 <div class="sum">${G.map(([k,n,f])=>`<button data-f="${k}" class="s-${k}" aria-pressed="${FIL==k}"><b>${w.branches.filter(b=>f(st(b))).length}</b><span>${n}</span></button>`).join('')}</div>
 <div class="ten">${w.branches.map(b=>{const B=BRANDS[b.u],[i,...more]=b.items;return`<article class="sch" data-st="${st(b)}"><div class="top"><img class="lock" src="${B.lock}" alt="${esc(full(b.u))}"></div>${i?`<button class="shot" data-o="${esc(i.id)}-${b.u}" aria-label="${tr("افتح الجريدة")} ${esc(full(b.u))}">${cover(i,b.u)}</button><div class="t"><strong>${tr("العدد")} ${esc(i.issue)}</strong></div><div class="chips">${chip(i)}${late(i)}</div><button class="${i.status=='submitted'?'go':''}" data-o="${esc(i.id)}-${b.u}">${i.status=='submitted'?tr("راجع الجريدة"):tr("افتح الجريدة")}</button>${more.map(m=>`<button class="txt" data-o="${esc(m.id)}-${b.u}">${tr("العدد")} ${esc(m.issue)}</button>`).join('')}`:`<div class="none"><img src="${B.em}" alt=""><span>${tr("لسه ما بدأش")}</span>${late(null)}</div>`}</article>`}).join('')}</div><p id="nof" hidden>${tr("مفيش مدارس هنا الشهر ده.")}</p>`;
 const fil=()=>{const f=G.find(g=>g[0]==FIL)[2];let n=0;for(const c of $('home').querySelectorAll('.sch'))n+=!(c.hidden=!f(c.dataset.st));$('nof').hidden=n>0;for(const b of $('home').querySelectorAll('[data-f]'))b.ariaPressed=b.dataset.f==FIL};fil();
 $('home').onclick=e=>{const x=e.target.closest('button')?.dataset;if(!x)return;if('f'in x){FIL=x.f;return fil()}if(x.w)go2('#m-'+x.w);if(x.o)go2('#e-'+x.o);if('users'in x)go2('#users')}}
document.addEventListener('click',async e=>{if(!e.target.closest('[data-lang]'))return;clearTimeout(ct);if(ID&&!RO&&!$('edit').hidden&&JSON.stringify(S)!==last)commit();await flush();if(dirty&&!RO)return say(tr("استنى لحد ما العدد يتحفظ."));try{localStorage.lang=UI=='en'?'ar':'en'}catch{}location.reload()});
$('lg').textContent=UI=='en'?'عربي':'English';
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ME?.admin&&!$('home').hidden&&!$('dlg').open)route()});
function panel(){best();const s=FLOW.status,can=s=='submitted';$('f').innerHTML=`<img class="lock" src="${BR.lock}" alt="${esc(BR.school+' '+BR.sub)}"><div><h2>${tr("العدد")} ${esc(S.issue)}</h2><p>${esc(mlab(S.month))}</p></div><div class="chips">${chip(FLOW)}${FLOW.first?late({first:FLOW.first,month:S.month}):''}</div><div class="req sm">${SEC.map((q,i)=>{const N=needs(i),s=S.sec[i];return`<div class="${N.length?'':'yes'}">${ic(N.length?q.ic:'ok')}<span><b>${UI=='en'?q.en:q.ar}</b>${N.length?N.map(x=>`<small>${x}</small>`).join(''):`<small>${q.w?`${words(s.ar)} ${tr("كلمة عربي")} · ${words(s.en)} ${tr("كلمة إنجليزي")} · `:''}${s.photos.length} ${tr("صور")}</small>`}</span></div>`}).join('')}</div>${thread()}${can||s=='approved'?`<label>${tr("ملاحظات للفرع")}<textarea id="nt" class="big" maxlength="4000"></textarea></label><div class="end">${can?`<button class="go" data-v="approve">${ic('ok')}${tr("اعتماد")}</button>`:''}<button class="warn" data-v="return">${ic('send')}${tr("رجّعه للفرع بالملاحظات")}</button></div>`:`<p>${s=='returned'?tr("في انتظار تعديل الفرع."):tr("الفرع لسه بيكتب.")}</p>`}<div class="bar"><button class="txt" data-a="pdf">${tr("تنزيل")} PDF</button><button class="txt" data-a="png">${tr("تنزيل صور")}</button></div>`;
 $('f').onclick=async e=>{const b=e.target.closest('[data-v]');if(!b||!RO)return;const act=b.dataset.v,text=$('nt').value.trim();if(act=='return'&&!text){$('nt').focus();return say(tr("اكتب الملاحظات الأول."))}b.disabled=true;try{FLOW=(await api('POST','admin/review',{u:location.hash.match(/branch\d+$/)[0],id:ID,act,text})).flow;form();say(act=='approve'?tr("العدد اتعتمد."):tr("الملاحظات وصلت للفرع."))}catch(x){b.disabled=false;x.status==409?(say(tr("الفرع غيّر حالة العدد. ده آخر وضع.")),route()):say(tr("ما اتبعتش. جرّب تاني."))}}}
async function users(){show('home');$('home').innerHTML=`<div class="head"><h1>${tr("الحسابات")}</h1><button data-back>${tr("الجرايد")}</button></div><div class="acc">${Object.keys(BRANDS).map(u=>`<div class="br"><img src="${BRANDS[u].lock}" alt="${esc(full(u))}"><code>${u}</code><a class="b" href="#in-${u}" data-link="${u}">${tr("نسخ رابط الدخول")}</a><button data-r="${u}">${tr("باسورد جديد")}</button></div>`).join('')}</div>`;
 $('home').onclick=async e=>{const l=e.target.closest('[data-link]');if(l){e.preventDefault();const t=location.origin+'/#in-'+l.dataset.link;try{await navigator.clipboard.writeText(t);say(tr("الرابط اتنسخ."))}catch{say(t)}return}const d=e.target.closest('button')?.dataset;if(!d)return;if('back'in d)return go2('#');
  if(d.r){dlg(`<div><h2>${tr("باسورد جديد")}</h2><p>${esc(full(d.r))}</p><p>${tr("الباسورد الحالي هيبطل، والفرع هيخرج من كل الأجهزة.")}</p><div class="bar"><button class="go" id="yes">${tr("اعمل باسورد جديد")}</button><button class="txt" data-x>${tr("إلغاء")}</button></div></div>`);$('yes').onclick=async()=>{$('yes').disabled=true;try{const r=await api('POST','admin/reset',{u:d.r});dlg(`<div><h2>${tr("الباسورد الجديد")}</h2><p>${tr("اكتبه دلوقتي، مش هيظهر تاني.")}</p><output>${esc(r.password)}</output><button class="go" data-x>${tr("تم")}</button></div>`)}catch{$('yes').disabled=false;say(tr("الباسورد ما اتغيرش. جرّب تاني."))}}}}}
$('home').addEventListener('error',e=>{const i=e.target;if(i.matches?.('.cv')&&!i.dataset.b){i.dataset.b=1;const u=i.closest('[data-o]')?.dataset.o.match(/branch\d+$/)[0]||ME.u;i.src=BRANDS[u].em;i.style.cssText='object-fit:contain;object-position:center;padding:30%;opacity:.3'}},true);
$('dlg').addEventListener('click',e=>{if(e.target.closest('[data-x]'))$('dlg').close()});
$('pw').onclick=()=>{dlg(tr("<form><h2>كلمة المرور</h2><label>الحالية<input id=\"p0\" type=\"password\" autocomplete=\"current-password\" dir=\"ltr\" required></label><label>الجديدة (8 حروف على الأقل)<input id=\"p1\" type=\"password\" autocomplete=\"new-password\" minlength=\"8\" dir=\"ltr\" required></label><p class=\"err\" id=\"pe\" role=\"alert\"></p><div class=\"bar\"><button class=\"go\">حفظ</button><button type=\"button\" class=\"txt\" data-x>إلغاء</button></div></form>"));$('dlg').querySelector('form').onsubmit=async e=>{e.preventDefault();try{await api('POST','password',{old:$('p0').value,now:$('p1').value});$('dlg').close();say(tr("كلمة المرور اتغيرت."))}catch(x){$('pe').textContent=x.message=='old'?tr("كلمة المرور الحالية غلط."):x.message=='short'?tr("خليها 8 حروف على الأقل."):tr("ما اتحفظتش. جرّب تاني.")}}};
$('outb').onclick=async()=>{clearTimeout(ct);if(ID&&!RO&&!$('edit').hidden&&JSON.stringify(S)!==last)commit();await flush();if(dirty&&!RO)return say(tr("استنى لحد ما العدد يتحفظ."));try{await api('POST','logout',{})}catch{return say(tr("مفيش اتصال. جرّب تاني."))}const u=ME.u;ME=null;S=null;ID='';hist=[];for(const k in pics)delete pics[k];$('home').innerHTML=$('f').innerHTML=$('out').innerHTML=$('done').innerHTML='';history.replaceState(null,'','#in-'+u);route()};
addEventListener('hashchange',route);
(async()=>{document.addEventListener('error',()=>{},true);const f=fonts();try{ME=await api('GET','me')}catch{}if(ME)await brand(ME.u);await loader(tr("ثواني…"),async()=>{await f;await route()},2400)})();
