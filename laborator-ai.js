// „Laboratorul”: modelele făcute de noi, cu examenele lor, și trei demonstrații. Datele: laborator.json (algoritm/laborator/date.py) și sens_cuvinte.json.
{
const $=i=>document.getElementById(i),h=CIF.el,de=CIF.deLa,zi=CIF.zi;
// r = regula simplă, m = modelul, amândouă pe scara 0-100; x = starea: t trecut, r țintă ratată, p picat, o doar probă
const ST={t:'Trecut',r:'Țintă ratată',p:'Picat',o:'Doar probă'};
const EX=[
{n:'Căutarea după sens',x:'t',r:55,m:80,ce:'din 100 de întrebări, la câte apare pagina bună în primele trei',cum:'40 de întrebări noi: 32 rezolvate, față de 22 la căutarea după cuvinte.',cine:'Întrebările și răspunsurile au fost scrise de un AI.',lim:'Știe doar cuvintele pe care le-a întâlnit. La cele rare poate greși.',f:'Fiecare cuvânt devine 64 de numere, învățate din vecinii lui: PPMI(a, b) = max(0, log P(a, b) / (P(a) · P(b))), apoi SVD.',u:'#biblioteca',l:'Constituția și codurile'},
{n:'Gruparea știrilor',x:'t',r:62,m:94,ce:'scorul F1: cât găsește și cât nimerește, împreună',cum:'253 de titluri dintr-o singură zi: 305 perechi bune, 8 greșite, 29 ratate.',cine:'Perechile corecte au fost stabilite de un AI, înainte de examen.',lim:'După examen am făcut regula mai strictă, fiindcă unea și știri doar înrudite. Varianta de pe site nu a dat încă un examen nou.',f:'Scorul a două titluri = 0,7 · asemănarea de sens + 0,3 · cuvintele comune (TF-IDF).',u:'#stiri',l:'Știri'},
{n:'Harta parlamentarilor',x:'t',r:77,m:86,ce:'din 100 de voturi ascunse ale neafiliaților, câte ghicește',cum:'7.043 de voturi ascunse din octombrie-decembrie 2026. La toți parlamentarii la un loc: 98,3%, față de 97,6% la regula „votează ca partidul lui”.',cine:'Răspunsurile sunt voturile oficiale.',lim:'Ghicește un vot când vede cum au votat ceilalți la aceeași lege. Nu prezice viitorul. Desenul de pe site folosește altă setare decât cea de la examen.',f:'Filtru Kalman. După fiecare vot, poziția omului se corectează: m ← m + P·a·(y − p) / (1 + p(1 − p)·aᵀPa).',u:'#hartavot',l:'Harta parlamentarilor'},
{n:'Legi asemănătoare',x:'t',r:64,m:82,ce:'din 100 de legi, la câte apare perechea corectă în primele trei',cum:'87 de legi trecute prin ambele Camere: după titlul de la Senat, trebuia găsită descrierea de la Cameră.',cine:'Răspunsurile vin din numerele oficiale ale legilor.',lim:'Pe site arată doar potrivirile foarte sigure, deci puține.',f:'Scorul = cuvintele comune + 2 · asemănarea de sens + 0,3 dacă modifică aceeași lege.',u:'#urmeaza',l:'Ce urmează în Parlament'},
{n:'Orientarea știrilor',x:'r',r:14,m:76,ce:'din 100 de articole marcate stânga sau dreapta, câte sunt marcate corect',cum:'360 de articole: 17 marcate, 13 corect. Metoda veche marca 50, din care 7 corect.',cine:'Articolele au fost judecate de un AI, fără să știe publicația.',lim:'Tace des: a găsit doar 13 din cele 44 de articole cu orientare. Ne propusesem 15. Am pus-o totuși pe site, fiindcă greșește mult mai rar decât metoda veche.',f:'Media a trei modele care citesc tot articolul. Sub un prag, răspunsul e „?”.',u:'#algoritm',l:'Cum decide algoritmul'},
{n:'Orientarea știrilor din lume',x:'p',r:42,m:60,ce:'scorul F1 pe trei răspunsuri: stânga, centru, dreapta',cum:'160 de știri. Scorul e mai bun decât al regulii, dar doar 8 din cele 19 etichete stânga sau dreapta erau corecte. Cerusem cel puțin jumătate.',cine:'Știrile au fost judecate de un AI.',lim:'Marca drept „stânga” știri neutre din ziare de stânga. Nu e pe site.'},
{n:'Cum votează un partid',x:'p',r:83,m:84,ce:'acuratețea echilibrată: voturile „da” și „nu” cântăresc la fel',cum:'160 de legi. Regula simplă: „votează cum votează de obicei la legile acelor inițiatori”.',cine:'Răspunsurile sunt voturile oficiale.',lim:'Un punct în plus poate fi noroc. Contează mai ales cine propune legea, iar asta știa și regula. Nu e pe site.'},
{n:'Traseul partidelor',x:'o',r:73,m:82,ce:'din 100 de voturi ascunse la legile disputate, câte ghicește',cum:'Am ascuns 10% din voturile partidelor și le-am ghicit din rest.',cine:'Răspunsurile sunt voturile oficiale.',lim:'A fost o verificare din timpul lucrului, nu un examen cu reguli scrise dinainte. De aceea nu o numărăm.',f:'P(partidul votează „da”) = σ(a · x(luna) − b), unde poziția x se mișcă puțin de la o lună la alta.',u:'#traseu',l:'Traseul partidelor'}];
function note(){const u=$('lb-e');for(const e of EX){const l=h('li'),d=h('details'),s=h('summary'),g=h('span','lb-g');g.setAttribute('role','img');g.setAttribute('aria-label',`regula simplă ${e.r}, modelul ${e.m}, din 100`);
    const a=Math.min(e.r,e.m),b=Math.max(e.r,e.m);g.style.cssText=`--a:${a}%;--b:${b-a}%;--r:${e.r}%;--m:${e.m}%`;g.append(h('i','l'),h('i','r'),h('i','m'));
    s.append(h('b','',e.n),h('span','lb-s '+e.x,ST[e.x]),g,h('span','lb-v',`${e.r} → ${e.m}`));
    const c=h('div','lb-d'),D=h('dl');for(const[k,v]of[['Ce arată cifra',e.ce[0].toUpperCase()+e.ce.slice(1)+'.'],['Examenul',e.cum],['Cine a dat răspunsurile',e.cine],['Limite',e.lim],...(e.f?[['Formula',e.f]]:[])])D.append(h('dt','',k),h('dd',k=='Formula'?'lb-f':'',v));c.append(D);
    if(e.u){const p=h('p'),x=h('a','',`Vezi pe site: ${e.l}`);x.href=e.u;p.append(x);c.append(p)}d.append(s,c);l.append(d);u.append(l)}
  const N=EX.filter(e=>e.x!='o'),t=N.filter(e=>e.x=='t').length;RASP('laborator',t,`din ${N.length} examene trecute`,'Am comparat fiecare model cu o regulă simplă, pe date pe care nu le văzuse. Două au picat, iar unul și-a ratat ținta la limită.')}

/* ---------- Jocul: ghicește un vot ascuns ---------- */
function joc(D){const V=[...D.voturi];for(let i=V.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[V[i],V[j]]=[V[j],V[i]]}let k=0;const S={tu:0,m:0,r:0},o=$('lb-j');
  const titlu=t=>{t=t.replace(/^(propunere legislativă |proiect de lege |lege )?(privind|pentru) /i,'');return t[0].toUpperCase()+t.slice(1)},spune=y=>y?'a votat pentru':'nu a votat pentru';
  function runda(f){const v=V[k],c=h('div','lb-c'),q=h('div','lb-q'),g=h('ul','lb-o');
    c.append(h('p','lb-k',`${v.c=='Senat'?'Senat':'Camera Deputaților'} · ${zi(v.d)}`),h('h3','',titlu(v.t)));
    for(const[p,a,b]of v.o){const l=h('li'),z=h('div'),i=h('i');i.style.width=100*a/b+'%';z.append(i);l.append(h('b','',p),z,h('span','',`${a} din ${b}`));if(p==v.g)l.className='eu';g.append(l)}
    c.append(h('p','lb-k','Câți au votat pentru, din cei pe care îi vede modelul'),g);
    const i=h('p','lb-i');i.append('Cum a votat ',h('strong','',v.n),v.g=='Neafiliați'?', neafiliat?':`, ${v.g}?`);const B=h('div','lb-b'),r=h('div','lb-r');r.setAttribute('aria-live','polite');
    for(const[y,t]of[[1,'Pentru'],[0,'Împotrivă sau s-a abținut']]){const b=h('button','',t);b.type='button';b.onclick=()=>raspuns(y,b);B.append(b)}
    function raspuns(y,b){k++;const mo=v.m>.5?1:0;S.tu+=y==v.y;S.m+=mo==v.y;S.r+=v.r==v.y;for(const x of B.children)x.disabled=true;b.classList.add('ales');
      const L=h('ul','lb-l');for(const[n,ok,t]of[['Tu',y==v.y,y?'ai ales „pentru”':'ai ales „împotrivă sau s-a abținut”'],['Modelul',mo==v.y,`${spune(mo)}, ${v.m>.99||v.m<.01?'sigur peste 99%':`sigur ${Math.round(100*Math.max(v.m,1-v.m))}%`}`],['Regula „ca grupul lui”',v.r==v.y,spune(v.r)]]){const l=h('li',ok?'da':'nu');l.append(h('b','',n),h('span','',t),h('em','',ok?'corect':'greșit'));L.append(l)}
      const a=h('a','','Votul oficial');a.href=v.u;a.target='_blank';a.rel='noopener noreferrer';const P=h('p','lb-a');P.append(h('strong','',v.y?'A votat pentru.':'Nu a votat pentru.'),' ',a);
      const n=h('button','lb-n',k<V.length?'Următorul vot':'De la început');n.type='button';n.onclick=()=>{if(k>=V.length){k=0;S.tu=S.m=S.r=0}runda(1)};r.append(P,L,n);n.focus({preventScroll:true});scor()}
    q.append(i,B,r);o.replaceChildren(c,q);if(f)B.firstElementChild.focus({preventScroll:true})}
  const scor=()=>{$('lb-sc').textContent=k?`După ${k==1?'un vot':de(k,'voturi')}: tu ${S.tu}, modelul ${S.m}, regula ${S.r}.`:''};
  $('lb-jn').textContent=`Cele ${V.length} de cazuri sunt trase la sorți din ${de(D.cazuri,'voturi')} la care regula nu e sigură. La toate acestea, modelul nimerește ${Math.round(100*D.model)}%, iar regula ${Math.round(100*D.regula)}%.`;runda()}

/* ---------- Gruparea: cât de strict? ---------- */
function grupare(D){const T=D.titluri,A=D.asem,r=$('lb-p'),o=$('lb-t');
  const uneste=p=>{let g=T.map((_,i)=>[i]);for(;;){let b=null,m=p;for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){let s=0;for(const x of g[i])for(const y of g[j])s+=A[x][y];s/=g[i].length*g[j].length;if(s>m){m=s;b=[i,j]}}if(!b)return g;g[b[0]]=[...g[b[0]],...g[b[1]]];g.splice(b[1],1)}};
  let v='';const arata=()=>{const p=+r.value/100,g=uneste(p).sort((a,b)=>b.length-a.length||a[0]-b[0]),k=JSON.stringify(g);$('lb-po').textContent=p.toLocaleString('ro-RO',{minimumFractionDigits:2});r.setAttribute('aria-valuetext',`prag ${p}, ${g.length} subiecte`);if(k==v)return;v=k;
    $('lb-ps').textContent=`${de(T.length,'titluri')}, ${de(g.length,'subiecte')}.`;o.replaceChildren(...g.map(x=>{const l=h('li',x.length>1?'lb-u':'');for(const i of x){const a=h('a','',T[i].t);a.href=T[i].u;a.target='_blank';a.rel='noopener noreferrer';const q=h('p');q.append(a,h('small','',T[i].s));l.append(q)}return l}))};r.oninput=arata;arata()}

