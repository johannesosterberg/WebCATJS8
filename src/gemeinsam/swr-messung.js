/* --- SWR-Messreihe ---
   Kurze Einzeltöne (0,5 bis 5 W, unter 1,6 s) über einen Bereich, je Punkt der Median aus drei SWR-Werten.
   Nur innerhalb der deutschen Bandgrenzen. Ob die Frequenz frei ist, prüft die App nicht. */
const SWB={'160 m':[1.81,2],'80 m':[3.5,3.8],'60 m':[5.3515,5.3665],'40 m':[7,7.2],'30 m':[10.1,10.15],'20 m':[14,14.35],'17 m':[18.068,18.168],'15 m':[21,21.45],'12 m':[24.89,24.99],'10 m':[28,29.7],'6 m':[50,52],'4 m':[70.15,70.2],'2 m':[144,146],'70 cm':[430,440]};
const SW_TONE=1500,sw={on:false,stop:'',pts:[],band:'',was:null};
const swSay=t=>$('swInfo').textContent=RN(t),mhz=(f,n=3)=>(f/1e6).toFixed(n).replace('.',',');
/* Stopp wirkt sofort: Ton aus, TX0, wartende Messbefehle verwerfen. Zur Sicherheit TX0 noch einmal, falls das Gerät weiter sendet. */
const swStop=t=>{if(!sw.on||sw.stop)return;sw.stop=t;for(const k of[...sets.keys()])if(k[0]==='W')sets.delete(k);if(keyed==='swr')release();else send('TX0;');
  const L=link;setTimeout(()=>{if(L&&link===L&&!keyed&&st.TX!=='0')send('TX0;')},150);swSay(sw.stop+' Einstellungen werden zurückgestellt …');draw()};
async function swSet(L,k,cmd,v){if(link!==L||sw.stop)return false;if(st[k]===v&&!(hold[k]>clk()))return true;delete hold[k];put('W'+k,cmd,k+';');for(let i=0;i<100&&link===L&&!sw.stop;i++){await sleep(15);if(!sets.has('W'+k)&&st[k]===v)return true}return false}
/* Zurückstellen: nur geänderte Werte, alle auf einmal einreihen. */
async function swBack(L,old){for(let i=0;i<120&&st.TX!=='0'&&link===L;i++)await sleep(15);if(link!==L)return false;
  const J=[['MD0','MD0'+old.MD0+';'],['FA','FA'+old.FA+';'],['PC',pcCmd(old.PC)],['FT','FT'+old.FT+';'],['ST','ST'+old.ST+';']];for(const[k,c]of J){delete hold[k];if(st[k]!==old[k]||k==='FA'||k==='MD0')put('R'+k,c,k+';')}
  const ok=()=>J.every(([k])=>!sets.has('R'+k)&&st[k]===old[k]);for(let i=0;i<200&&link===L&&!ok();i++)await sleep(15);await sleep(60);return link===L&&ok()}
const pcCmd=v=>`PC${st.PCh||1}${pad(v,3)};`;
async function swPoint(L,f){const lo=SWB[sw.band][0]*1e6,dial=Math.max(lo,Math.round(f-SW_TONE)),p={f:dial+SW_TONE};
  for(let i=0;i<120&&st.TX!=='0'&&link===L&&!sw.stop;i++)await sleep(15);
  if(!await swSet(L,'FA','FA'+pad(dial,9)+';',pad(dial,9))){if(link===L&&!sw.stop)swStop('Das Funkgerät hat die Frequenz '+mhz(dial)+' MHz nicht übernommen.');return null}
  await sleep(80);
  if(sw.stop||link!==L||keyed||!$('arm').checked)return null;
  const n=Math.round(48000*1.5),buf=outCtx.createBuffer(1,n,48000),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.sin(2*Math.PI*SW_TONE*i/48000)*Math.min(1,i/960,(n-i)/960);
  const src=outCtx.createBufferSource(),g=outCtx.createGain();src.buffer=buf;g.gain.value=$('ftLvl').value/100;src.connect(g).connect(outCtx.destination);
  for(const k of['RM4','RM5','RM6','RI'])delete st[k];keyed='swr';txSrc=src;send('TX1;');pttTimer=setTimeout(()=>{if(keyed==='swr')release()},2200);
  src.onended=()=>{if(txSrc===src){txSrc=null;release()}};src.start(outCtx.currentTime+.08);
  for(let i=0;i<29&&keyed==='swr';i++)await sleep(15);const v=[];let weak=0;
  while(keyed==='swr'&&v.length<3&&st.RI!=='1'){delete st.RM5;delete st.RM6;while(keyed==='swr'&&st.RI!=='1'&&(st.RM5===undefined||st.RM6===undefined))await sleep(15);if(st.RM6===undefined||st.RM5===undefined)break;if(st.RM5>3)v.push(st.RM6);else if(++weak>3)break}
  let hi=st.RI==='1';if(keyed==='swr')release();if(sw.stop||link!==L)return null;
  if(hi)return{...p,hi:true,raw:255};if(!v.length)return sw.stop?null:{...p,weak:true};
  const raw=v.sort((a,b)=>a-b)[v.length>>1];if(L.other&&raw>=140)return{...p,hi:true,raw:255}; // andere Geräte: ab etwa SWR 3 zu hoch
  return{...p,raw}}
