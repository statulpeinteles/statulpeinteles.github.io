// Legături făcute dinainte, pe laptop, cu Qwen3-Embedding (algoritm/sens). În browser nu rulează niciun AI.
// SENS(q): căutarea pe limba omului, din intrebari.json. LEGAT(a): pagini care explică o știre și zilele dinainte, din legaturi.json.
{
const nz=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const GOL=new Set('a ai al ale am ar are as asta au avea ca cand care cat cate cati ce cea cei cel cine cu cum da daca de despre din dintre dupa e ei ele este eu fac face faci fara fi fie fiu fost ii il imi in inca intr intre isi iti la le lui ma mai mea mei mele mereu meu mi mie mine mult ne nici nu o ori pe pentru pot poate prea prin sa sau se si sunt sus ta te ti tu un una unei unui va vreau voie trebuie acum cineva ceva azi maine foarte dar bun buna cel inseamna program venit la-i spre stau drept dreptul lege legea legal este-n'.split(' '));
const rad=w=>w.length>5?w.slice(0,5):w,cuv=s=>[...new Set(nz(s).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!GOL.has(w)).map(rad))];
let I=[],F=new Map();
const pregateste=l=>{I=l.map(([h,t,q,x,k=''])=>({h,t,k,s:x,q:q.map(z=>[z,new Set(cuv(z))]),toate:new Set(cuv(q.join(' ')+' '+t+' '+k)),x:new Set(cuv(x))}));F=new Map();for(const p of I)for(const w of new Set([...p.toate,...p.x]))F.set(w,(F.get(w)??0)+1)};
// Un cuvânt rar cântărește mai mult. Cerem să se potrivească aproape jumătate din întrebare, altfel nu arătăm nimic.
const greu=w=>F.has(w)?Math.log(1+I.length/F.get(w)):1.6;   // un cuvânt necunoscut trage puțin în jos
function gaseste(q){const c=cuv(q);if(!c.length||!I.length)return[];const tot=c.reduce((s,w)=>s+greu(w),0),r=[];
  for(const p of I){let s=0,n=0;for(const w of c)if(p.toate.has(w)){s+=greu(w);n++}else if(p.x.has(w))s+=greu(w)*.6;
    if(!n||s/tot<.42||n<2&&c.length>1&&s/tot<(c.some(w=>p.toate.has(w)&&F.get(w)<2)?.45:.6))continue;
    const b=p.q.map(([z,k])=>[c.filter(w=>k.has(w)).reduce((s,w)=>s+greu(w),0)/(tot+.25*k.size),z]).sort((a,b)=>b[0]-a[0])[0];r.push([s/tot+b[0],p,b[1]])}
  r.sort((a,b)=>b[0]-a[0]);return r.filter(x=>x[0]>=r[0][0]*.72).slice(0,3).map(([,p,z])=>({h:p.h,t:p.t,q:z}))}
// Căutarea după sens: fiecare cuvânt are 64 de numere, învățate din vecinii lui în stenograme, articole și legi (algoritm/sens/vecini.py).
// „Leafă” stă lângă „salariu”. Fișierul se încarcă abia când deschizi căutarea; până atunci merge varianta pe cuvinte.
const GOL2=new Set([...GOL,...'are avea avut fost sunt este suntem dupa inainte care doar fara daca cat cate cum unde acum luni ani zile'.split(' ')]);
const cuv2=s=>[...new Set(nz(s).match(/[a-z0-9]{3,}/g)??[])].filter(w=>!GOL2.has(w));let VX=null;
function vector(s){const o=new Float32Array(64);for(const w of cuv2(s)){const i=VX.gas(w);if(i==null)continue;for(let k=0;k<64;k++)o[k]+=VX.v[i*64+k]*VX.g[i]}let n=1e-9;for(const x of o)n+=x*x;n=Math.sqrt(n);return o.map(x=>x/n)}
const ori=(a,b)=>{let s=0;for(let k=0;k<64;k++)s+=a[k]*b[k];return s};
function pregateste2(d){const w=d.w.split(' '),ix=new Map(w.map((x,i)=>[x,i])),b=Uint8Array.from(atob(d.v),c=>c.charCodeAt(0)),so=[...w].sort(),mem=new Map();
  const caut=q=>{if(ix.has(q))return ix.get(q);for(let k=q.length-1;k>Math.max(4,q.length-4);k--){const p=q.slice(0,k);let a=0,z=so.length;while(a<z){const m=a+z>>1;so[m]<p?a=m+1:z=m}let r=null;for(;a<so.length&&so[a].startsWith(p);a++){const i=ix.get(so[a]);if(r==null||i<r)r=i}if(r!=null)return r}return null};
  VX={v:new Int8Array(b.buffer),g:d.g,gas:q=>{if(!mem.has(q))mem.set(q,caut(q));return mem.get(q)}};
  const rd=w=>w.length>5?w.slice(0,5):w,F2=new Map();for(const p of I){p.a2=new Set(cuv2([p.t,...p.q.map(x=>x[0]),p.k].join(' ')).map(rd));p.b2=new Set(cuv2(p.s).map(rd));for(const x of new Set([...p.a2,...p.b2]))F2.set(x,(F2.get(x)??0)+1);p.v=vector([p.t,...p.q.map(x=>x[0]),p.s,p.k].join(' '));p.qv=p.q.map(x=>vector(x[0]))}
  VX.gr=x=>F2.has(x)?Math.log(1+I.length/F2.get(x)):1.6;VX.rd=rd}
