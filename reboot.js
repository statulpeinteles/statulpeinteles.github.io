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
    az.hidden=true;document.body.classList.add('rb-nou');
  }
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window))return;
  const S='.stz-l,.sh,.stg-t,.stg-3,.rb-linie,.rb-st ul,.lch,.rcf,.cep-2,.jdh-2>*,.dto-c,.fz-f,.fs-n,.fs-c';
  const io=new IntersectionObserver(L=>{for(const x of L)if(x.isIntersecting){const e=x.target;io.unobserve(e);e.classList.add('rb-in');
    setTimeout(()=>e.classList.remove('rb-a','rb-in'),1500)}},{rootMargin:'0px 0px -6% 0px',threshold:.05});
  requestAnimationFrame(()=>{for(const e of document.querySelectorAll(S)){if(e.closest('[hidden]'))continue;const r=e.getBoundingClientRect();if(r.top<innerHeight*.92&&r.bottom>0)continue;e.classList.add('rb-a');io.observe(e)}});
});
