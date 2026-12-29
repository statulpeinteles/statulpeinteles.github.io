// „Traseul partidelor”: cine votează cu cine, lună de lună. Pozițiile vin din traseu.json (algoritm/harta/repere.py), învățate doar din voturile finale.
// AUR și PNL sunt repere fixe; fără ele, desenul s-ar putea răsturna de la o lună la alta.
{
const $=i=>document.getElementById(i),NS='http://www.w3.org/2000/svg';
const CU={PSD:['#C8102E','#ef5366'],AUR:['#9a7a12','#d4af37'],PNL:['#0057B7','#5c9fea'],USR:['#007fae','#00b4f0'],UDMR:['#008000','#46b45f'],'SOS RO':['#1E3A8A','#8e9ff0'],UPR:['#7446dd','#a583f7'],'Minorități':['#6B7280','#a4abb3'],PIR:['#a5561b','#d9905a'],POT:['#7d7560','#c9c2b4']},cul=n=>`light-dark(${CU[n]?.join(',')??'#6B7280,#a4abb3'})`;
const EV=[['2026-05-05','cade Guvernul Bolojan'],['2026-10-20','începe Guvernul Niculescu']],MARI=['PSD','AUR','PNL','USR','UDMR'],VECHI=['PIR','POT'];
const LU=new Intl.DateTimeFormat('ro-RO',{month:'long',year:'numeric',timeZone:'UTC'}),SC=new Intl.DateTimeFormat('ro-RO',{month:'short',year:'2-digit',timeZone:'UTC'});
const el=(t,a={},x)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e},h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
CIF.pagina('traseu',['traseu.json'],D=>{
  const T=D.luni.map(l=>Date.parse(l+'-15')),N=T.length,n=D.p.length,ix=q=>D.p.findIndex(p=>p.n==q),G=$('tz-g'),LO=-3,HI=5.4;let ales='PSD',lu=N-1,X,Y;
  // de câte ori au votat la fel două partide, în lunile de la a până la b
  const laFel=(p,q,a,b)=>{const k=ix(p)*n+ix(q);let x=0,y=0;for(let l=Math.max(0,a);l<=b;l++){x+=D.ac[l][k][0];y+=D.ac[l][k][1]}return[x,y]},pr=([x,y])=>Math.round(100*x/y);
  // Răspunsul mare: perechea de partide mari care s-a schimbat cel mai mult, primul an față de ultimele trei luni
  {const a1=D.luni.findLastIndex(l=>l.slice(0,4)==D.luni[0].slice(0,4)),P=MARI.flatMap((p,i)=>MARI.slice(i+1).map(q=>{const a=laFel(p,q,0,a1),b=laFel(p,q,N-3,N-1);return{p,q,a:pr(a),b:pr(b),ok:a[1]>60&&b[1]>60}})).filter(x=>x.ok).sort((x,y)=>Math.abs(y.b-y.a)-Math.abs(x.b-x.a)),x=P[0];
   if(x)RASP('traseu',`${x.p} și ${x.q}`,x.b<x.a?'votează mai rar la fel':'votează mai des la fel',`În ${D.luni[0].slice(0,4)}, la ${x.a} din 100 de voturi. Din ${LU.format(T[N-3])}, la ${x.b}.`)}
  function desen(){const w=G.clientWidth;if(!w)return;const mic=w<640,H=mic?420:500,st=2,dr=mic?84:104,sus=16,jos=30,s=el('svg',{viewBox:`0 0 ${w} ${H}`,role:'img','aria-label':'Traseele partidelor, lună de lună. Aceleași date sunt în lista de sub desen.'});
    X=t=>st+(t-T[0])/(T[N-1]-T[0])*(w-st-dr);Y=v=>sus+(HI-Math.max(LO,Math.min(HI,v)))/(HI-LO)*(H-sus-jos);
    EV.forEach(([d,t],i)=>{const x=X(Date.parse(d));if(x>X(T[N-1]))return;s.append(el('line',{x1:x,x2:x,y1:sus,y2:H-jos,class:'tz-l'}),el('text',{x:x-6,y:sus+12+18*i,'text-anchor':'end'},mic?t.replace('Guvernul ',''):t))});
    for(const i of mic?[0,N>>1,N-1]:[0,Math.round(N/4),N>>1,Math.round(3*N/4),N-1])s.append(el('text',{x:X(T[i]),y:H-8,'text-anchor':i?i==N-1?'end':'middle':'start'},SC.format(T[i])));
    const cap=[];for(const p of D.p){const I=p.x.map((_,i)=>i).filter(i=>p.nr[i]);if(!I.length)continue;const g=el('g',{class:'tz-p',style:`--c:${cul(p.n)}`}),fix=!p.s.some(v=>v>0),pt=(i,v)=>`${X(T[i]).toFixed(1)} ${Y(v).toFixed(1)}`;g.dataset.p=p.n;
      const lin='M'+I.map(i=>pt(i,p.x[i])).join('L');if(!fix)g.append(el('path',{class:'tz-b',d:'M'+I.map(i=>pt(i,p.x[i]+p.s[i])).join('L')+'L'+[...I].reverse().map(i=>pt(i,p.x[i]-p.s[i])).join('L')+'Z'}));
      g.append(el('path',{class:'tz-a',d:lin}),el('path',{class:'tz-t'+(fix?' fix':''),d:lin}),el('circle',{r:5}));g.onclick=()=>alege(p.n);s.append(g);if(fix)cap.rep=[...(cap.rep??[]),el('text',{x:st+2,y:Y(p.x[0])+5,class:'tz-r'},`reper: ${p.n}`)];
      if(I.at(-1)>=N-3)cap.push({n:p.n,y:Y(p.x[I.at(-1)])})}
    s.append(...cap.rep??[]);cap.sort((a,b)=>a.y-b.y);cap.forEach((c,i)=>{if(i&&c.y-cap[i-1].y<18)c.y=cap[i-1].y+18});for(const c of cap){const t=el('text',{x:w-dr+10,y:c.y+5,class:'tz-n',style:`--c:${cul(c.n)}`},c.n);t.dataset.p=c.n;t.onclick=()=>alege(c.n);s.append(t)}
    s.onpointermove=e=>{if(e.pointerType!='mouse')return;const r=s.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*w;let b=0;T.forEach((t,i)=>{if(Math.abs(X(t)-x)<Math.abs(X(T[b])-x))b=i});if(b!=lu){lu=b;luna()}};G.replaceChildren(s);stare();luna()}
  function stare(){for(const e of[...G.querySelectorAll('[data-p]')]){const a=e.dataset.p==ales;e.classList.toggle('al',a);if(a&&e.tagName=='g')e.parentNode.append(e)}for(const b of $('tz-f').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.p==ales);window.aluneca?.($('tz-f'))}
  function luna(){$('tz-r').value=lu;$('tz-r').setAttribute('aria-valuetext',LU.format(T[lu]));$('tz-o').textContent=LU.format(T[lu]);
    for(const p of D.p){const c=G.querySelector(`g[data-p="${p.n}"] circle`);if(!c)continue;c.setAttribute('visibility',p.nr[lu]?'visible':'hidden');c.setAttribute('cx',X(T[lu]));c.setAttribute('cy',Y(p.x[lu]))}
    const r=D.p.filter(p=>p.n!=ales).map(p=>[p.n,...laFel(ales,p.n,lu-2,lu)]).filter(x=>x[2]>=15).sort((a,b)=>b[1]/b[2]-a[1]/a[2]);
    $('tz-h').textContent=`Cu cine votează ${ales}`;$('tz-m').textContent=r.length?`Voturi numărate, fără model: ${LU.format(T[Math.max(0,lu-2)])} – ${LU.format(T[lu])}.`:'Prea puține voturi în lunile acestea.';
    $('tz-li').replaceChildren(...r.map(([q,x,y])=>{const l=h('li'),b=h('div'),i=h('i'),v=h('span','',`${Math.round(100*x/y)}% `);i.style.cssText=`width:${100*x/y}%;background:${cul(q)}`;b.append(i);v.append(h('small','',`din ${y}`));l.append(h('b','',q),b,v);return l}))}
  const alege=q=>{ales=q;stare();luna()};
  $('tz-f').replaceChildren(...D.p.filter(p=>!VECHI.includes(p.n)).map(p=>{const b=h('button','',p.n);b.type='button';b.dataset.p=p.n;b.onclick=()=>alege(p.n);return b}));$('tz-r').max=N-1;$('tz-r').oninput=e=>{lu=+e.target.value;luna()};
  $('tz-nv').textContent=D.voturi.toLocaleString('ro-RO');$('tz-la').textContent=new Intl.DateTimeFormat('ro-RO',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(D.ultim));
  new ResizeObserver(desen).observe(G);desen()});
}