/* Eingestellte Messleistung, nie mehr als bisher am Gerät. Mit SPA-1 sind 5 W das Minimum; lehnt das Gerät 0,5 W ab, gilt 1 W. */
async function swPower(L,old){for(const w of st.PCh==='2'?[5]:[...new Set([+$('swP').value,Math.max(1,+$('swP').value)])]){const v=Math.min(w,old);if(await swSet(L,'PC',pcCmd(v),v)){sw.w=v;return true}if(sw.stop)return false}return false}
async function swRun(){const L=link,num=id=>parseFloat($(id).value.replace(',','.'))*1e6,a=num('swA'),b=num('swB');
  if(!L)return swSay('Verbinde zuerst das Funkgerät.');if(ft.on||keyed)return swSay('Beende zuerst die laufende Sendung.');if(!$('arm').checked)return swSay('Setze zuerst das Häkchen bei „Senden freigeben“.');
  if(!$('ftOut').value)return swSay('Wähle im Reiter „'+APP+'“ unter „Senden an“ den USB-Ausgang des FTX-1.');if($('ftSet').disabled||!st.FA||!st.MD0||st.PC===undefined||st.FT===undefined||st.ST===undefined)return swSay('Das Funkgerät ist noch beschäftigt, versuch es gleich noch einmal.');
  const band=Object.keys(SWB).find(k=>a>=SWB[k][0]*1e6-1&&b<=SWB[k][1]*1e6+1);if(!(a<b)||!band)return swSay('Der Bereich muss von niedrig nach hoch gehen und ganz in einem Amateurfunkband liegen.');
  Object.assign(sw,{on:true,stop:'',pts:[],band});const old={FA:st.FA,MD0:st.MD0,PC:st.PC,FT:st.FT,ST:st.ST},N=+$('swN').value;swDraw();draw();swSay('Messung wird vorbereitet …');
  try{await openOut()
    if(!await swSet(L,'FT','FT0;','0')||!await swSet(L,'ST','ST0;','0')||!await swSet(L,'MD0','MD0C;','C'))swStop('Das Funkgerät hat die Einstellungen für die Messung nicht übernommen.');
    if(!sw.stop&&!await swPower(L,old.PC))swStop('Das Funkgerät hat die Messleistung nicht übernommen.');
    let his=0;for(let i=0;i<N&&!sw.stop&&link===L;i++){const f=a+(b-a)*i/(N-1);
      swSay(`Punkt ${i+1} von ${N}: ${mhz(f)} MHz mit ${rigInfo(rigName)?.fix?'voller Leistung':String(sw.w).replace('.',',')+' W'}`);const p=await swPoint(L,f);if(!p)break;
      if(p.weak){swStop(voll()?RN('Es kommt zu wenig Leistung für eine Messung an. Stelle am Computer die Lautstärke des FTX-1 auf Maximum und prüfe „Senden an“.'):'Es kommt zu wenig Leistung für eine Messung an. Wähle eine Stufe mehr Leistung. Hilft das nicht, sende auf dem Band einmal normal '+APP+', damit sich der Ton einpegelt, und prüfe dort „Senden an“.');break}
      sw.pts.push(p);swDraw();his=p.hi?his+1:0;if(his>=3)swStop('Dreimal hintereinander zu hohes SWR, Messung gestoppt. Prüfe die Antenne oder miss einen kleineren Bereich.');
      for(let i=0;i<16&&!sw.stop;i++)await sleep(15)}
  }catch(e){swStop('Messung abgebrochen: '+e.message)}
  if(keyed==='swr')release();let back=link===L;
  if(back)back=await swBack(L,old);
  sw.on=false;const ok=sw.pts.filter(p=>p.raw!==undefined&&!p.hi),best=ok.reduce((m,p)=>!m||p.raw<m.raw?p:m,null);
  swSay([sw.stop||(link!==L?'Verbindung getrennt, Messung beendet.':''),best?`Bestes SWR ${swrText(best.raw)} bei ${mhz(best.f)} MHz.`:'',back?'':'Achtung: Frequenz, Betriebsart und Leistung bitte am Gerät prüfen, sie wurden nicht vollständig zurückgestellt.'].filter(Boolean).join(' '));swDraw();
  // Auf einem anderen Band gemessen: die Freigabe galt der Messung, nicht dem Band, auf das zurückgestellt wurde.
  if(bandOf(+old.FA)!==bandOf(a)&&$('arm').checked){disarm();$('armF').checked=$('armS').checked=false}draw()}
