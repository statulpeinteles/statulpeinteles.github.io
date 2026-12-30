// „Harta parlamentarilor”: un punct pentru fiecare om, așezat după cum votează. Datele vin din harta-oameni.json (algoritm/parlamentari/scoate.py).
// Doar poziția punctelor vine din model. Procentele și vecinii sunt numărați direct din voturile oficiale.
{
const $=i=>document.getElementById(i),h=CIF.el,s=CIF.sv,nr=CIF.nr,de=CIF.deLa,NA='Neafiliați',W=800,H=640;
const CU={PSD:['#C8102E','#ef5366'],AUR:['#9a7a12','#d4af37'],PNL:['#0057B7','#5c9fea'],USR:['#007fae','#00b4f0'],UDMR:['#008000','#46b45f'],'SOS RO':['#1E3A8A','#8e9ff0'],UPR:['#7446dd','#a583f7']},cul=p=>`light-dark(${(CU[p]??['#6B7280','#a4abb3']).join(',')})`;
const pr=(a,b)=>Math.round(100*a/b)+'%',luna=d=>CIF.zi(d).replace(/^\d+ /,''),fara=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
// Grupurile cu care votează practic la fel de des: la cel mult 5 puncte de primul
const egale=o=>{const[,a,b]=o.pa[0];return o.pa.filter(([,x,y])=>a/b-x/y<=.05).map(x=>x[0])},ca=o=>{const L=egale(o);return L.length>3?'cu mai multe grupuri':'ca '+(L.length>1?L.slice(0,-1).join(', ')+' și '+L.at(-1):L[0])};
// Linkurile spre pagina veche, „Cine votează cu cine”, ajung aici
if(location.hash=='#apropiati')history.replaceState(history.state,'','#hartavot');
CIF.pagina('hartavot',['harta-oameni.json?f=2'],D=>{ // f crește când se schimbă forma datelor: browserul poate ține varianta veche
  for(const d of Object.values(D)){d.pp??={};d.vt??={};for(const o of d.oameni)o.al??=[]}
  let c='Cameră',om=null,pa=null,O,I,K,Z=1,lat=0,svg,inel,tt;
  const buton=(cls,f,...x)=>{const l=h('li'),b=h('button',cls);b.type='button';b.append(...x);b.onclick=f;l.append(b);return l};
  function harta(){const w=$('hv-h').clientWidth;if(!w)return;lat=w;Z=Math.max(1,Math.min(1.9,W/w));const X=O.map(o=>o.x[0]),Y=O.map(o=>o.x[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);
    K=Math.min((W-90)/(x1-x0),(H-90)/(y1-y0));for(const o of O){o.a=W/2+(o.x[0]-(x0+x1)/2)*K;o.b=H/2-(o.x[1]-(y0+y1)/2)*K}
    svg=s('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':'Harta parlamentarilor. Caută un nume ca să afli același lucru în cuvinte.'});
    for(const o of [...O].sort((a,b)=>(a.p==NA)-(b.p==NA)))svg.append(o.el=s('circle',{cx:o.a.toFixed(1),cy:o.b.toFixed(1),r:6*Math.min(Z,1.5),class:'hv-o'+(o.p==NA?' f':''),style:`--p:${cul(o.p)}`}));
    // eticheta stă deasupra omului din mijlocul grupului
    const E=[...new Set(O.map(o=>o.p))].filter(p=>p!=NA).map(p=>{const L=O.filter(o=>o.p==p),t=o=>L.reduce((n,q)=>n+Math.hypot(q.a-o.a,q.b-o.b),0),m=L.reduce((a,b)=>t(b)<t(a)?b:a);return{p,x:m.a,y:m.b-26*Z}}).sort((a,b)=>a.y-b.y);
    E.forEach((e,i)=>{for(const f of E.slice(0,i))if(Math.abs(f.x-e.x)<76*Z&&Math.abs(e.y-f.y)<20*Z)e.y=f.y+20*Z;svg.append(s('text',{x:e.x,y:e.y,class:'hv-et','data-p':e.p,style:`font-size:${14*Z}px`},e.p))});
    svg.append(inel=s('circle',{class:'hv-in',visibility:'hidden'}));tt=h('div','hv-tt');tt.hidden=true;
    const lang=e=>{const r=svg.getBoundingClientRect(),k=W/r.width,x=(e.clientX-r.left)*k,y=(e.clientY-r.top)*k;let b=null,m=Math.max(14,Z>1?24*Z:0);for(const o of O){if(pa&&o.p!=pa)continue;const d=Math.hypot(o.a-x,o.b-y);if(d<m){m=d;b=o}}return b};
    svg.onpointermove=e=>{if(e.pointerType!='mouse')return;const o=lang(e);tt.hidden=!o;if(!o)return;tt.textContent=`${o.n}, ${o.p==NA?'neafiliat':o.p}`;const w=$('hv-h').clientWidth,f=w/W,j=tt.offsetWidth/2+4;tt.style.top=o.b*f+'px';tt.style.left=Math.max(j,Math.min(w-j,o.a*f))+'px'};
    svg.onpointerleave=()=>tt.hidden=true;svg.onclick=e=>alege(lang(e));$('hv-h').replaceChildren(svg,tt);stare()}
  function stare(){for(const b of $('hv-p').children)b.setAttribute('aria-pressed',b.dataset.p==pa);if(!svg)return;const V=om&&new Set([om.i,...om.v.map(v=>v[0])]);svg.classList.toggle('st',!!(om||pa));
    for(const o of O){o.el.classList.toggle('on',om?V.has(o.i):o.p==pa);o.el.setAttribute('r',(o==om?10:6)*Math.min(Z,1.5))}for(const t of svg.querySelectorAll('.hv-et'))t.classList.toggle('on',t.dataset.p==(om?om.p:pa));
    if(om){inel.setAttribute('cx',om.a);inel.setAttribute('cy',om.b);inel.setAttribute('r',om.e*K)}inel.setAttribute('visibility',om?'visible':'hidden')}
  // Un rând pentru un vot: titlul simplu, dacă îl avem, altfel cel oficial; dedesubt data și cine cum a votat
  const zice=(y,r)=>r?y?'pentru respingere':'nu a susținut respingerea':y?'pentru':'nu a votat pentru';
  const voturi=(L,cum)=>{const u=h('ul','hv-vo');for(const[id,y]of L){const f=D[c].vt[id];if(!f)continue;const[d,n,t,a,r]=f,S=window.VOT,v=S?.D?.voturi?.find(x=>x.id==id),l=h('li'),b=h(v?'button':'a','',S?.ex?.({id,numar:n})?.[0]||t);
    if(v){b.type='button';b.onclick=()=>S.deschide(v)}else{b.href=a;b.target='_blank';b.rel='noopener noreferrer'}l.append(b,h('small','',`${CIF.zi(d)} · ${cum(y,r)}`));u.append(l)}return u};
  // Partidele, două câte două: poziția unui grup e votul majorității lui
  let per=['PSD','PNL'];
  function perechi(){const d=D[c],P=[...new Set(Object.keys(d.pp).flatMap(k=>k.split('|')))].sort((a,b)=>O.filter(o=>o.p==b).length-O.filter(o=>o.p==a).length),ia=(a,b)=>d.pp[a+'|'+b]??d.pp[b+'|'+a],t=$('ap-p');if(!per.every(p=>P.includes(p)))per=['PSD','PNL'];
    $('hv-pm').textContent=`Din 100 de voturi disputate, la câte majoritățile celor două grupuri au votat la fel, din ${luna(d.de)} până pe ${CIF.zi(d.ultim)}. Apasă pe un pătrat.`;
    t.style.setProperty('--n',P.length);t.replaceChildren(h('span'),...P.map(p=>h('span','ap-cp',p)));
    P.forEach((a,i)=>{t.append(h('span','ap-cr',a));P.forEach((b,j)=>{if(i==j){t.append(h('span','ap-ce'));return}const x=ia(a,b),e=h('button','',x?Math.round(100*x[0]/x[1]):'–');e.type='button';e.style.setProperty('--x',x?pr(x[0],x[1]):'0%');e.setAttribute('aria-label',x?`${a} și ${b}: ${pr(x[0],x[1])}`:`${a} și ${b}: prea puține voturi`);e.setAttribute('aria-pressed',per.includes(a)&&per.includes(b));e.onclick=()=>{per=[a,b];perechi();t.children[(i+1)*(P.length+1)+j+1].focus({preventScroll:true})};t.append(e)})});
    const[a,b]=per,x=ia(a,b),F=$('ap-pd');if(!x){F.replaceChildren(h('p','hv-m','Prea puține voturi ca să le putem compara.'));return}const q=h('p');q.append(`${a} și ${b} au votat la fel la `,h('strong','',`${x[0]} din ${de(x[1],'voturi')}`),'.');F.replaceChildren(q);
    if(x[2].length){const inv=!d.pp[a+'|'+b];F.append(h('h3','','Unde s-au despărțit ultima dată'),voturi(x[2],(y,r)=>`${(inv?!y:y)?a:b} a votat pentru${r?' respingere':''}, ${(inv?!y:y)?b:a} nu`))}}
  function fisa(){const F=$('hv-f'),d=D[c],m=x=>h('p','hv-m',x);
    if(!om){F.replaceChildren(h('h2','','Alege un om'),m('Apasă pe un punct sau caută un nume. Vezi cât de des votează altfel decât grupul lui și cine votează cel mai des ca el.'),h('h3','','Cercurile goale'),m('Sunt neafiliații: parlamentari care nu fac parte din niciun grup.'));return}
    const a=h('a','','Pagina oficială'),t=m(`${om.p==NA?'neafiliat':om.p} · ${om.j} · `);a.href=om.u;a.target='_blank';a.rel='noopener noreferrer';t.append(a);F.replaceChildren(h('h2','',om.n),t);
    if(om.p==NA){if(om.pa.length)F.append(h('p','hv-x',ca(om)),m(`Așa votează cel mai des. ${om.pa[0][0]=='Minorități'?'Cu minoritățile':'Cu '+om.pa[0][0]}, la ${om.pa[0][1]} din ${de(om.pa[0][2],'voturi disputate')}.${egale(om).length>1?' Cu celelalte, aproape la fel.':''}`))}
    else if(om.ab){const[x,y]=om.ab;F.append(h('p','hv-x',x?(100*x/y).toLocaleString('ro-RO',{maximumFractionDigits:1})+'%':'Niciodată'),m(x?`din voturi a votat altfel decât majoritatea grupului său: ${nr(x)} din ${nr(y)}, din februarie 2025.`:`nu a votat altfel decât majoritatea grupului său, în ${de(y,'voturi')} din februarie 2025.`))}
    if(om.pa.length){const u=h('ul','hv-r');for(const[q,x,y]of om.pa){const l=h('li'),b=h('div'),i=h('i');i.style.cssText=`width:${100*x/y}%;--p:${cul(q)}`;b.append(i);l.append(h('b','',q),b,h('span','',pr(x,y)));u.append(l)}F.append(h('h3','','Cât de des votează ca majoritatea din'),u)}
    else F.append(h('h3','','Prea puține voturi'),m(`Din ${luna(d.de)}, a votat prea rar la legile disputate ca să îl putem compara.`));
    if(om.v.length){const u=h('ul','hv-v');for(const[i,x,y]of om.v){const o=I[i];if(o)u.append(buton('',()=>alege(o),h('b','',o.n),h('span','',`${o.p==NA?'neafiliat':o.p} · ${x} din ${y}`)))}F.append(h('h3','','Votează cel mai des la fel cu'),u)}
    if(om.al.length&&om.p!=NA)F.append(h('h3','',om.al.length<om.ab?.[0]?'Ultimele dăți când a votat altfel decât grupul':'Când a votat altfel decât grupul'),voturi(om.al,zice));
    if(om.m.length>1)F.append(h('h3','','Grupurile prin care a trecut'),m(om.m.map(([g,z],i)=>i?`${g} (din ${luna(z)})`:g).join(' → ')))}
  const alege=o=>{om=o;if(o)pa=null;stare();fisa()};
  function camera(k,i){c=k;const d=D[c];O=d.oameni;I=Object.fromEntries(O.map(x=>[x.i,x]));om=pa=null;for(const b of $('hv-c').children)b.setAttribute('aria-pressed',b.dataset.c==c);window.aluneca?.($('hv-c'));
    const n={};for(const x of O)n[x.p]=(n[x.p]??0)+1;$('hv-p').replaceChildren(...Object.entries(n).sort((a,b)=>(a[0]==NA)-(b[0]==NA)||b[1]-a[1]).map(([p,k])=>{const b=h('button'),e=h('i',p==NA?'f':'');b.type='button';b.dataset.p=p;b.style.setProperty('--p',cul(p));b.append(e,`${p} ${k}`);b.onclick=()=>{pa=pa==p?null:p;om=null;stare();fisa()};return b}));
    const sen=c=='Senat',N=n[NA]??0;RASP('hartavot',N,N==1?'neafiliat':N%100>19||N&&N%100==0?'de neafiliați':'neafiliați',`Atâția ${sen?'senatori':'deputați'} nu fac parte din niciun grup. Harta arată lângă cine votează de fapt.`);
    const L=O.filter(x=>x.p==NA&&x.pa.length).sort((a,b)=>a.pa[0][0].localeCompare(b.pa[0][0])||b.pa[0][1]/b.pa[0][2]-a.pa[0][1]/a.pa[0][2]);$('hv-nh').textContent=`Cum votează ${sen?'senatorii':'deputații'} neafiliați`;
    $('hv-nm').textContent=`Numărat la ${de(d.disputate,'voturi disputate')}, din ${luna(d.de)} până pe ${CIF.zi(d.ultim)}. „Disputate” sunt voturile la care cel puțin unul din zece a votat altfel decât ceilalți.`;
    $('hv-n').replaceChildren(...L.map(o=>{const z=h('div'),e=h('i'),[p,x,y]=o.pa[0],f=[...new Set(o.m.map(q=>q[0]))].filter(q=>q!=NA);e.style.cssText=`width:${100*x/y}%;--p:${cul(p)}`;z.append(e);
      return buton('',()=>{alege(o);$('hv-g').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},h('b','',o.n),h('span','d',f.length?`${f.join(', ')} înainte · acum ${ca(o)}`:`votează ${ca(o)}`),z,h('span','',pr(x,y)))}));
    $('hv-d').textContent=`Harta de aici folosește ${de(d.voturi,'voturi finale')} din ${sen?'Senat':'Camera Deputaților'}, din februarie 2025 până pe ${CIF.zi(d.ultim)}. „Altfel” înseamnă că unul a votat pentru, iar celălalt împotrivă sau s-a abținut. Absențele nu se numără.`;
    harta();fisa();perechi();if(i)alege(I[i])}
  $('hv-c').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.c!=c)camera(b.dataset.c)};
  const T=Object.entries(D).flatMap(([k,d])=>d.oameni.map(o=>({k,o,t:fara(`${o.n} ${o.j} ${o.p}`)}))),q=$('hv-q'),gol=()=>$('hv-l').replaceChildren();
  q.oninput=()=>{const w=fara(q.value.trim()).split(/\s+/).filter(Boolean),R=w.join('').length<2?[]:T.filter(x=>w.every(z=>x.t.includes(z)));$('hv-l').replaceChildren(...R.slice(0,7).map(({k,o})=>buton('',()=>{q.value='';gol();camera(k,o.i)},h('b','',o.n),h('span','',`${o.p==NA?'neafiliat':o.p}, ${o.j}`))));if(!R.length&&w.join('').length>1){const l=h('li','hv-0','Nu am găsit pe nimeni.');$('hv-l').append(l)}};
  q.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();$('hv-l').querySelector('button')?.click()}if(e.key=='Escape')gol()};
  addEventListener('voturi:gata',()=>{perechi();if(om)fisa()});camera('Cameră');new ResizeObserver(()=>{const w=$('hv-h').clientWidth;if(w&&w!=lat)harta()}).observe($('hv-h'))});
}
