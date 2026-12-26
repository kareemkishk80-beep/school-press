// Older phones
if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{value(i){return this[i<0?this.length+i:i]}});
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.min(+r||0,w/2,h/2);this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};
// The ten schools: names exactly as on their logos, em = emblem, lock = full logo, a = text ink, b = the school's quiet accent.
const B=(school,sub,lock,em='britus',a='#26262b',b='#650318')=>({school,sub,lock:`brand/${lock}.png`,em:`brand/em-${em}.png`,a,b});
const BRANDS={
branch1:B('Britus International Schools','AL Olaya','olaya'),
branch2:B('Education Castle International Schools','','castle'),
branch3:B('Leadership International Schools','','leader'),
branch4:B('Rowad Alfarabi International Schools','','farabi'),
branch5:B('Education Gate International Schools','AL Rawdah','rawdah'),
branch6:B('Britus International Schools','Special Education','special'),
branch7:B('Britus International Schools','Bahrain','bahrain'),
branch8:B('British International School Of Tunis','BIST','bist','bist','#26262b','#7d0a2d'),
branch9:B('Belvedere British School','','belv','belv','#26262b','#2c6a1c'),
branch10:B('The Sheffield Private School','','sheff','sheff','#26262b','#7a6638')};
const full=u=>{const b=BRANDS[u];return b?b.school+(b.sub?' - '+b.sub:''):''};
