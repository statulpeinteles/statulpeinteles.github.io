// „Cât durează o lege”: numărat din fișele de pe cdep.ro (algoritm/durata/scoate.py). Pagina nu folosește modelul, doar ce s-a întâmplat deja.
{
const $=i=>document.getElementById(i),h=CIF.el,s=CIF.sv,nr=CIF.nr,de=CIF.deLa,zi=CIF.zi;
const T=[{n:'Proiect al Guvernului',l:'Guvern',m:'proiecte ale Guvernului',d:'proiectele Guvernului',k:'guvern',u:'proiect al Guvernului'},{n:'Ordonanță',l:'Ordonanțe',m:'ordonanțe',d:'ordonanțe',k:'ordonanță',u:'ordonanță'},{n:'Propunere adoptată de Senat',l:'Adoptate de Senat',m:'propuneri ale parlamentarilor adoptate de Senat',d:'propunerile parlamentarilor adoptate de Senat',k:'adoptată de Senat',u:'propunere a parlamentarilor, adoptată de Senat'},{n:'Propunere respinsă de Senat',l:'Respinse de Senat',m:'propuneri ale parlamentarilor respinse de Senat',d:'propunerile parlamentarilor respinse de Senat',k:'respinsă de Senat',u:'propunere a parlamentarilor, respinsă de Senat'}];
const VR=['de mai puțin de o lună','de 1-3 luni','de 3-6 luni','de 6-12 luni','de 1-2 ani','de peste 2 ani'],BV=[30,91,182,365,730],ZI=864e5,fara=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const cat=z=>{const l=Math.floor(z/30.44),a=Math.floor(l/12),r=l%12,L=r?r==1?'o lună':de(r,'luni'):'';return l<1?z<=1?'o zi':de(z,'zile'):a?(a==1?'un an':de(a,'ani'))+(L?' și '+L:''):L};
const din=p=>p<1?'aproape niciuna':`cam ${p} din 100`;
CIF.pagina('durata',['durata.json'],D=>{
  const AZI=Date.parse(D.la),W=D.legi,varsta=w=>Math.round((AZI-Date.parse(w[3]))/ZI),vechi=W.filter(w=>varsta(w)>730),res=vechi.filter(w=>w[2]==D.tip.indexOf('respinsă de Senat')).length;
  RASP('durata',nr(vechi.length),`din ${nr(W.length)}`,`Atâtea legi așteaptă de peste doi ani votul final al Camerei Deputaților.${res*2>vechi.length?' Mai mult de jumătate fuseseră respinse de Senat.':''}`);
  /* ---------- graficul ---------- */
  let ales=0,tt;const G=$('dr-g'),C=T.map(t=>D.tipuri[t.k].c),PAS=14;
  function desen(){const w=G.clientWidth;if(!w)return;const mic=w<640,H=mic?320:400,st=38,dr=mic?134:178,sus=14,jos=32,X=z=>st+z/730*(w-st-dr),Y=p=>sus+(100-p)/100*(H-sus-jos),S=s('svg',{viewBox:`0 0 ${w} ${H}`,role:'img','aria-label':'Câte legi din 100 au primit votul final, după cât timp de la intrarea la Cameră. Aceleași cifre sunt în tabelul de sub grafic.'});
    for(const p of[0,25,50,75,100])S.append(s('line',{x1:st,x2:w-dr,y1:Y(p),y2:Y(p),class:p?'dr-x':'dr-x z'}),s('text',{x:st-8,y:Y(p)+5,'text-anchor':'end'},p));
    for(const[z,t]of mic?[[0,'intrare'],[365,'1 an'],[730,'2 ani']]:[[0,'intrare'],[182,'6 luni'],[365,'1 an'],[547,'1 an și 6 luni'],[730,'2 ani']])S.append(s('text',{x:X(z),y:H-8,'text-anchor':z?z==730?'end':'middle':'start'},t));
    const cur=s('line',{class:'dr-k',y1:sus,y2:H-jos,visibility:'hidden'});S.append(cur);
    const cap=C.map((c,i)=>({i,y:Y(c.at(-1))+5})).sort((a,b)=>a.y-b.y);cap.forEach((c,i)=>{if(i&&c.y-cap[i-1].y<18)c.y=cap[i-1].y+18});
    for(const i of[...C.keys()].sort((a,b)=>(a==ales)-(b==ales))){const g=s('g',{class:'dr-l'+(i==ales?' al':'')}),d='M'+C[i].map((p,k)=>`${X(k*PAS).toFixed(1)} ${Y(p).toFixed(1)}`).join('L');g.append(s('path',{d,class:'a'}),s('path',{d,class:'t'}),s('circle',{cx:X((C[i].length-1)*PAS),cy:Y(C[i].at(-1)),r:4.5}));
      const q=s('text',{x:w-dr+12,y:cap.find(c=>c.i==i).y,class:'n'},mic?T[i].l:`${T[i].l}, ${D.tipuri[T[i].k].a[2]}%`);g.append(q);g.onclick=()=>alege(i);S.append(g)}
    tt=h('div','dr-tt');tt.hidden=true;const pune=e=>{const r=S.getBoundingClientRect(),x=e.clientX-r.left;if(x<st-6||x>w-dr+6){ascunde();return}const k=Math.max(0,Math.min(C[0].length-1,Math.round((x-st)/(w-st-dr)*730/PAS))),px=X(k*PAS);cur.setAttribute('x1',px);cur.setAttribute('x2',px);cur.setAttribute('visibility','visible');
      tt.hidden=false;tt.replaceChildren(h('b','',k?`după ${de(k*PAS,'zile')}`:'la intrare'),...[...C.keys()].sort((a,b)=>C[b][k]-C[a][k]).map(i=>{const p=h('p',i==ales?'al':'');p.append(h('span','',T[i].l),h('strong','',Math.round(C[i][k])+'%'));return p}));const j=tt.offsetWidth;tt.style.left=(px+j+16>w?px-j-12:px+12)+'px'},ascunde=()=>{tt.hidden=true;cur.setAttribute('visibility','hidden')};
    S.onpointermove=pune;S.onpointerdown=pune;S.onpointerleave=ascunde;G.replaceChildren(S,tt)}
  function alege(i){ales=i;for(const b of $('dr-f').children)b.setAttribute('aria-pressed',+b.dataset.i==i);window.aluneca?.($('dr-f'));const t=D.tipuri[T[i].k];
    $('dr-p').textContent=t.med?`Jumătate dintre ${T[i].d} au primit votul final în ${t.med<730?de(t.med,'zile'):cat(t.med)}.`:`Dintre ${T[i].d}, doar ${t.a[1]} din 100 au primit votul final într-un an. Majoritatea nu ajung la vot nici în patru ani.`;
    for(const r of $('dr-t').tBodies[0].rows)r.classList.toggle('al',+r.dataset.i==i);desen()}
  $('dr-f').replaceChildren(...T.map((t,i)=>{const b=h('button','',t.n);b.type='button';b.dataset.i=i;b.onclick=()=>alege(i);return b}));
  $('dr-t').tBodies[0].replaceChildren(...T.map((t,i)=>{const d=D.tipuri[t.k],r=h('tr');r.dataset.i=i;const c=h('th','',t.n);c.scope='row';r.append(c,h('td','',nr(d.n)),...d.a.map(p=>h('td','',p+'%')));return r}));
  /* ---------- caută o lege ---------- */
  const q=$('dr-q'),IX=W.map(w=>fara(w[0]+' '+w[1])),plen=W.filter(w=>w[6]);
  const rand=(w,cl)=>{const l=h('li'),b=h('button');b.type='button';b.setAttribute('aria-pressed','false');b.append(h('b','',w[1]),h('small','',`${w[0]} · așteaptă de ${cat(varsta(w))}`));b.onclick=()=>{for(const x of $('dr-l').querySelectorAll('button'))x.setAttribute('aria-pressed',x==b);fisa(w,cl!==0)};l.append(b);return l};
  function fisa(w,vezi){const t=T.findIndex(x=>x.k==D.tip[w[2]]),z=varsta(w),b=BV.filter(x=>z>=x).length,S=D.stat[`${w[2]}${w[4]}${b}`],F=$('dr-d'),a=h('a','','Fișa oficială');a.href=`https://www.cdep.ro/ords/pls/proiecte/upl_pck2015.proiect?cam=2&idp=${w[5]}`;a.target='_blank';a.rel='noopener noreferrer';
    const m=h('p','dr-m',`${w[0]} · ${T[t].u} · `);m.append(a);F.replaceChildren(h('h3','',w[1]),m,h('p','dr-c',cat(z)),h('p','dr-m',`de când a intrat la Camera Deputaților, pe ${zi(w[3])}.`),h('h4','','Unde e acum'),h('p','',w[4]?w[6]?'Comisia și-a dat raportul, iar legea a fost pusă recent pe ordinea de zi. Urmează votul.':'Comisia și-a dat raportul. Așteaptă să ajungă la votul tuturor deputaților.':w[6]?'A fost pusă recent pe ordinea de zi, dar pe fișă nu apare raportul comisiei.':'Așteaptă raportul comisiei.'));
    if(S){const[n,p6,p12,f]=S,p=h('p');p.append(`În următoarele 6 luni au primit votul final `,h('strong','',din(p6)),', iar într-un an ',h('strong','',din(p12)),'.');F.append(h('h4','','Ce s-a întâmplat cu altele ca ea'),p,h('p','dr-m',`Numărat la ${de(n,T[t].m)}${f?w[4]?', cu raportul depus':', fără raport':''}, care așteptau ${VR[b]}. Arată cum a fost, nu ce se va întâmpla cu legea aceasta.`))}
    if(vezi&&innerWidth<=860)F.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
  function lista(){const c=fara(q.value.trim()).split(/\s+/).filter(x=>x.length>1),L=c.length?W.filter((_,i)=>c.every(x=>IX[i].includes(x))):plen;
    $('dr-ln').textContent=c.length?L.length?`${L.length==1?'O lege găsită':de(L.length,'legi')+' găsite'}${L.length>8?', cele mai noi 8':''}.`:'Nu am găsit nicio lege care așteaptă. Poate a fost deja votată sau e încă la Senat.':'Puse recent pe ordinea de zi:';
    $('dr-l').replaceChildren(...[...L].reverse().slice(0,8).map(w=>rand(w)))}
  q.oninput=lista;lista();{const b=$('dr-l').querySelector('button');if(b){b.setAttribute('aria-pressed','true');fisa([...plen].reverse()[0],false)}}
  $('dr-la').textContent=zi(D.la);alege(0);let lat=0;new ResizeObserver(()=>{const w=G.clientWidth;if(w&&w!=lat){lat=w;desen()}}).observe(G)});
}