const swVal=p=>p.hi?5:Math.min(5,lerp([[12,1],[39,1.35],[65,1.5],[89,2],[242,5]],p.raw)),swTxt=p=>p.hi?'zu hoch':swrText(p.raw);
function swDraw(){const box=$('swPlot'),P=sw.pts,M=P.filter(p=>p.raw!==undefined);$('swRes').hidden=!M.length;if(!M.length)return box.replaceChildren();
  const w=Math.max(280,box.clientWidth||600),h=230,l=34,r=14,t=22,bt=30,a=parseFloat($('swA').value.replace(',','.'))*1e6,b=parseFloat($('swB').value.replace(',','.'))*1e6,lo=sw.lo=sw.on||!sw.lo?a:sw.lo,hi=sw.hi=sw.on||!sw.hi?b:sw.hi;
  const top=Math.max(3,Math.ceil(Math.max(...M.map(swVal)))),X=f=>l+(f-lo)/(hi-lo)*(w-l-r),Y=v=>t+(top-v)/(top-1)*(h-t-bt),ns='http://www.w3.org/2000/svg';
  const el=(n,at,tx)=>{const e=document.createElementNS(ns,n);for(const k in at)e.setAttribute(k,at[k]);if(tx!==undefined)e.textContent=tx;return e},s=el('svg',{width:w,height:h,role:'img','aria-label':'SWR über der Frequenz, Werte in der Tabelle darunter'});
  for(let v=1;v<=top;v++)s.append(el('line',{x1:l,x2:w-r,y1:Y(v),y2:Y(v),class:v===2?'lim':'gr'}),el('text',{x:l-8,y:Y(v)+4,'text-anchor':'end'},v===5?'≥5':v));
  const n=w<420?2:4,dg=hi-lo<2e5?3:2;for(let i=0;i<=n;i++){const f=lo+(hi-lo)*i/n;s.append(el('text',{x:X(f),y:h-10,'text-anchor':i===0?'start':i===n?'end':'middle'},mhz(f,dg)+(i===n?' MHz':'')))}
  s.append(el('path',{d:M.map((p,i)=>(i?'L':'M')+X(p.f).toFixed(1)+' '+Y(swVal(p)).toFixed(1)).join(''),class:'ln'}));
  if(M.length<=21)for(const p of M)s.append(el('circle',{cx:X(p.f),cy:Y(swVal(p)),r:4,class:'pt'}));
  const best=M.reduce((m,p)=>p.raw<m.raw?p:m);if(!sw.on){const x=X(best.f);s.append(el('circle',{cx:x,cy:Y(swVal(best)),r:6,class:'pt'}),el('text',{x:Math.max(l+4,Math.min(w-r-4,x)),y:Y(swVal(best))-20,'text-anchor':x<l+90?'start':x>w-r-90?'end':'middle',class:'best'},`${swrText(best.raw)} bei ${mhz(best.f)}`))}
  const cr=el('line',{y1:t,y2:h-bt,class:'cr',visibility:'hidden'});s.append(cr);
  const tp=mk('div',{className:'swtip',hidden:true});s.onpointermove=e=>{const q=e.clientX-s.getBoundingClientRect().left,p=M.reduce((m,c)=>Math.abs(X(c.f)-q)<Math.abs(X(m.f)-q)?c:m),x=X(p.f);cr.setAttribute('x1',x);cr.setAttribute('x2',x);cr.setAttribute('visibility','visible');tp.replaceChildren(mk('b',{textContent:'SWR '+swTxt(p)}),mhz(p.f)+' MHz');tp.hidden=false;tp.style.left=Math.max(0,Math.min(w-tp.offsetWidth,x+(x>w/2?-tp.offsetWidth-10:10)))+'px'};
  s.onpointerleave=()=>{cr.setAttribute('visibility','hidden');tp.hidden=true};box.replaceChildren(s,tp);
  $('swTab').replaceChildren(...P.map(p=>mk('tr',{},mk('td',{textContent:mhz(p.f)}),mk('td',{textContent:swTxt(p)}))))}
