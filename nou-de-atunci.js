// „De când ai fost ultima dată”: ce a apărut de la vizita trecută. Data vizitei stă doar în browser.
{
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},de=(n,p,s)=>n==1?`1 ${s}`:`${n} ${n%100>19||(n&&n%100==0)?'de ':''}${p}`;
const K='vizita1',PAUZA=4*36e5,acum=Date.now(),ia=(d,k)=>{try{return+d.getItem(k)||0}catch{return 0}},pune=(d,k,v)=>{try{d.setItem(k,v)}catch{}};
// O vizită nouă începe după patru ore de pauză. Până atunci, lista rămâne aceeași, și după reîncărcare.
let din=ia(sessionStorage,K);const ultima=ia(localStorage,K);if(!din&&ultima&&ultima<acum&&acum-ultima>PAUZA){din=ultima;pune(sessionStorage,K,din)}
const tine=()=>pune(localStorage,K,Date.now());tine();document.addEventListener('visibilitychange',()=>document.hidden&&tine());addEventListener('pagehide',tine);
let V=null,oprit=0;
const cat=ms=>{const h=Math.round(ms/36e5);return h<24?`acum ${de(h,'ore','oră')}`:h<48?'ieri':`acum ${de(Math.round(h/24),'zile','zi')}`};
function arata(){const o=$('nd');if(!o||!din||oprit)return;const noi=(window.STIRI??[]).filter(a=>a.art.every(x=>Date.parse(x.d)>din)).map(a=>[a,new Set(a.art.map(x=>x.s)).size]).filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]);
  const zi=new Date(din).toLocaleDateString('sv',{timeZone:'Europe/Bucharest'}),v=(V??[]).filter(x=>x.data>zi).length;if(!noi.length&&!v){o.hidden=true;return}
  const l=el('ul','nd-l');for(const[a,n]of noi.slice(0,4)){const i=el('li'),b=el('button','',a.t);b.setAttribute('aria-haspopup','dialog');b.onclick=()=>window.STIRE(a);i.append(b,el('span','',de(n,'publicații','publicație')));l.append(i)}
  const p=el('p','nd-j'),leg=(h,t)=>{const a=el('a','',t);a.href=h;return a};if(noi.length>4)p.append(leg('#stiri',`Încă ${de(noi.length-4,'știri','știre')}`));if(v)p.append(leg('#voturi',v==1?'Un vot nou în Parlament':`${de(v,'voturi','vot')} noi în Parlament`));
  const x=el('button','nd-x','Am văzut');x.onclick=()=>{oprit=1;din=0;pune(sessionStorage,K,0);o.hidden=true};
  $('nd-t').textContent=`Ultima dată ai fost aici ${cat(acum-din)}.`+(acum-din>30*36e5?' Știrile sunt din ultimele 30 de ore.':'');$('nd-o').replaceChildren(l,p,x);o.hidden=false}
if(din){addEventListener('stiri:gata',arata);fetch('voturi.json').then(r=>r.json()).then(d=>{V=d.voturi;arata()}).catch(()=>{});arata()}
}
