/* Word files made in the browser: the newspaper's own design with text that can be edited and whole photos. word(issue) gives a .docx, zip(files) an archive */
const WORD=(()=>{
const enc=new TextEncoder,T=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n});
const crc=b=>{let c=-1;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^c>>>8;return(c^-1)>>>0};
/* a zip archive without compression: photos are compressed already */
function zip(files,type='application/zip'){const out=[],dir=[];let at=0,size=0;const n=new Date,time=n.getHours()<<11|n.getMinutes()<<5,date=n.getFullYear()-1980<<9|n.getMonth()+1<<5|n.getDate();
 const rec=(sig,f,tail)=>{const d=new DataView(new ArrayBuffer(sig==0x04034b50?30:46));let p=0;const w=(v,b)=>{b==2?d.setUint16(p,v,true):d.setUint32(p,v,true);p+=b};w(sig,4);if(tail)w(20,2);w(20,2);w(0x800,2);w(0,2);w(time,2);w(date,2);w(f.crc,4);w(f.b.length,4);w(f.b.length,4);w(f.n.length,2);w(0,2);if(tail){w(0,2);w(0,2);w(0,2);w(0,4);w(f.at,4)}return new Uint8Array(d.buffer)};
 for(const[name,data]of files){const f={n:enc.encode(name),b:typeof data=='string'?enc.encode(data):data,at};f.crc=crc(f.b);const h=rec(0x04034b50,f);out.push(h,f.n,f.b);at+=h.length+f.n.length+f.b.length;const c=rec(0x02014b50,f,1);dir.push(c,f.n);size+=c.length+f.n.length}
 const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,size,true);e.setUint32(16,at,true);return new Blob([...out,...dir,new Uint8Array(e.buffer)],{type})}
const x=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/[\ud800-\udfff]/gu,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const HEAD='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',W='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"',O='http://schemas.openxmlformats.org/officeDocument/2006/relationships',PK='http://schemas.openxmlformats.org/package/2006/';
/* the newspaper page is 1240 x 1754; px() gives twips, emu() the unit of pictures */
const px=v=>Math.round(v*9.6016),emu=v=>Math.round(v*6096.77),HEADF='Markazi Text SemiBold',BODYF='IBM Plex Sans Arabic';
const rpr=(o)=>`<w:rPr><w:rFonts w:ascii="${o.f}" w:hAnsi="${o.f}" w:eastAsia="${o.f}" w:cs="${o.f}"/><w:b w:val="0"/><w:bCs w:val="0"/><w:color w:val="${o.c}"/><w:sz w:val="${Math.round(o.s*.96)}"/><w:szCs w:val="${Math.round(o.s*.96)}"/>${o.ar?'<w:rtl/><w:lang w:bidi="ar-SA"/>':''}</w:rPr>`;
const run=(t,o)=>`<w:r>${rpr(o)}<w:t xml:space="preserve">${x(t)}</w:t></w:r>`;
/* o: f font, s size, c colour, ar, jc, lh line height, style, keep */
const par=(inner,o={})=>`<w:p><w:pPr>${o.style?`<w:pStyle w:val="${o.style}"/>`:''}${o.keep?'<w:keepNext/>':''}${o.ar?'<w:bidi/>':''}<w:spacing w:before="${px(o.top||0)}" w:after="0" ${o.lh?`w:line="${px(o.lh)}" w:lineRule="exact"`:'w:line="240" w:lineRule="auto"'}/>${o.end?`<w:ind w:right="${px(o.end)}"/>`:''}${o.jc?`<w:jc w:val="${o.jc}"/>`:''}${o.f?'':'<w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr>'}${o.sect||''}</w:pPr>${inner}</w:p>`;
const text=(t,o)=>par(run(t,o),o),gap=(h,sect)=>par('',{lh:h,sect});
const cell=(w,inner,o={})=>`<w:tc><w:tcPr><w:tcW w:w="${px(w)}" w:type="dxa"/>${o.bar?`<w:tcBorders><w:${o.bar} w:val="single" w:sz="6" w:space="0" w:color="E6E1D7"/></w:tcBorders>`:''}${o.l||o.r?`<w:tcMar><w:left w:w="${px(o.l||0)}" w:type="dxa"/><w:right w:w="${px(o.r||0)}" w:type="dxa"/></w:tcMar>`:''}${o.va?`<w:vAlign w:val="${o.va}"/>`:''}</w:tcPr>${inner}</w:tc>`;
const row=(cells,o={})=>`<w:tr><w:trPr>${o.whole?'<w:cantSplit/>':''}${o.h?`<w:trHeight w:val="${px(o.h)}" w:hRule="exact"/>`:''}</w:trPr>${cells.join('')}</w:tr>`;
const table=(cols,rows,center)=>`<w:tbl><w:tblPr><w:tblW w:w="${cols.reduce((t,c)=>t+px(c),0)}" w:type="dxa"/>${center?'<w:jc w:val="center"/>':''}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${cols.map(c=>`<w:gridCol w:w="${px(c)}"/>`).join('')}</w:tblGrid>${rows.join('')}</w:tbl>`;
const NS=`${W} xmlns:r="${O}" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"`;
const st=(id,name,lvl)=>`<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:outlineLvl w:val="${lvl}"/></w:pPr></w:style>`;
const STYLES=HEAD+`<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${BODYF}" w:hAnsi="${BODYF}" w:eastAsia="${BODYF}" w:cs="${BODYF}"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="en-GB" w:bidi="ar-SA"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${st('Heading1','heading 1',0)}${st('Heading2','heading 2',1)}</w:styles>`;
/* a font travels inside the file, scrambled with its key as Word asks */
const odttf=(b,key)=>{const k=key.replace(/-/g,'').match(/../g).map(h=>parseInt(h,16)).reverse(),o=b.slice();for(let i=0;i<32;i++)o[i]^=k[i%16];return o};
/* the same design as the PDF, with text that can be edited.
   d = {ar, a, foot, head, rule, fonts:[{name,alt,b}], secs:[{band, rows:[[{b,w,h,cap}]], story:{fs, ar:{t,b,end}, en:{t,b,end}}}]}; a picture is {b, w, h, png} with its size on the page. alt = the font to use where the file's own cannot be read */