$('swGo').onclick=()=>sw.on?swStop('Messung gestoppt.'):swRun();
$('swCsv').onclick=()=>{const E=L10N.lang==='en',s=((E?'Frequency_MHz;SWR_approx;Raw\r\n':'Frequenz_MHz;SWR_ungefaehr;Rohwert\r\n')+sw.pts.filter(p=>p.raw!==undefined).map(p=>[mhz(p.f,4),p.hi?'zu hoch':komma(swVal(p),2),p.hi?'':p.raw].join(';')).join('\r\n')+'\r\n').replace(E?/zu hoch|[,;]/g:/$^/,x=>({',':'.',';':','}[x]||'too high')),a=mk('a',{href:URL.createObjectURL(new Blob([s],{type:'text/csv'})),download:'swr-'+sw.band.replace(' ','')+'.csv'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)swStop('Messung gestoppt, weil die Seite in den Hintergrund ging.')});
let swW=0;addEventListener('resize',()=>{const w=$('swPlot').clientWidth;if(w&&w!==swW){swW=w;swDraw()}});
S.push(()=>{if(sw.on&&!$('arm').checked)swStop('Senden ist nicht mehr freigegeben.');$('swGo').textContent=sw.on?sw.stop?'Gestoppt':'Messung stoppen':'Messung starten';$('swGo').classList.toggle('stop',sw.on&&!sw.stop);$('swGo').disabled=!link||sw.on&&!!sw.stop;
  if(sw.on!==sw.was){sw.was=sw.on;for(const i of['swBand','swA','swB','swN','swP','ftBand','ftSet','ftCq'])if($(i))$(i).disabled=sw.on}
  if(sw.on){for(const i of['qSsb','qFt','qBack'])$(i).disabled=true;$('pwF').querySelector('input').disabled=true}
  const five=!!link&&(st.PCh==='2'||!!rigInfo(rigName)?.fix),P=$('swP');if(five!==!!sw.five){if(five)sw.pw=P.value;sw.five=five;for(const o of P.options)o.disabled=five&&+o.value<5;P.value=five?'5':sw.pw} // weniger als 5 W können diese Geräte nicht
  if(!sw.on&&bandNow&&sw.def!==bandNow&&SWB[bandNow]){sw.def=bandNow;swFill(bandNow)}$('armS').checked=$('arm').checked;$('armS').disabled=!link});
const swFill=b=>{$('swBand').value=b;[$('swA').value,$('swB').value]=SWB[b].map(x=>(x.toFixed(4).replace(/0$/,'')).replace('.',L10N.lang==='en'?'.':','))};
$('swBand').append(...Object.keys(SWB).map(b=>mk('option',{textContent:b})));swFill('10 m');$('swBand').onchange=()=>{swFill($('swBand').value);bandDisarm()};
$('armS').onchange=()=>{$('arm').checked=$('armS').checked;if(!$('arm').checked)swStop('Messung gestoppt, Senden ist nicht mehr freigegeben.');$('arm').onchange()};
/* Reiter: beim Wechsel endet eine laufende Sendung, damit nie ohne sichtbaren Stopp-Knopf gesendet wird. */
function tab(t){const w=t==='sw';if(w&&ft.on)stopFt('Senden gestoppt, weil du zur SWR-Messung gewechselt hast.');if(!w)swStop('Messung gestoppt, weil du zu '+APP+' gewechselt hast.');hideTip();
  $('viewFt').hidden=w;$('viewSw').hidden=!w;for(const[b,on]of[['tabFt',!w],['tabSw',w]]){$(b).setAttribute('aria-selected',on);$(b).tabIndex=on?0:-1}if(w){swW=$('swPlot').clientWidth;swDraw()}draw()}
$('tabFt').onclick=()=>tab('ft');$('tabSw').onclick=()=>tab('sw');for(const[a,b]of[['tabFt','tabSw'],['tabSw','tabFt']])$(a).onkeydown=e=>{if(/^Arrow(Left|Right)$/.test(e.key)){$(b).focus();$(b).click()}};
