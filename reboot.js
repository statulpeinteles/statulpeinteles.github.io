// Macheta „reboot”: reașază prima pagină (aceleași piese, cu aceleași id-uri, în altă ordine) și le face să apară lin. Doar pentru macheta-reboot.html.
addEventListener('DOMContentLoaded',()=>{
  const $=s=>document.querySelector(s),stz=$('#stz'),az=$('.az1'),stg=$('#stg'),cep=$('#cep'),dto=$('#dto'),lch=$('#lch'),rcf=$('.rcf');
  if(stz&&az&&stg&&cep&&dto&&lch&&rcf){
    const mk=(c,h)=>{const s=document.createElement('section');s.className=c;s.innerHTML=h;return s};
    // 1. prima pagină de ziar: știrile în stânga, starea Guvernului în dreapta
    const fata=mk('rb-fata','<div class="rb-w"><div class="rb-2"><div class="rb-st"></div><div class="rb-gv"></div></div></div>');
    stz.after(fata);fata.querySelector('.rb-st').append(az.querySelector('.ax-in>div'));fata.querySelector('.rb-gv').append(stg);
    // 2. banii la un loc: contorul, datoria și cifrele mari
    const bani=mk('rb-bani','<div class="rb-w"><div class="sh"><h2>Banii statului</h2></div><div class="rb-b"><div class="rb-bl"></div><div class="rb-br"></div></div></div>');
    fata.after(bani);bani.querySelector('.rb-bl').append(lch);bani.querySelector('.rb-br').append(dto,rcf);
    // 3. Parlamentul, pe toată lățimea
    const parl=mk('rb-parl','<div class="rb-w"></div>');bani.after(parl);parl.firstChild.append(cep);
    // linia tensiunii e lată: stă sub cele două coloane, ca niciuna să nu rămână cu gol dedesubt
    const linie=document.createElement('div');linie.className='rb-linie';linie.append($('#stg-j'),stg.querySelector('details.stg-h'));fata.querySelector('.rb-w').append(linie);
    // banda de titluri: aceleași titluri ca în lista de știri, curgând
    const banda=mk('rb-banda','<div class="rb-curge" aria-hidden="true"></div>'),ul=fata.querySelector('.rb-st ul'),curge=banda.firstChild;stz.after(banda);
    const umple=()=>{const T=[...ul.querySelectorAll('li button')].map(b=>b.textContent.trim()).filter(Boolean);if(T.length<3||curge.dataset.n==T.join('|'))return;curge.dataset.n=T.join('|');
      curge.replaceChildren(...[0,1].map(()=>{const g=document.createElement('div');for(const x of T){const s=document.createElement('span');s.textContent=x;g.append(s)}return g}));curge.style.setProperty('--rb-d',Math.max(40,T.join('').length*.16)+'s')};
    umple();new MutationObserver(umple).observe(ul,{childList:true,subtree:true});
    // lumina care urmărește mouse-ul pe carduri
    addEventListener('pointermove',e=>{const c=e.target.closest?.('.stg-k,.gv,.lch,.rcf,.cep-w,.jdh-c,.fs-c,.stz-l a,.dto-c');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')},{passive:true});
    // cardul județului: o bară cu împărțirea pe partide, făcută din aceleași buline
    const jc=$('#jdh-c'),bara=()=>{if(!jc||jc.querySelector('.rb-bar'))return;const L=[...jc.querySelectorAll('.jdh-p li')];if(!L.length)return;const b=document.createElement('div');b.className='rb-bar';b.setAttribute('aria-hidden','true');
      for(const li of L){const i=li.querySelector('.jdh-o i');if(!i)continue;const s=document.createElement('i');s.style.flexGrow=li.querySelectorAll('.jdh-o i').length;s.style.background=i.style.background;b.append(s)}jc.querySelector('.jdh-p').before(b)};
    if(jc){bara();new MutationObserver(bara).observe(jc,{childList:true})}
    // linia tensiunii: umplere în degrade, liniile zilelor și desenare când ajunge pe ecran
    const sf=document.querySelector('#stg-j .stg-f');
    if(sf){document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="rb-tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8924a" stop-opacity=".34"/><stop offset="1" stop-color="#e8924a" stop-opacity="0"/></linearGradient></defs></svg>');
      const zile=document.createElement('div');zile.className='rb-zile';zile.setAttribute('aria-hidden','true');sf.prepend(zile);
      fetch('tensiune.json').then(r=>r.json()).then(d=>{const acum=Date.now(),T=d.linie.map(p=>Date.parse(p[0])).filter(x=>x>acum-30*864e5&&x<acum);if(T.length<3)return;const a0=T[0],l=acum-a0,z=new Date(a0);z.setHours(24,0,0,0);const Z=[];for(;+z<acum;z.setDate(z.getDate()+1))Z.push(new Date(z));const pas=Math.ceil(Z.length/12);
        Z.forEach((x,i)=>{const e=document.createElement('i');e.style.left=(x-a0)/l*100+'%';if(i%pas==0)e.textContent=x.getDate()+(x.getDate()==1?' '+x.toLocaleDateString('ro-RO',{month:'short'}).replace('.',''):'');zile.append(e)})}).catch(()=>{});
      if('IntersectionObserver' in window)new IntersectionObserver((L,o)=>{if(L.some(x=>x.isIntersecting)){sf.classList.add('rb-vazut');o.disconnect()}},{threshold:.4}).observe(sf);else sf.classList.add('rb-vazut')}
    // cifrele mari numără singure, o dată, când ajung pe ecran; la final rămâne exact textul scris de site
    const lin=matchMedia('(prefers-reduced-motion:reduce)').matches;
    const numara=(e,k=0)=>{const s=e.textContent,m=s.match(/\d{1,3}(?:\.\d{3})+|\d+/);if(!m){if(k<12)setTimeout(()=>numara(e,k+1),400);return}
      const n=+m[0].replace(/\./g,''),pct=m[0].includes('.'),t0=performance.now(),D=Math.min(1400,500+Math.log10(n+1)*220);if(n<2)return;let ult=s;e.style.fontVariantNumeric='tabular-nums';
      const f=t=>{if(e.textContent!=ult)return;const p=Math.min(1,(t-t0)/D),v=Math.round(n*(1-Math.pow(1-p,3)));ult=p<1?s.replace(m[0],pct?v.toLocaleString('ro-RO').replace(/\s/g,'.'):String(v)):s;e.textContent=ult;if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
    if(!lin&&'IntersectionObserver' in window){const on=new IntersectionObserver(L=>{for(const x of L)if(x.isIntersecting){on.unobserve(x.target);numara(x.target)}},{threshold:.6});
      for(const e of document.querySelectorAll('#stg-v,#gv-n,.rcf a:not([href="#alegeri"]) b,#dto-n,#stz-l b'))on.observe(e)}
    // știri noi: verificăm singuri sursa la câteva minute și anunțăm, fără să schimbăm pagina sub cititor
    const sursa=()=>location.hostname=='statulpeinteles.github.io'?'https://raw.githubusercontent.com/statulpeinteles/statulpeinteles.github.io/date/stiri.json?'+Math.floor(Date.now()/3e5):'stiri.json?'+Date.now();
    const ids=d=>new Set((d.grupuri||[]).map(g=>g.id)),E=[];let baza=null,noi=0;
    const semn=h=>{if(!h)return;const b=document.createElement('button');b.type='button';b.className='rb-viu';b.hidden=true;b.onclick=()=>{if(noi)location.reload()};h.append(b);E.push(b)};
    semn(fata.querySelector('.rb-st .sh'));semn(document.querySelector('#stiri .band .in>.lgs')||document.querySelector('#stt')?.parentNode);
    const scrie=()=>{const o=new Date().toLocaleTimeString('ro-RO',{hour:'2-digit',minute:'2-digit'});for(const b of E){b.hidden=false;b.classList.toggle('nou',noi>0);b.textContent=noi?(noi==1?'A apărut o știre nouă':noi<20?`Au apărut ${noi} știri noi`:`Au apărut ${noi} de știri noi`):`verificat la ${o}`;b.title=noi?'Reîncarcă pagina cu știrile noi':'Site-ul caută singur știri noi, la câteva minute'}};
    const vede=d=>{if(!d||!Array.isArray(d.grupuri))return;if(!baza){baza=ids(d)}else{let n=0;for(const i of ids(d))if(!baza.has(i))n++;noi=n}scrie()};
    const cauta=()=>{if(document.hidden)return;fetch(sursa(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(vede).catch(()=>{})};
    if(window.STIRI)cauta();else addEventListener('stiri:gata',()=>{if(!baza)cauta()},{once:true});setTimeout(()=>{if(!baza)cauta()},8e3);setInterval(cauta,3e5);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&baza)cauta()});
    az.hidden=true;document.body.classList.add('rb-nou');
  }
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window))return;
  const S='.stz-l,.sh,.stg-t,.stg-3,.rb-linie,.rb-st ul,.lch,.rcf,.cep-2,.jdh-2>*,.dto-c,.fz-f,.fs-n,.fs-c';
  const io=new IntersectionObserver(L=>{for(const x of L)if(x.isIntersecting){const e=x.target;io.unobserve(e);e.classList.add('rb-in');
    setTimeout(()=>e.classList.remove('rb-a','rb-in'),1500)}},{rootMargin:'0px 0px -6% 0px',threshold:.05});
  requestAnimationFrame(()=>{for(const e of document.querySelectorAll(S)){if(e.closest('[hidden]'))continue;const r=e.getBoundingClientRect();if(r.top<innerHeight*.92&&r.bottom>0)continue;e.classList.add('rb-a');io.observe(e)}});
});