function word(d){const files=[],parts={document:[],header:[],footer:[]};let n=0;
 const pic=(f,part)=>{const id=++n,ext=f.png?'png':'jpg',cx=emu(f.w),cy=emu(f.h);files.push([`word/media/photo${id}.${ext}`,f.b]);parts[part].push([`p${id}`,'image',`media/photo${id}.${ext}`]);return`<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="Photo ${id}" descr="${x(f.cap||'')}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${id}" name="photo${id}.${ext}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="p${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`};
 const isAr=t=>/[\u0600-\u06FF]/.test(t),CW=1100,HG=46,mut='6D6A65',ink='26262B',ar=d.ar;
 const F=(inner,jc)=>par(inner,{f:BODYF,jc});
 /* the header and the section titles are pictures, so no other font can move them */
 const header=par(pic(d.head,'header'),{jc:'center'});
 const fo={f:BODYF,s:19,c:mut},fc=[cell(200,F(`<w:fldSimple w:instr=" PAGE ">${run('1',fo)}</w:fldSimple>`,ar?'left':'right')),cell(900,F(run(d.foot,fo),ar?'right':'left'))],fw=[200,900];if(!ar){fc.reverse();fw.reverse()}
 const footer=par(pic(d.rule,'footer'),{jc:'center'})+table(fw,[row(fc)])+gap(2);
 const sect=first=>`<w:sectPr>${first?'<w:headerReference w:type="default" r:id="h1"/><w:footerReference w:type="default" r:id="f1"/>':''}<w:type w:val="nextPage"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="${px(125)}" w:right="${px(70)}" w:bottom="${px(84)}" w:left="${px(70)}" w:header="${px(30)}" w:footer="${px(20)}" w:gutter="0"/></w:sectPr>`;
 const column=(q,isA,fs)=>{const lh=Math.round(fs*1.76);return q.b.split(/\r?\n/).filter(l=>l.trim()).map(l=>text(l.trim(),{f:BODYF,s:isA?fs:fs*.96,c:ink,ar:isA,jc:isA&&isAr(l)?'both':'left',lh})).join('')||gap(4)};
 const title=(q,isA,fs)=>{const s=fs*(isA?2.1:1.8);return q.t.trim()?text(q.t.trim(),{f:HEADF,s,c:d.a,ar:isA,lh:s*1.12,style:'Heading2',keep:1,end:q.end})+gap(fs*.5):gap(4)};
 const doc=d.secs.map((s,k)=>{let o=par(pic(s.band,'document'),{jc:'center',style:'Heading1'})+gap(6);
  s.rows.forEach((r,m)=>{const cols=[],cs=[];r.forEach((f,i)=>{if(i){cols.push(16);cs.push(cell(16,gap(2)))}cols.push(f.w);cs.push(cell(f.w,par(pic(f,'document'),{jc:'center'})+(f.cap?text(f.cap,{f:BODYF,s:19,c:mut,ar:isAr(f.cap),jc:'center',lh:30}):'')))});o+=table(cols,[row(cs,{whole:1})],1)+gap(m<s.rows.length-1?16:s.story?30:2)});
  if(s.story){const{fs}=s.story,E=s.story.en,R=s.story.ar,on=[E,R].map(q=>(q.t+q.b).trim()),half=CW/2;
   if(on[0]&&on[1])o+=table([half,half],[row([cell(half,title(E,false,fs),{r:HG,bar:'right'}),cell(half,title(R,true,fs),{l:HG,bar:'left'})],{whole:1}),row([cell(half,column(E,false,fs),{r:HG,bar:'right'}),cell(half,column(R,true,fs),{l:HG,bar:'left'})])]);else{const q=on[0]?E:R,isA=!on[0];o+=title(q,isA,fs)+column(q,isA,fs)}}
  return o+(k<d.secs.length-1?gap(1,sect(!k)):gap(1))}).join('')+sect(d.secs.length==1);
 const K=['7B1C5A52-3C0E-4F6B-9D21-A4E0C5F10B31','2E94D7A8-61B3-4C5F-8E07-5D3A9B72C644'];d.fonts.forEach((f,i)=>files.push([`word/fonts/font${i+1}.odttf`,odttf(f.b,K[i])]));
 const rels=L=>HEAD+`<Relationships xmlns="${PK}relationships">${L.map(([id,t,to])=>`<Relationship Id="${id}" Type="${O}/${t}" Target="${to}"/>`).join('')}</Relationships>`;
 const type=[['document','document.main'],['styles','styles'],['settings','settings'],['fontTable','fontTable'],['header1','header'],['footer1','footer']];
 return zip([['[Content_Types].xml',HEAD+`<Types xmlns="${PK}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/><Default Extension="odttf" ContentType="application/vnd.openxmlformats-officedocument.obfuscatedFont"/>${type.map(([f,t])=>`<Override PartName="/word/${f}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${t}+xml"/>`).join('')}</Types>`],
 ['_rels/.rels',rels([['r1','officeDocument','word/document.xml']])],
 ['word/document.xml',HEAD+`<w:document ${NS}><w:background w:color="FFFFFF"/><w:body>${doc}</w:body></w:document>`],
 ['word/header1.xml',HEAD+`<w:hdr ${NS}>${header}</w:hdr>`],['word/footer1.xml',HEAD+`<w:ftr ${NS}>${footer}</w:ftr>`],
 ['word/_rels/document.xml.rels',rels([['s1','styles','styles.xml'],['s2','settings','settings.xml'],['s3','fontTable','fontTable.xml'],['h1','header','header1.xml'],['f1','footer','footer1.xml'],...parts.document])],
 ['word/_rels/header1.xml.rels',rels(parts.header)],['word/_rels/footer1.xml.rels',rels(parts.footer)],
 ['word/fontTable.xml',HEAD+`<w:fonts ${W} xmlns:r="${O}">${d.fonts.map((f,i)=>`<w:font w:name="${f.name}"><w:altName w:val="${f.alt}"/><w:embedRegular r:id="t${i+1}" w:fontKey="{${K[i]}}"/></w:font>`).join('')}</w:fonts>`],
 ['word/_rels/fontTable.xml.rels',rels(d.fonts.map((f,i)=>[`t${i+1}`,'font',`fonts/font${i+1}.odttf`]))],
 ['word/styles.xml',STYLES],['word/settings.xml',HEAD+`<w:settings ${W}><w:displayBackgroundShape/><w:embedTrueTypeFonts/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`],
 ...files],'application/vnd.openxmlformats-officedocument.wordprocessingml.document')}
return{word,zip}})();