/* ---------- Cuvinte vecine ---------- */
let W=null;const incarca=()=>W??=CIF.ia('sens_cuvinte.json').then(d=>{const w=d.w.split(' '),v=new Int8Array(Uint8Array.from(atob(d.v),c=>c.charCodeAt(0)).buffer),n=w.map((_,i)=>{let s=0;for(let k=0;k<64;k++)s+=v[i*64+k]**2;return Math.sqrt(s)||1});return{w,v,n,ix:new Map(w.map((x,i)=>[x,i]))}}).catch(e=>{W=null;throw e});
async function vecini(q){const o=$('lb-w'),c=q.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)[0];if(!c)return;for(const b of $('lb-ex').children)b.setAttribute('aria-pressed',b.dataset.q==c);
  let d;try{d=await incarca()}catch{o.replaceChildren(h('li','m','Cuvintele nu s-au putut încărca. Încearcă din nou.'));return}
  const i=d.ix.get(c);if(i==null){o.replaceChildren(h('li','m',`Modelul nu a întâlnit destul de des cuvântul „${q.trim()}”.`));return}
  const L=d.w.map((x,j)=>{let s=0;for(let k=0;k<64;k++)s+=d.v[i*64+k]*d.v[j*64+k];return[s/d.n[i]/d.n[j],x]}).filter(x=>x[1]!=c).sort((a,b)=>b[0]-a[0]).slice(0,8);
  o.replaceChildren(...L.map(([s,x])=>{const l=h('li'),b=h('div'),e=h('i');e.style.width=100*Math.max(0,s)+'%';b.append(e);l.append(h('b','',x),b,h('span','',s.toLocaleString('ro-RO',{minimumFractionDigits:2,maximumFractionDigits:2})));return l}))}

CIF.pagina('laborator',['laborator.json'],D=>{note();joc(D);grupare(D);
  $('lb-ex').replaceChildren(...[['leafa','leafă'],['chirie','chirie'],['procuror','procuror'],['curent','curent'],['motiune','moțiune']].map(([q,t])=>{const b=h('button','',t);b.type='button';b.dataset.q=q;b.onclick=()=>{$('lb-wq').value=t;vecini(t)};return b}));
  $('lb-wf').onsubmit=e=>{e.preventDefault();vecini($('lb-wq').value)};
  // fișierul cu cuvinte are 1,5 MB: se încarcă abia când ajungi la el
  new IntersectionObserver((e,ob)=>{if(e.some(x=>x.isIntersecting)){ob.disconnect();$('lb-wq').value='leafă';vecini('leafă')}},{rootMargin:'200px'}).observe($('lb-wf'))});
}