function dupaSens(q){const c=[...new Set(cuv2(q).map(VX.rd))];if(!c.length)return[];const v=vector(q),t=c.reduce((s,w)=>s+VX.gr(w),0),r=I.map(p=>{let m=-1,z=0;p.qv.forEach((x,i)=>{const s=ori(x,v);if(s>m){m=s;z=i}});return[.5*m+.5*ori(p.v,v)+.5*c.reduce((s,w)=>s+(p.a2.has(w)?VX.gr(w):p.b2.has(w)?.6*VX.gr(w):0),0)/t,p,p.q[z][0]]}).sort((a,b)=>b[0]-a[0]);
  return r[0][0]<=.7?[]:r.filter(x=>x[0]>.7&&x[0]>=r[0][0]*.7).slice(0,3).map(([,p,z])=>({h:p.h,t:p.t,q:z}))}
const raspunde=q=>VX?dupaSens(q):gaseste(q);
window.SENS=q=>raspunde(q).map(x=>({t:x.q,k:'',r:[{g:'Ce spune legea',t:x.q,s:x.t,f:()=>{location.hash=x.h}}]}));window.SENS.gaseste=raspunde;window.SENS.pregateste2=pregateste2;window.SENS.pregateste=pregateste;
const X=new Map();let RG=[],XS=/$^/;
// Știrile apărute după ultima rulare de pe laptop: aceleași reguli cu cuvinte, fără Qwen. Doar după titlu; unde Qwen a citit deja știrea și a tăcut, tăcem și aici.
const dupaReguli=a=>{const t=nz(a.t),p=nz(a.p??'');if(a.lume||XS.test(t)&&!/\b(roman|guvernul niculescu|nicusor dan|ccr|psd|aur\b|pnl|usr|udmr)/.test(t+' '+p))return null;
  const fel=h=>h.split('-')[0],o=[];for(const[h,n]of RG.filter(r=>r[2].test(t)))if(o.length<3&&o.filter(x=>fel(x[1])==fel(h)).length<2)o.push([n,h]);return o.length?{e:o}:null};
window.LEGAT=a=>{for(const x of a?.art??[]){const v=X.get(x.id);if(v!==undefined)return v}return a?.art?dupaReguli(a):null};
if(typeof document!='undefined'){const ia=f=>fetch(f).then(r=>{if(!r.ok)throw 0;return r.json()});
  ia('intrebari.json').then(pregateste).catch(()=>{});
  let cerut=0;const adu=()=>{if(!cerut++)ia('sens_cuvinte.json').then(d=>{if(I.length)pregateste2(d)}).catch(()=>{cerut=0})};addEventListener('cauta',adu);addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=='k')adu()});
  ia('legaturi.json').then(d=>{RG=d.r.map(([h,n,r])=>[h,n,new RegExp(r)]);XS=new RegExp(d.x,'i');for(const i of d.t)X.set(i,null);for(const v of Object.values(d.s))for(const i of v.i)X.set(i,v)}).catch(()=>{})}
}
