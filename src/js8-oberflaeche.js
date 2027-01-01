/* ================= JS8 ================= */
const C=JS8Core();let M=null; // M: Textschicht, steht bereit, sobald das Wörterbuch entpackt ist
const DIAL=[['160 m',1842],['80 m',3578],['40 m',7078],['30 m',10130],['20 m',14078],['17 m',18104],['15 m',21078],['12 m',24922],['10 m',28078],['6 m',50318],['2 m',144178]];
/* Übliche FT8- und FT4-Frequenzen (kHz), belegt sind jeweils etwa 200 bis 3000 Hz darüber */
const OTHER=[['FT8',[1840,3573,7074,10136,14074,18100,21074,24915,28074,50313,144174]],['FT4',[3575,7047.5,10140,14080,18104,21140,24919,28180,50318,144170]]];
const me=store('ft8me')||{call:'',grid:''};let qsos=store('js8log')||[];
/* q: Rahmen der laufenden Sendung, i: nächster Rahmen, f: Ton dieser Sendung */
const ft={on:false,dx:'',mode:store('js8mode')||'normal',q:[],i:0,f:1500,txf:1500,sent:-1,text:'',row:null,last:'',info:''};
if(!C.MODES[ft.mode])ft.mode='normal';
const SPEED={normal:'Normal',fast:'Schnell',turbo:'Turbo',slow:'Langsam'},per=m=>C.MODES[m].P*1000,bw=m=>Math.round(8/C.MODES[m].T);
const strip=c=>(c||'').replace(/[<>]/g,''),dialHz=()=>link&&freq(0)?freq(0):$('ftBand').value*1000;
const myOk=()=>M&&M.valid(me.call)&&me.call[0]!=='@'&&/^[A-R]{2}\d\d$/.test(me.grid);
const utc=(t,s)=>new Date(t).toISOString().slice(11,s?19:16);
(async()=>{try{const b=Uint8Array.from(atob($('woerter').textContent.trim()),c=>c.charCodeAt(0)),t=new TextDecoder('latin1').decode(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());M=JS8Msg(t.split('\0'));$('woerter').remove();estimate()}
  catch(e){note('Das JS8-Wörterbuch lässt sich nicht laden, Texte bleiben unlesbar. Nimm eine aktuelle Version von Chrome.')}})();

/* --- Land aus dem Rufzeichen: ITU-Präfixe, längster Treffer gewinnt. "DA-DR" ist ein Bereich im letzten Zeichen,
   "?H6" steht für die US-Anfänge A, K, N, W, bei "?P" ohne A, denn AP ist Pakistan. --- */
const LAND=(()=>{const m=new Map(),T=`DE DA-DR Y2-Y9|AT OE|CH HB HE|LI HB0 HB3Y HE0|FR F TK TM TH TO-TQ TV HW-HY|MC 3A|IT I|SM T7|VA HV|ES EA-EH AM-AO|PT CT CR CS CU CQ|AD C3|BE ON-OT|NL PA-PI|LU LX|DK OZ OU OV 5P 5Q|FO OW OY|GL OX XP|NO LA-LN JW JX 3Y|SE SA-SM 7S 8S|FI OF-OJ|AX OH0 OF0 OG0 OI0|IS TF|GB G M 2 ZC4 VP-VQ ZN ZO|IM GD GT MD MT 2D|JE GJ GH MJ MH 2J|GG GU GP MU MP 2U|IE EI EJ|PL SN-SR HF 3Z|CZ OK OL|SK OM|HU HA HG|SI S5|HR 9A|BA E7|RS YT YU|ME 4O|MK Z3|XK Z6|AL ZA|GR SV-SZ J4|BG LZ|RO YO-YR|MD ER|UA UR-UZ U5 EM-EO|BY EU-EW|LT LY|LV YL|EE ES|RU R U|TR TA-TC YM|CY 5B C4 H2 P3|MT 9H|GI ZB ZG|GE 4L|AM EK|AZ 4J 4K|KZ UN-UQ|UZ UJ-UM|TM EZ|TJ EY|KG EX|MN JT-JV|
US K N W AA-AL|PR ?P3 ?P4|VI ?P2|GU ?H2|MP ?H0|AS ?H8|CA VA-VG VO VX VY CF-CK CY CZ XJ-XO|MX XA-XI 4A-4C 6D-6J|BM VP9|CU CL CM CO T4|DO HI|HT HH 4V|JM 6Y|BS C6|BB 8P|TT 9Y 9Z|KY ZF|TC VP5 VQ5|VG VP2V|AI VP2E|MS VP2M|AG V2|KN V4|DM J7|LC J6|VC J8|GD J3|GP FG|MQ FM|BL FJ|MF FS|PM FP|AW P4|CW PJ2|BQ PJ4 PJ5 PJ6|SX PJ7 PJ8 PJ0|BZ V3|GT TG TD|SV YS HU|HN HQ HR|NI YN HT H6 H7|CR TI TE|PA HO HP H3 H8 H9 3E 3F|
CO HJ HK 5J 5K|VE YV-YY 4M|GY 8R|SR PZ|GF FY|BR PP-PY ZV-ZZ|EC HC HD|PE OA-OC 4T|BO CP|PY ZP|UY CV-CX|AR LO-LW AY AZ L1-L9|CL CA-CE XQ XR 3G|FK VP8|
JP JA-JS 7J-7N 8J-8N|KR HL DS DT D7-D9 6K-6N|KP HM P5-P9|CN B 3H-3U XS|TW BM-BQ BU-BX|HK VR|MO XX9|PH DU-DZ 4D-4I|VN XV 3W|TH HS E2|LA XW|KH XU|MM XY XZ|MY 9M 9W|SG 9V S6|BN V8|ID YB-YH 7A-7I 8A-8I PK-PO|TL 4W|IN AT-AW VT-VW 8T-8Y|LK 4P-4S|BD S2 S3|NP 9N|BT A5|MV 8Q|PK AP-AS 6P-6S|AF YA T6|IR EP EQ 9B-9D|IQ YI HN|SY YK 6C|LB OD|IL 4X 4Z|PS E4|JO JY|SA HZ 7Z 8Z|KW 9K|BH A9|QA A7|AE A6|OM A4|YE 7O|
AU VH-VN VZ AX|NZ ZK-ZM|CK E5|NU E6|TK ZK3|FJ 3D2|PG P2|SB H4|VU YJ|NC FK|PF FO|WF FW TW|WS 5W|TO A3|TV T2|KI T3|NR C2|FM V6|MH V7|PW T8|PN VP6|
MA CN 5C-5G|DZ 7R 7T-7Y|TN 3V TS|LY 5A|EG SU SS 6A 6B|SD ST 6T 6U|SS Z8|EH S0|MR 5T|ML TZ|NE 5U|TD TT|SN 6V 6W|GM C5|GW J5|GN 3X|SL 9L|LR EL A8 5L 5M 6Z D5|CI TU|BF XT|GH 9G|TG 5V|BJ TY|NG 5N 5O|CM TJ|CF TL|GQ 3C|GA TR|CG TN|CD 9O-9T|AO D2 D3|CV D4|ST S9|ET ET 9E 9F|ER E3|DJ J2|SO T5 6O|KE 5Y 5Z|UG 5X|TZ 5H 5I|RW 9X|BI 9U|MZ C8 C9|ZM 9I 9J|ZW Z2|MW 7Q|NA V5|BW A2 8O|ZA ZR-ZU S4 S8 H5 V9|LS 7P|SZ 3DA|MG 5R 5S 6X|MU 3B|RE FR|YT FH|KM D6|SC S7|SH ZD|TF FT|UN 4U`;
  for(const e of T.replace(/\n/g,'').split('|')){const[c,...ps]=e.split(' ');for(const p of ps){const[a,b]=p.split('-');if(b)for(let i=a.charCodeAt(a.length-1);i<=b.charCodeAt(b.length-1);i++)m.set(a.slice(0,-1)+String.fromCharCode(i),c);else if(p[0]==='?')for(const x of p[1]==='P'?'KNW':'AKNW')m.set(x+p.slice(1),c);else m.set(p,c)}}return m})();
function land(call){let c=strip(call);if(!/^[A-Z0-9/]{3,}$/.test(c)||!/\d/.test(c))return'';
  if(c.includes('/')){const p=c.split('/').filter(x=>x&&!/^(\d|P|M|MM|AM|A|R|QRP|QRPP|LH|LGT)$/.test(x));if(/\/(MM|AM)$/.test(c))return'';c=p.sort((a,b)=>a.length-b.length)[0]||''}
  for(let n=Math.min(4,c.length);n;n--){const x=LAND.get(c.slice(0,n));if(x)return x}return''}
/* Windows zeichnet Flaggen nur als Buchstaben, dort genügt das Kürzel. */
const noFlag=/Windows/.test(navigator.userAgent),landName=(()=>{try{const d={de:new Intl.DisplayNames(['de'],{type:'region'}),en:new Intl.DisplayNames(['en'],{type:'region'})};return c=>d[L10N.lang].of(c)}catch{return c=>c}})();
const landTxt=call=>{const c=land(call);return c?(noFlag?'':String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0)))+' ')+c:''};
/* --- Aufnahme: Ringpuffer mit Zeitbezug, 40 s für die langsame Betriebsart --- */
const RING=512000,ring=new Float32Array(RING);let total=0,base=null,late=0;
function capture(a){for(let i=0;i<a.length;i++)ring[(total+i)%RING]=a[i];total+=a.length;const b=clk()-total/12.8;
  if(base===null||b<base){base=b;late=0}else{if(b-base>300)late++;else late=0;if(late>15){base=b;late=0}else base+=.01}}
function slice(t0,ms){const n=Math.round(ms*12.8),o=new Float32Array(n),s=Math.round((t0-base)*12.8);for(let i=0;i<n;i++){const k=s+i;if(k>=0&&k<total&&k>=total-RING)o[i]=ring[k%RING]}return o}
async function tap(ctx,node,mute){total=0;base=null;
  try{const u=URL.createObjectURL(new Blob(["registerProcessor('tap',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1024);this.n=0}process(i){const c=i[0][0];if(c)for(let k=0;k<c.length;k++){this.b[this.n++]=c[k];if(this.n===1024){this.port.postMessage(this.b);this.b=new Float32Array(1024);this.n=0}}return true}})"],{type:'text/javascript'}));
    await ctx.audioWorklet.addModule(u);const n=new AudioWorkletNode(ctx,'tap',{channelCount:1,channelCountMode:'explicit'});n.port.onmessage=e=>capture(e.data);node.connect(n).connect(mute)}
  catch{const n=ctx.createScriptProcessor(1024,1,1);n.onaudioprocess=e=>capture(e.inputBuffer.getChannelData(0));node.connect(n).connect(mute);ctx.keep=n}}
/* --- Dekodieren: ein Worker für normal/langsam, einer für schnell/turbo --- */
const decs=[0,1].map(()=>{const w=blobWorker(JS8Core+';const C=JS8Core();onmessage=e=>{const{x,mode,t0,run,know}=e.data,t=Date.now(),L=C.decode(x,mode,hit=>postMessage({hit,t0}),know);postMessage({done:Date.now()-t,mode,t0,run,view:run===2&&mode==="normal"?C.survey(x,L):null})}');w.onmessage=onDec;return w});
/* Vorwissen für den Decoder: das eigene Rufzeichen und bis zu drei Stationen, mit denen gerade geschrieben wird. Ihre Antworten werden damit schon schwächer lesbar. */
function know(mode){if(!M||!M.standard(me.call))return{};const b=c=>M.build(c,'AA00',me.call+' SNR?','normal')[0].bits,open=(v,i)=>i>2&&i<31||i>58&&i<65||i>65?null:v,any=me.call==='AA1AA'?'AA2AA':'AA1AA';
  const L=[ft.dx,...[...conv].filter(([,c])=>c.tx&&clk()-c.t0<1800000).map(x=>x[0]).reverse()].filter((c,i,a)=>c&&a.indexOf(c)===i&&c!==me.call&&M.standard(c)).map(c=>[c,heard.get(c)]).filter(([,h])=>h&&h.mode===mode).slice(0,3);
  return{toMe:[...b(any).map(open),0,null,1],known:L.map(([c,h])=>({f:h.f,dt:h.dt,b:b(c)}))}}
let bandNow='',bandT=0,runs={},heard=new Map(),msgs=[],seen=new Map(),dts=new Map(),txSpan=[0,0];
/* Neues Band: Sendefreigabe zurücknehmen, sie muss bewusst neu gesetzt werden. Die SWR-Messung wechselt selbst und stellt zurück. */
function bandDisarm(){if(sw.on||!$('arm').checked)return;disarm();$('armF').checked=$('armS').checked=false;const t='Band gewechselt. Setze „Senden freigeben“ neu, wenn du hier senden willst.';say(t);swSay(t);draw()}
function checkBand(now){if(link&&!freq(0))return;const hz=dialHz(),b=bandOf(hz).replace(/(\d)(c?m)$/,'$1 $2')||(hz/1e6).toFixed(1).replace('.',',')+' MHz';if(b===bandNow)return;
  const first=!bandNow;bandNow=b;$('ftRowsBand').textContent='('+b+')';const o=DIAL.find(x=>x[0]===b);if(o)$('ftBand').value=o[1];loadLvl();zeigBaender(true);zeigBetrieb();if(first)return;
  bandT=now;heard.clear();dts.clear();msgs=[];chat.length=0;unread.clear();conv.clear();for(const t of [...$('ftRows').tBodies])t.replaceChildren();setTo('');view=null;drawView();if(ft.on||rep)stopFt('Band gewechselt, Senden gestoppt.');bandDisarm()}
function onDec(e){const m=e.data;if(!wf||m.t0<bandT)return; // Durchgänge vom vorigen Band verwerfen
  if(m.hit){const h=m.hit,k=[h.mode,m.t0,h.bits.join(''),Math.round(h.f/20)].join();for(const d of[-1,0,1])if(seen.has([h.mode,m.t0,h.bits.join(''),Math.round(h.f/20)+d].join()))return;seen.set(k,1);if(seen.size>800)seen.delete(seen.keys().next().value);
    onFrame(h,m.t0);drawView();return}
  if(m.run===2&&m.mode==='normal'){const n=[...seen.keys()].filter(k=>k.startsWith('normal,'+m.t0+',')).length;view={...m.view,t0:m.t0,wf};$('ftStat').title=`${n} Rahmen in ${(m.done/1000).toFixed(1).replace('.',',')} s dekodiert`;drawView();
    const s=[...dts.values()].filter(x=>clk()-x.t<900000).map(x=>x.dt).sort((a,b)=>a-b),md=s[s.length>>1];clkWarn(s.length>=3&&Math.abs(md)>.7?md:null)}}

/* --- Was ist zu hören? --- view: Ergebnis von C.survey für den letzten Durchgang. Rufzeichen stehen über ihrer Spur, darunter in Worten, warum etwas nicht gelesen wird.
   Wer gerade schweigt, bleibt zehn Minuten lang blass stehen: Bei JS8 vergeht zwischen zwei Sendungen oft viel Zeit. */
let view=null,quiet=false;
function drawView(){const B=$('wfSig'),now=clk(),w=B.clientWidth||1024,L=[],names=new Set(),ok=view&&view.wf===wf&&now-view.t0<45000,add=(f,b,cls,t,tip,call)=>L.push({x:(sense()<0?1-(f+b/2)/WF_MAX:(f+b/2)/WF_MAX)*w,cls,t,tip,call});
  if(wf)for(const m of msgs){if(now-m.t>2.2*per(m.mode))continue;const c=strip(m.de),call=c&&c!=='....'?c:'';if(names.has(call||m))continue;names.add(call||m);add(m.f,bw(m.mode),'js'+(call&&me.call&&m.to===me.call?' me':'')+(call&&call===ft.dx?' dx':''),call||'JS8',call?'Gespräch mit '+call+' öffnen':'JS8, Rufzeichen noch nicht empfangen',call)}
  if(ok){for(const f of view.js8)add(f,50,'no','?','JS8 erkannt, aber zu schwach oder gestört zum Lesen');for(const[k,n]of[['ft8','FT8'],['ft4','FT4']])for(const f of view[k])add(f,k==='ft4'?83:50,'ot',n,n+', das kann diese App nicht lesen')}
  if(wf)for(const[c,h]of[...heard].reverse())if(!names.has(c)&&now-h.t<600000)add(h.f,bw(h.mode),'js alt'+(c===ft.dx?' dx':''),c,'Zuletzt um '+utc(h.t)+' UTC gehört, Gespräch öffnen',c);
  /* Bis zu drei Reihen, gelesene Stationen zuerst, blasse zuletzt. Was keinen Platz findet, bleibt weg. */
  const rows=[[],[],[]],put=[];for(const e of L){const n=e.t.length*7.4+12,a=Math.max(0,Math.min(w-n,e.x-n/2)),y=rows.findIndex(r=>r.every(([p,q])=>a>q+2||a+n<p-2));if(y<0)continue;rows[y].push([a,a+n]);put.push({...e,a,n,y})}
  const key=JSON.stringify(put);if(key!==drawView.key){drawView.key=key;B.replaceChildren(...put.map(e=>{const s=mk(e.call?'button':'span',{className:e.cls+' raw',textContent:e.t,title:e.tip});if(e.call){s.type='button';s.onclick=()=>setTo(e.call)}s.style.left=e.a+'px';s.style.width=e.n+'px';s.style.top=e.y*21+2+'px';return s}))}
  $('ftStat').textContent=why(now,ok)}
function why(now,ok){if(!wf)return'';
  if(!ok){if(keyed||ft.on)return'';const Q=15000,t=Math.ceil(Math.max(bandT,wf.since-Q*.2)/Q)*Q+Q+1500-now;return t>0?(bandT>wf.since?'Band gewechselt, erstes':'Erstes')+` Ergebnis in etwa ${Math.ceil(t/1000)} s`:''}
  if(quiet)return'Es kommt kein Ton an. Prüfe „Empfang von“.';
  const n=[...seen.keys()].filter(k=>{const[m,t]=k.split(',');return +t+per(m)>view.t0&&+t<view.t0+15000}).length,u=view.js8.length;
  if(n)return`${n} JS8-Signal${n>1?'e':''} gelesen`+(u?`, ${u} zu schwach oder gestört`:'');
  if(u)return'JS8 erkannt, aber zu schwach oder gestört zum Lesen';
  const o=[view.ft8.length&&'FT8',view.ft4.length&&'FT4'].filter(Boolean);
  return o.length?`Gerade kein JS8. Zu sehen ist ${o.join(' und ')}, eine andere Betriebsart.`:'Gerade ist kein JS8 zu erkennen.'}
setInterval(()=>{if(wf||$('ftStat').textContent)drawView()},1000);

/* --- Rahmen zu Nachrichten zusammensetzen --- */
const NEAR={normal:10,fast:16,turbo:32,slow:10};
function onFrame(h,t0){if(!M)return;const u=M.unpack(h.bits,h.type);if(!u)return;const P=per(h.mode);
  let m=h.type&1?null:msgs.find(x=>!x.done&&x.mode===h.mode&&Math.abs(x.f-h.f)<=NEAR[h.mode]&&t0>x.t&&t0-x.t<=2*P);
  if(!m){m={mode:h.mode,f:h.f,t0,t:t0,snr:h.snr,de:'',to:'',id:null,num:'',grid:'',head:'',body:'',done:false,part:!(h.type&1)};msgs.unshift(m);if(msgs.length>200)msgs.pop()}
  else{if(t0-m.t>P){m.body+=' … ';m.gap=true}m.t=t0;m.f=h.f;m.snr=Math.max(m.snr,h.snr)}
  if(u.kind==='data')m.body+=u.text;
  else if(u.kind==='comp'){m.de=u.de;m.grid=u.grid||m.grid;m.head=u.text}
  else if(u.kind==='cdir'){Object.assign(m,{to:u.to,id:u.id,num:u.num});m.head=(m.de||'<....>')+': '+u.text}
  else{const de=u.de==='<....>'&&m.de?m.de:u.de;Object.assign(m,{de,to:u.to,id:u.id??null,num:u.num||'',kind:u.kind});if(u.grid)m.grid=u.grid;m.head=u.text.replace(u.de+':',de+':')}
  if(!m.de){const q=/^([A-Z0-9/]{3,11}): ?/.exec(m.body);if(q&&M.valid(q[1])&&!m.part){m.de=q[1];m.head=m.de+': ';m.body=m.body.slice(q[0].length)}}
  if(h.type&2){m.done=true;const c=M.check(m.id,m.body);if(!m.gap&&!m.part){m.ok=c.ok;m.body=c.ok?c.text:m.body}}
  if(m.id===15&&/^\s*[A-R]{2}\d\d/.test(m.body))m.grid=m.body.trim().slice(0,4);
  const call=strip(m.de);if(call&&call!=='....'&&call!==me.call){if(h.mode==='normal'&&Number.isFinite(h.dt))dts.set(call,{dt:h.dt,t:clk()});const o=heard.get(call)||{};heard.delete(call);heard.set(call,{snr:h.snr,f:h.f,t:t0+P,mode:h.mode,dt:h.dt,grid:m.grid||o.grid||''});merkBand(call,m.grid,t0+P,h.snr);if(heard.size>200)heard.delete(heard.keys().next().value);drawHeard()}
  addRow(m);if(m.done)finished(m)}
const txtOf=m=>(m.part?'… ':'')+(m.head+m.body).trimEnd()+(m.done?m.own||m.ok!==false?'':'  (Prüfsumme falsch)':' …');
const chat=[],unread=new Map();
function addRow(m){if(!m.tr){m.tr=mk('tr');m.b=mk('button',{onclick:()=>{const c=m.own?m.to:strip(m.de);if(c&&c!=='....'&&(c[0]!=='@'))setTo(c)}});chat.push(m);if(chat.length>500)chat.shift();m.dB=mk('td',{className:m.own?'tx':''});m.hz=mk('td');m.la=mk('td',{className:'land'});m.fe=mk('td');m.sp=mk('small',{className:m.mode==='normal'?'':'x',textContent:SPEED[m.mode]});
    m.tr.append(mk('td',{textContent:utc(m.t0,1)}),m.dB,m.hz,m.la,m.fe,mk('td',{},m.sp),mk('td',{},m.b));const T=$('ftRows').tBodies[0];T.prepend(m.tr);while(T.rows.length>200)T.lastChild.remove()}
  const mine=!!me.call&&m.to===me.call||!m.own&&groupHit(m.to),call=m.own?m.to:strip(m.de);m.tr.className=(m.own?'own ':mine?'mine ':m.kind==='cq'?'cq ':m.kind==='hb'||m.id===29?'hb ':'');
  m.dB.textContent=m.own?'TX':m.snr;m.hz.textContent=Math.round(m.f);m.la.textContent=landTxt(call);m.la.title=land(call)?landName(land(call)):'';feldZeile(m.fe,'',!m.own&&m.grid||heard.get(call)?.grid||'','');m.b.textContent=txtOf(m);m.b.disabled=!call||call==='....'||call[0]==='@';m.call=call;m.tr.classList.toggle('sel',!!ft.dx&&call===ft.dx);drawChat(true)}

/* --- Verkehr mit Gegenstationen: Log und automatische Antworten --- */
let rep=null;const words=t=>t.toUpperCase().split(/[\s,;]+/).filter(Boolean),groupHit=to=>!!to&&to[0]==='@'&&words($('jsGrp').value).includes(to);
/* Kurzer Ton über den Standard-Ausgang des Computers, nie während des Sendens */
let beepCtx=null;function beep(){if(!$('jsBeep').checked||keyed)return;beepCtx??=new AudioContext();beepCtx.resume();const o=beepCtx.createOscillator(),g=beepCtx.createGain(),t=beepCtx.currentTime;o.frequency.value=880;g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g).connect(beepCtx.destination);o.start(t);o.stop(t+.35)}
const say=t=>{ft.info=RN(t);drawFt()},conv=new Map(),answered=new Map();
const talk=c=>conv.get(c)||conv.set(c,{t0:clk(),rs:'',rr:'',tx:false,rx:false}).get(c),BYE=/(^|\s)(73|SK)(?=\s|$|[!.])/;
function finished(m){const de=strip(m.de);if(!m.own&&(m.to===me.call&&me.call||groupHit(m.to)))beep();if(m.kind==='hb')hbAck(m,de);if(m.own||!de||!me.call||m.to!==me.call||m.gap||m.part)return;if(m.id!==29)repEnd(de+' hat dir geantwortet, Wiederholung beendet.');const c=talk(de);c.rx=true;c.f=m.f;if(!c.rs)c.rs=M.fmtR(m.snr);if(m.id===25&&m.num)c.rr=m.num;
  if(!$('jsTo').value)setTo(de);else if(ft.dx!==de){unread.set(de,(unread.get(de)||0)+1);drawHeard()}if(c.tx&&(m.id===28||m.id===20||BYE.test(m.body)))logQso(de,true);autoReply(m,de)}
/* Heartbeats anderer mit Rapport beantworten: nicht während eines Gesprächs, je Station höchstens alle 30 Minuten */
const blocked=c=>words($('jsNo').value).includes(c);
function hbAck(m,de){if(!$('jsAuto').checked||!$('jsAck').checked||!M.valid(de)||de===me.call||blocked(de)||$('jsTo').value||ft.on||keyed||!$('arm').checked)return;const k='hb'+de,t=clk();if(t-(answered.get(k)||0)<1800000)return;if(hbSend(de+' HEARTBEAT SNR '+M.fmtR(m.snr),{auto:true}))answered.set(k,t)}
function autoReply(m,de){if(!$('jsAuto').checked||m.ok===false||!M.valid(de)||blocked(de))return;
  const list=[...heard.entries()].reverse().filter(([c])=>c!==de&&M.standard(c)).slice(0,4).map(x=>x[0]);
  const a={0:'SNR '+M.fmtR(m.snr),4:'GRID '+me.grid,3:list.length?'HEARING '+list.join(' '):'NO',16:$('jsInfo').value.trim()?'INFO '+$('jsInfo').value.trim():'',6:$('jsStat').value.trim()?'STATUS '+$('jsStat').value.trim():'',9:m.body.trim()?'ACK':'',30:ft.last&&ft.lastTo===de?ft.last:''}[m.id];if(!a)return;
  const k=de+m.id,t=clk();if(t-(answered.get(k)||0)<45000)return;if(ft.on)return say(de+' hat gefragt, während noch gesendet wird. Bitte von Hand antworten.');
  if(sendText(de+' '+a,{auto:true}))answered.set(k,t)}
function logQso(call,auto){const c=conv.get(call),f=dialHz()+ft.txf;if(auto&&qsos.some(q=>q.call===call&&bandOf(q.f)===bandOf(f)&&clk()-q.t1<1800000))return;const h=heard.get(call)||{};
  qsos.unshift({call,grid:h.grid||'',rs:c?.rs||(h.snr!==undefined?M.fmtR(h.snr):''),rr:c?.rr||'',f,t0:c?.t0||clk(),t1:clk(),my:me.call,mg:me.grid});conv.delete(call);store('js8log',qsos);drawLog();say(call+' steht im Log.')}

/* --- Senden --- */
function begin2(){if(sw.on){say('Die SWR-Messung läuft noch.');return false}if(!M){say('Das Wörterbuch wird noch geladen.');return false}
  if(!myOk()){say('Trage zuerst dein Rufzeichen und dein Feld (z. B. JO62) ein.');$('myCall').focus();return false}
  if(!wf){say('Starte zuerst den Empfang.');return false}if(!link){say('Zum Senden muss das Funkgerät verbunden sein.');return false}
  if(!$('arm').checked){say('Setze zuerst das Häkchen bei „Senden freigeben“.');return false}
  if(!$('ftOut').value){say('Wähle unter „Senden an“ den USB-Ausgang des FTX-1.');return false}return true}
const MAXS=300; // höchstens 5 Minuten am Stück
function sendText(text,o={}){if(!begin2())return false;if(!text.trim())return false;if(ft.on||keyed){say('Es wird noch gesendet.');return false}let q;try{q=M.build(me.call,me.grid,text,ft.mode)}catch(e){say(e.message);return false}
  if(!q.length)return false;const s=q.length*C.MODES[ft.mode].P;if(s>MAXS){say(`Der Text braucht ${Math.round(s/60)} Minuten. Bitte kürzer als 5 Minuten halten.`);return false}
  let head='',body='',to='',id=null,num='';for(const x of q){const u=M.unpack(x.bits,x.type);if(u.kind==='data')body+=u.text;else{head+=u.kind==='comp'?'':u.kind==='cdir'?me.call+': '+u.text:u.text;to=u.to||to;id=u.id??id;num=u.num||num}}body=M.check(id,body).text;
  if(!o.rep&&!o.auto)rep=null;const lane=o.f||ft.txf;Object.assign(ft,{on:true,q,i:0,f:lane,sent:-1,text,auto:!!o.auto,to,id,num,body,info:o.auto?'Automatische Antwort an '+to:''});
  ft.row={own:true,mode:ft.mode,f:lane,t0:clk(),t:0,snr:0,de:me.call,to,id,head,body,done:false,part:false};addRow(ft.row);drawFt();return true}
function sent(){const r=ft.row,to=ft.to;r.done=true;addRow(r);ft.on=false;if(!ft.auto){ft.last=ft.text.startsWith(to+' ')?ft.text.slice(to.length+1):ft.text;ft.lastTo=to}
  if(to&&to[0]!=='@'){const c=talk(to);c.tx=true;if(ft.id===25&&ft.num)c.rs=ft.num;if(c.rx&&(ft.id===28||ft.id===20||BYE.test(ft.body))){logQso(to,true);return}}
  say('Gesendet.')}
function stopFt(t){rep=null;if(keyed==='ft8')release();if(ft.on&&ft.row){ft.row.body+=' (abgebrochen)';ft.row.done=true;addRow(ft.row)}ft.on=false;ft.q=[];say(t||'Gestoppt.')}
let outCtx=null,txGain=null;
async function openOut(){if(!outCtx)outCtx=new AudioContext({sampleRate:48000});const id=$('ftOut').value==='default'?'':$('ftOut').value;if(outCtx.sinkId!==undefined&&outCtx.sinkId!==id)await outCtx.setSinkId(id);else if(outCtx.sinkId===undefined)throw new Error('Dieser Browser kann den Ausgang nicht wählen.');await outCtx.resume()}
async function transmit(slot){const P=per(ft.mode),X=C.MODES[ft.mode],q=ft.q,fr=q[ft.i],myLink=link;ft.sent=slot;
  try{await openOut()}catch(x){return stopFt('Der Sendeton lässt sich nicht ausgeben: '+x.message)}
  const bad=await rigCheck();if(ft.q!==q||!ft.on)return;if(bad)return stopFt(bad);
  if(!ft.on||ft.q!==q||!$('arm').checked||link!==myLink||keyed)return;
  const w=C.wave(C.tonesOf([...fr.bits,fr.type>>2&1,fr.type>>1&1,fr.type&1],ft.mode),ft.f,48000,ft.mode),buf=outCtx.createBuffer(1,w.length,48000);buf.copyToChannel(w,0);const src=outCtx.createBufferSource(),g=outCtx.createGain();src.buffer=buf;g.gain.value=$('ftLvl').value/100;src.connect(g).connect(outCtx.destination);
  for(const k of['RM4','RM5','RM6','RI'])delete st[k];keyed='ft8';txSrc=src;txGain=g;send('TX1;');
  const p=clk()-slot*P,wait=Math.max(X.D*1000,p+100)-p,len=w.length/48;pttTimer=setTimeout(()=>stopFt('Senden nach Zeitlimit beendet.'),wait+len+500);txSpan=[clk(),clk()+wait+len];
  src.start(outCtx.currentTime+wait/1000);al.t=Math.max(al.t,clk()+wait+900);
  src.onended=()=>{if(txSrc!==src)return;txSrc=null;release();txSpan[1]=clk();ft.i++;if(ft.i>=q.length)sent();drawFt()};drawFt()}

/* --- Prüfung vor dem Senden --- Frequenz, DATA-U, Senden auf MAIN und Split frisch vom Gerät lesen, bei Abweichung stellen und nachlesen.
   Läuft kurz vor dem Durchgang, damit der Sendebeginn nicht wartet. Rückgabe: '' oder der Grund, nicht zu senden. */
const ask=q=>new Promise(res=>{const t=setTimeout(()=>res('timeout'),2500);sets.set('ask'+q,{set:'',read:q,cb:r=>{clearTimeout(t);res(r)}})});
const wantHz=()=>$('ftBand').value*1000,rigGood=()=>freq(0)===wantHz()&&mode(0)==='C'&&st.FT!=='1'&&st.ST!=='1';
const rig={t:0,L:null,p:null};
function rigCheck(){if(rig.L===link&&clk()-rig.t<2500&&rigGood())return Promise.resolve('');return rig.p??=rigFix().finally(()=>{rig.p=null})}
async function rigFix(){const L=link,w=wantHz(),read=async()=>{for(const k of['FA','MD0','FT','ST'])delete hold[k];const r=await Promise.all(['FA;','MD0;','FT;','ST;'].map(ask));return link===L&&r.every(x=>x==='ok')};
  if(!L)return 'Das Funkgerät ist nicht verbunden.';if(!await read())return 'Das FTX-1 antwortet nicht, deshalb wird nicht gesendet.';
  const b=bandOf(freq(0));if(b&&b!==bandOf(w))return 'Das FTX-1 steht auf einem anderen Band, deshalb wird nicht gesendet.';
  if(!rigGood()){const was=fmt(freq(0))+' '+(MODES[mode(0)]||'');await keepSnap();if(link!==L||wantHz()!==w)return 'Band gewechselt, Senden gestoppt.';
    if(st.FT==='1')put('FT','FT0;','FT;','0');if(st.ST==='1')put('ST','ST0;','ST;','0');if(freq(0)!==w)setFreq(0,w);if(mode(0)!=='C')put('MD0','MD0C;','MD0;','C');
    if(!await read()||!rigGood())return 'Das FTX-1 lässt sich nicht auf '+fmt(w)+' DATA-U stellen, deshalb wird nicht gesendet.';note('Das FTX-1 stand auf '+was+' und wurde vor dem Senden auf '+fmt(w)+' DATA-U gestellt.')}
  rig.t=clk();rig.L=L;return ''}

/* --- Takt: aus einem Worker, damit er auch im Hintergrund-Tab läuft --- */
function tick(){const now=clk(),P=per(ft.mode),slot=Math.floor(now/P),p=now%P;
  $('ftUtc').textContent=utc(now,1);$('ftProg').style.width=p/P*100+'%';$('ftProg').className=keyed==='ft8'?'tx':'';checkBand(now);
  if(keyed==='ft8'&&txSrc){if(st.RI==='1'){stopFt('Senden gestoppt: Das FTX-1 meldet zu hohes SWR.');note('Das FTX-1 meldet zu hohes SWR. Prüfe Antenne, Kabel und Tuner, bevor du wieder sendest.');return}autoLevel(now)}
  if(wf)for(const m of $('jsAll').checked?Object.keys(C.MODES):[ft.mode]){const X=C.MODES[m],Q=X.P*1000,t0=Math.floor(now/Q)*Q,end=(X.D+79*X.T)*1000;let r=runs[m];if(!r||r.t0!==t0)r=runs[m]={t0,n:0};
      if(t0<bandT||wf.since>t0+Q*.2||keyed||txSpan[1]>t0&&txSpan[0]<t0+end)continue;const go=n=>{r.n=n;const x=slice(t0,Q);if(m==='normal')quiet=x.every(v=>Math.abs(v)<1e-5);decs[m==='fast'||m==='turbo'?1:0].postMessage({x,mode:m,t0,run:n,know:know(m)},[x.buffer])};
      if(r.n===0&&now-t0>=end+500)go(1);else if(r.n===1&&now-t0>=Q-130)go(2)}
  // Nachrichten, deren Rest ausbleibt, als unvollständig abschließen
  for(const m of msgs)if(!m.done&&now-m.t>3.5*per(m.mode)){m.done=true;m.gap=true;m.body+=' … (Rest fehlt)';addRow(m)}
  repTick(now);if(tick.wf!==!!wf){tick.wf=!!wf;drawFt()}
  if(ft.on&&!wf)return stopFt('Empfang beendet.');
  if(ft.on&&!$('arm').checked)return stopFt('Senden ist nicht mehr freigegeben.');
  if(ft.on&&!keyed&&P-p<900&&link)rigCheck();
  if(ft.on&&ft.i<ft.q.length&&ft.sent!==slot&&p<Math.min(1500,P*.08)&&!keyed)transmit(slot)}
blobWorker('setInterval(()=>postMessage(0),50)').onmessage=tick;
/* --- Wach halten: solange empfangen wird und die Seite sichtbar ist. Lehnt der Browser ab, neuer Versuch nach 30 s. --- */
let wake=null,wakeT=0;
async function keepAwake(){const want=!!wf&&$('wakeOn').checked&&!document.hidden;if(!navigator.wakeLock||want===!!wake||performance.now()<wakeT)return;wakeT=performance.now()+30000;
  try{if(want){const w=await navigator.wakeLock.request('screen');w.onrelease=()=>{if(wake===w)wake=null};wake=w}else{const w=wake;wake=null;await w.release()}wakeT=0}catch{}}
setInterval(keepAwake,1000);

/* --- Zeitabgleich --- */
function zeitNeu(d){bandT+=d;txSpan=txSpan.map(t=>t+d);rig.t+=d;if(rep){rep.at+=d;rep.end+=d}for(const m of msgs)m.t+=Math.round(d/per(m.mode))*per(m.mode);for(const h of heard.values())h.t+=d;for(const c of conv.values())c.t0+=d;for(const[k,t]of answered)answered.set(k,t+d);dts.clear();view=null;clkWarn(null)}
/*@@gemeinsam/zeitabgleich.js@@*/

/* --- Anzeige --- */
function setTo(c){$('jsTo').value=c;pick(c);estimate();drawFt()}
function pick(c){ft.dx=c;unread.delete(c);for(const m of chat)m.tr.classList.toggle('sel',!!c&&m.call===c);drawChat();drawHeard()}
function full(){const to=$('jsTo').value.trim().toUpperCase(),t=$('jsText').value.replace(/\s+/g,' ').trim().toUpperCase();return t?(to&&!t.startsWith(to+' ')?to+' '+t:t):''}
function estimate(){let t='';const x=full();if(x&&M&&me.call){try{const n=M.build(me.call,me.grid,x,ft.mode).length,s=n*C.MODES[ft.mode].P;t=`Sendezeit etwa ${s<90?s+' Sekunden':komma(s/60,1)+' Minuten'} (${n} ${n===1?'Durchgang':'Durchgänge'})`}catch(e){t=e.message}}$('jsEst').textContent=t}
/* Entfernung zwischen den Mitten zweier Felder, deshalb nur ungefähr */
const ctr=g=>/^[A-R]{2}\d\d$/.test(g||'')?[(g.charCodeAt(1)-65)*10-90+ +g[3]+.5,(g.charCodeAt(0)-65)*20-180+g[2]*2+1]:null;
/*@@gemeinsam/feldkarte.js@@*/
function kmTxt(g){const a=ctr(me.grid),b=ctr(g);if(!a||!b)return'';const r=Math.PI/180,h=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2,d=12742*Math.asin(Math.min(1,Math.sqrt(h))),s=d<1000?10:100;return d<100?'< 100':String(Math.round(d/s)*s)}
const distTxt=g=>{const k=kmTxt(g);return!k?'':k==='< 100'?'unter 100 km':'ca. '+(+k).toLocaleString('de-DE')+' km'};
const ago=t=>{const m=Math.floor((clk()-t)/60000);return m<1?'gerade eben':m<60?'vor '+m+' min':'vor '+Math.floor(m/60)+' h'};
function drawHeard(){const L=[...heard.entries()].reverse(),B=$('jsHeard'),y=B.scrollTop;$('jsHeardN').textContent=L.length;$('jsCalls').replaceChildren(...L.map(([c])=>mk('option',{value:c})));
  const akt=B.contains(document.activeElement)?document.activeElement:null,foc=akt?.dataset.c,art=akt?.tagName;
  /* Das Feld ist ein eigener Link und liegt über dem Knopf, der das Gespräch öffnet. */
  B.replaceChildren(...L.slice(0,100).map(([c,h])=>{const n=unread.get(c),fl=ctr(h.grid)?feldLink(h.grid):null,b=mk('button',{type:'button',className:fl?'mitfeld':'',title:'zuletzt '+utc(h.t)+' UTC',onclick:()=>setTo(c)},mk('span',{textContent:landTxt(c)+'  '+c}),mk('span',{textContent:h.snr+' dB'}),mk('small',{textContent:(fl?'· ':'')+[fl?'':h.grid,distTxt(h.grid),ago(h.t),SPEED[h.mode]].filter(Boolean).join(' · ')}),n?mk('span',{className:'new',textContent:n+' neu'}):'');b.dataset.c=c;b.setAttribute('aria-pressed',c===ft.dx);if(fl)fl.dataset.c=c;return mk('div',{className:'sta'},b,...(fl?[fl]:[]))}));
  if(!L.length)B.append(mk('p',{className:'hint',textContent:'Hier erscheint, wen du hörst.'}));B.scrollTop=y;if(foc)[...B.querySelectorAll('[data-c]')].find(b=>b.dataset.c===foc&&b.tagName===art)?.focus()}
setInterval(drawHeard,30000);
/* Verlauf, Neuestes oben: mit gewählter Station alles von ihr und an sie, sonst alles von mir und an mich. Heartbeats bleiben draußen. */
function drawChat(live){const B=$('jsChat'),dx=ft.dx,end=!live||B.scrollTop<40,y=B.scrollTop,hoch=B.scrollHeight,mine=m=>!!me.call&&m.to===me.call;
  const L=chat.filter(m=>m.kind!=='hb'&&(dx?m.call===dx&&(m.id!==29||m.own||mine(m)):m.own&&!/HEARTBEAT/.test(m.head)||mine(m)||groupHit(m.to))).slice(-100).reverse();
  B.replaceChildren(...L.map(m=>{let t=txtOf(m);const who=strip(m.de);if(!m.part&&t.startsWith(m.de+': '))t=t.slice(m.de.length+2);const to=m.own?dx:mine(m)?me.call:'';if(to&&t.startsWith(to+' '))t=t.slice(to.length+1);
    return mk('div',{className:'b'+(m.own?' me':mine(m)||groupHit(m.to)?'':' ot')},mk('small',{textContent:[utc(m.t0),dx?'':m.own?'':who,m.own?'du':m.snr+' dB'].filter(Boolean).join(' · ')}),t)}));
  if(!L.length)B.append(mk('p',{className:'no',textContent:dx?'Noch nichts von oder an '+dx+'.':'Klick links auf eine Nachricht oder rechts auf eine Station. Ohne Auswahl siehst du hier alles, was an dich geht.'}));
  B.scrollTop=end?0:y+B.scrollHeight-hoch}
/* Bereiche unter dem Wasserfall, in echter Frequenz gerechnet: Sie wandern mit, wenn am Gerät gedreht wird. */
function zones(){const d=link?freq(0):$('ftBand').value*1000,s=link?sense():1,g=[d,s].join();if(g===zones.g)return;zones.g=g;const o=DIAL.find(([,k])=>Math.abs(k*1000-d)<4000),U=[],Z=[];
  const seg=(a,b,cls,t,tip)=>{let x=(a-d)*s,y=(b-d)*s;if(x>y)[x,y]=[y,x];x=Math.max(0,x);y=Math.min(WF_MAX,y);if(y-x<60)return;const e=mk('span',{className:cls,textContent:t,title:tip});e.style.left=(s<0?1-y/WF_MAX:x/WF_MAX)*100+'%';e.style.width=(y-x)/WF_MAX*100+'%';U.push(e)};
  const line=f=>{const t=(f-d)*s;if(t<0||t>WF_MAX)return;const e=mk('span');e.style.left=(s<0?1-t/WF_MAX:t/WF_MAX)*100+'%';Z.push(e)};
  if(s&&d&&o){const j=o[1]*1000;seg(j+500,j+1000,'hb','Heartbeat','Lebenszeichen, meist 500 bis 1000 Hz');seg(j+1000,j+2500,'js','JS8-Gespräche','CQ und Gespräche, meist 1000 bis 2500 Hz');line(j+500);line(j+2500);
    for(const[n,L]of OTHER)for(const k of L)seg(k*1000+200,k*1000+3000,'ot',n,'Hier senden auch '+n+'-Stationen, diese App kann sie nicht lesen')}
  $('wfUse').replaceChildren(...U);$('wfZone').replaceChildren(...Z)}
/* Was zum Senden noch fehlt, steht dort, wo sonst Meldungen stehen */
const wartet=()=>!wf?'Starte zuerst den Empfang.':!link?'Zum Senden muss das Funkgerät verbunden sein.':!$('arm').checked?'Zum Senden oben „Senden freigeben“ anhaken.':'Bereit zum Senden.';
function drawFt(){zones();$('jsCmds').classList.toggle('none',!ft.dx||ft.dx[0]==='@');const tx=keyed==='ft8',h=heard.get(ft.dx),b=bw(ft.mode);feldZeile($('ftDx'),ft.dx?[landTxt(ft.dx),ft.dx].filter(Boolean).join('  '):'',ft.dx&&h?h.grid:'',ft.dx&&h?[distTxt(h.grid),h.snr+' dB'].filter(Boolean).join('  '):'');
  $('ftNext').textContent=ft.on?(tx?`Sendet Teil ${ft.i+1} von ${ft.q.length}: `:ft.i?`Weiter mit Teil ${ft.i+1} von ${ft.q.length}: `:'Startet im nächsten Durchgang: ')+ft.text:'';if(/^(Starte zuerst den|Zum Senden muss das) /.test(ft.info)&&wartet()!==ft.info)ft.info='';const ruhe=!ft.info&&!ft.on;$('ftInfo').textContent=ruhe?wartet():ft.info;$('ftInfo').classList.toggle('ruhe',ruhe);
  $('ftNext').classList.toggle('live',tx);$('ftStop').disabled=!ft.on&&!rep;$('ftTxf').value!==''+ft.txf&&document.activeElement!==$('ftTxf')&&($('ftTxf').value=ft.txf);
  for(const e of document.querySelectorAll('#jsCmds button'))e.disabled=ft.on||!ft.dx||ft.dx[0]==='@';for(const i of['ftCq','jsHb','jsSend'])$(i).disabled=ft.on||sw.on;$('jsSend').classList.toggle('on',$('arm').checked);$('jsMode').disabled=ft.on;$('jsLog').disabled=!ft.dx||ft.dx[0]==='@';
  $('ftRig').textContent=link&&freq(0)?`${rigName}: ${fmt(freq(0))} ${MODES[mode(0)]||''}`+(rigGood()?'':`, sendet auf ${fmt(wantHz())} DATA-U`):'';
  $('armF').checked=$('arm').checked;$('armF').disabled=!link;const x=$('wfTx'),f=ft.on?ft.f:ft.txf;x.style.left=(sense()<0?1-(f+b)/WF_MAX:f/WF_MAX)*100+'%';x.style.width=b/WF_MAX*100+'%'}
function drawLog(){$('ftLog').replaceChildren(...qsos.slice(0,50).map(q=>mk('div',{},`${new Date(q.t1).toISOString().slice(0,10)} ${utc(q.t1)}  ${landTxt(q.call)} ${q.call} `,feldLink(q.grid),`  ${q.rs}/${q.rr}`)));$('ftAdif').disabled=!qsos.length;$('ftCount').textContent=qsos.length}
const bandOf=f=>{const m=f/1e6;return[[1.8,2,'160m'],[3.5,4,'80m'],[5,5.5,'60m'],[7,7.3,'40m'],[10,10.2,'30m'],[14,14.4,'20m'],[18,18.2,'17m'],[21,21.5,'15m'],[24.8,25,'12m'],[28,29.7,'10m'],[50,54,'6m'],[70,71,'4m'],[144,148,'2m'],[420,450,'70cm']].find(b=>m>=b[0]&&m<=b[1])?.[2]||''};
$('ftAdif').onclick=()=>{const f=(k,v)=>v?`<${k}:${String(v).length}>${v} `:'',D=t=>new Date(t).toISOString().slice(0,10).replace(/-/g,''),Z=t=>new Date(t).toISOString().slice(11,19).replace(/:/g,'');
  const s='JS8 im Browser\n<EOH>\n'+qsos.map(q=>f('CALL',q.call)+f('GRIDSQUARE',q.grid)+f('MODE','MFSK')+f('SUBMODE','JS8')+f('RST_SENT',q.rs)+f('RST_RCVD',q.rr)+f('QSO_DATE',D(q.t0))+f('TIME_ON',Z(q.t0))+f('QSO_DATE_OFF',D(q.t1))+f('TIME_OFF',Z(q.t1))+f('BAND',bandOf(q.f))+f('FREQ',(q.f/1e6).toFixed(6))+f('STATION_CALLSIGN',q.my)+f('MY_GRIDSQUARE',q.mg)+'<EOR>').join('\n')+'\n';
  const a=mk('a',{href:URL.createObjectURL(new Blob([s])),download:'js8-log.adi'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
$('ftBand').append(...DIAL.map(([n,k])=>mk('option',{value:k,textContent:`${n}  ${(k/1000).toFixed(3).replace('.',',')} MHz`})));$('ftBand').value=store('js8band')||14078;
async function tuneBand(){store('js8band',+$('ftBand').value);if(ft.on)stopFt('Band gewechselt, Senden gestoppt.');if(bandOf($('ftBand').value*1000)!==bandOf(dialHz()))bandDisarm();const L=link;if(!L)return;await keepSnap();if(link!==L)return;if(st.FT==='1')put('FT','FT0;','FT;','0');if(st.ST==='1')put('ST','ST0;','ST;','0');setFreq(0,$('ftBand').value*1000);put('MD0','MD0C;','MD0;','C')}
$('ftBand').onchange=tuneBand;
/*@@gemeinsam/einrichten.js@@*/
$('ftHelpGo').onclick()};S.push(()=>{$('rigSel').disabled=!!link||$('connect').disabled});
$('ftHelpGo').onclick=()=>{const h=$('ftHelp').hidden=!$('ftHelp').hidden;$('ftHelpGo').setAttribute('aria-expanded',!h);$('ftHelpGo').classList.toggle('on',!h)};
for(const[id,k]of[['myCall','call'],['myGrid','grid']]){$(id).value=me[k];$(id).oninput=()=>{me[k]=$(id).value.trim().toUpperCase().slice(0,k==='grid'?4:11);store('ft8me',me);estimate();if(k==='grid'){zeigBaender();netzFeld()}if(ft.on||rep)stopFt('Eigene Daten geändert, Senden gestoppt.')};$(id).onchange=()=>$(id).value=me[k]}
/* Locator aus dem Standort. Gespeichert wird nur das vierstellige Feld, nicht die Koordinaten. */
const locator=(lat,lon)=>{const x=Math.min(359.999,Math.max(0,lon+180)),y=Math.min(179.999,Math.max(0,lat+90)),L=n=>String.fromCharCode(65+n);return L(Math.floor(x/20))+L(Math.floor(y/10))+Math.floor(x%20/2)+Math.floor(y%10)};
$('gridGo').onclick=()=>{const b=$('gridGo'),say=t=>$('gridInfo').textContent=t;if(!navigator.geolocation)return say('Dieser Browser kann den Standort nicht ermitteln.');b.disabled=true;say('Standort wird ermittelt …');
  navigator.geolocation.getCurrentPosition(p=>{b.disabled=false;const g=locator(p.coords.latitude,p.coords.longitude);if(g===me.grid)return say('Dein Feld '+g+' stimmt schon.');$('myGrid').value=g;$('myGrid').oninput();say('Dein Feld ist '+g+'.')},
    e=>{b.disabled=false;say(e.code===1?'Der Standort ist nicht freigegeben. Erlaube ihn in Chrome für diese Seite und in den macOS-Einstellungen unter „Datenschutz & Sicherheit“, „Ortungsdienste“ für Google Chrome.':'Der Standort war nicht zu ermitteln. Prüfe, ob WLAN und Ortungsdienste an sind, oder trag das Feld von Hand ein.')},{timeout:15000,maximumAge:600000})};
const setTxf=v=>{v=Math.round(v);if(v>=200&&v<=2800){ft.txf=v;drawFt()}};
$('ftTxf').onchange=()=>{setTxf(+$('ftTxf').value);$('ftTxf').value=ft.txf};
$('wfFall').onclick=e=>{const r=$('wfFall').getBoundingClientRect();if(keyed)return;setTxf(toneAt((e.clientX-r.left)/r.width)-bw(ft.mode)/2)};

/*@@gemeinsam/pegelautomatik.js@@*/
$('armF').onchange=()=>{$('arm').checked=$('armF').checked;if(!$('arm').checked)swStop('Messung gestoppt, Senden ist nicht mehr freigegeben.');$('arm').onchange();ft.info='';drawFt()};
function hbSend(text,o){ // Heartbeats liegen nach Absprache zwischen 500 und 1000 Hz: dort eine freie Stelle suchen
  const b=bw(ft.mode),busy=msgs.filter(m=>clk()-m.t<90000).map(m=>m.f),free=[];for(let f=520;f+b<=980;f+=10)if(busy.every(x=>x>f+b+10||x+50<f-10))free.push(f);
  const inside=ft.txf>=500&&ft.txf+b<=1000;return sendText(text,{...o,f:inside?ft.txf:free.length?free[Math.floor(Math.random()*free.length)]:520+Math.floor(Math.random()*40)*10})}
/* Wiederholen: beginnt nur per Klick, endet bei Antwort, Stopp, Bandwechsel, fehlender Freigabe oder nach 60 Minuten */
const cqSend=()=>sendText($('jsCqT').value+' '+me.grid,{rep:true});
function repeat(kind){const go=kind==='cq'?cqSend:()=>hbSend('@HB HEARTBEAT '+me.grid,{rep:true}),min=+$(kind==='cq'?'jsCqR':'jsHbR').value;rep=null;if(!go())return;if(min)rep={go,kind,gap:min*60000,at:clk()+min*60000,end:clk()+3600000}}
function repTick(now){if(!rep||ft.on||keyed)return;if(!$('arm').checked||!link||!wf||sw.on)return repEnd('Wiederholung beendet.');if(now>rep.end)return repEnd('Wiederholung nach 60 Minuten beendet.');
  const r=rep,s=Math.ceil((r.at-now)/1000);if(s>0){const t=(r.kind==='cq'?'Nächster CQ-Ruf':'Nächster Heartbeat')+` in ${s>90?Math.ceil(s/60)+' Minuten':s+' s'}`;if(ft.info!==t)say(t);return}
  r.at=now+r.gap;if(!r.go())rep=null}
function repEnd(t){if(!rep)return;rep=null;say(t)}
$('ftCq').onclick=()=>repeat('cq');$('jsHb').onclick=()=>repeat('hb');
/* Weitere Einstellungen, gemerkt in js8opt */
const OPT=['jsCqT','jsCqR','jsHbR','jsStat','jsGrp','jsNo','jsAck','jsBeep','jsNoHb','wakeOn','utcAuto'],opt=store('js8opt')||{};
for(const k of OPT){const e=$(k),c=e.type==='checkbox';if(k in opt)c?e.checked=opt[k]:e.value=opt[k];e.onchange=()=>{if(k==='jsGrp')e.value=words(e.value).map(g=>'@'+g.replace(/^@+/,'')).join(' ');if(k==='jsNo')e.value=words(e.value).join(' ');opt[k]=c?e.checked:e.value;store('js8opt',opt);if(k==='utcAuto')utcNext=0;if(k==='jsNoHb')$('ftRows').classList.toggle('nohb',e.checked);if(/R$/.test(k))repEnd('Wiederholung beendet.')}}
$('clkInfo').textContent=$('utcAuto').checked?'Abweichung von UTC wird gemessen …':'Abweichung von UTC nicht gemessen';
/* --- Übersicht über die Bänder und wer mich hört --- Bei JS8 ist weniger los als bei FT8, deshalb zählt die letzte Stunde. */
const FENSTER=60;
/*@@gemeinsam/baender.js@@*/
/*@@gemeinsam/pskreporter.js@@*/
/*@@gemeinsam/bandbetrieb.js@@*/
/*@@gemeinsam/wer-hoert-mich.js@@*/
$('jsForm').onsubmit=e=>{e.preventDefault();const t=full();if(!t)return say('Schreib zuerst einen Text.');if(sendText(t)){$('jsText').value='';estimate()}};
$('jsText').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('jsForm').requestSubmit()}};$('jsText').oninput=estimate;
$('jsTo').oninput=()=>{pick($('jsTo').value.trim().toUpperCase());estimate();drawFt()};$('jsTo').onchange=()=>setTo(ft.dx);
$('jsCmds').append(...[['Wie hörst du mich?','SNR?'],['Rapport geben',''],['Wo bist du?','GRID?'],['Mein Feld','GRID'],['Wen hörst du?','HEARING?'],['Bitte wiederholen','AGN?'],['Verstanden','RR'],['73, Tschüss','73']].map(([n,c])=>mk('button',{type:'button',textContent:n,title:c||'SNR',onclick:()=>{const h=heard.get(ft.dx);if(!c&&!h)return say(ft.dx+' wurde noch nicht empfangen, es gibt keinen Messwert.');sendText(ft.dx+' '+(c?c==='GRID'?'GRID '+me.grid:c:'SNR '+M.fmtR(h.snr)))}})));
$('jsMode').append(...Object.entries(SPEED).map(([k,n])=>mk('option',{value:k,textContent:`${n} (${C.MODES[k].P} s)`})));$('jsMode').value=ft.mode;$('jsMode').onchange=()=>{ft.mode=$('jsMode').value;store('js8mode',ft.mode);estimate();drawFt()};
$('jsInfo').value=store('js8info')||'';$('jsInfo').onchange=()=>store('js8info',$('jsInfo').value);$('jsLog').onclick=()=>logQso(ft.dx,false);
$('guideGo').onclick=()=>{const h=$('jsGuide').hidden=!$('jsGuide').hidden;$('guideGo').setAttribute('aria-expanded',!h);$('guideGo').classList.toggle('on',!h)};$('ftStop').onclick=()=>stopFt();
$('ftRows').classList.toggle('nohb',$('jsNoHb').checked);drawHeard();drawChat();$('ftOnlyCq').onchange=()=>$('ftRows').classList.toggle('only',$('ftOnlyCq').checked);
leistung($('pwF'));$('mAlc').append(MTR.RM4.el);$('mPo').append(MTR.RM5.el,MTR.RM6.el);
/*@@gemeinsam/tonausgang.js@@*/
/*@@gemeinsam/schnellwahl.js@@*/
/*@@gemeinsam/swr-messung.js@@*/
/* --- Erklärungen zum Anklicken --- */
const TIPS=[
 [$('wakeOn').parentElement,'Wach halten','Bildschirm und Computer gehen nicht in den Ruhezustand, solange der Empfang läuft und diese Seite sichtbar ist.'],
 [$('utcAuto').parentElement,'Uhr','JS8 braucht eine Uhr, die auf etwa eine Sekunde stimmt. Die App fragt beim Öffnen und beim Empfang danach stündlich die genaue Uhrzeit ab, online beim Server dieser Seite, am eigenen Computer bei time.akamai.com. Ausgeglichen wird nur die Uhr der App, die Uhr des Computers bleibt, wie sie ist.'],
 [$('ftBand').parentElement,'Band','Stellt das Funkgerät auf die übliche JS8-Frequenz dieses Bands und auf DATA-U. Tagsüber gehen meist 20 bis 10 m gut, abends und nachts eher 80 bis 30 m. Steht das Gerät woanders, stellt die App es vor dem Senden darauf zurück.',1],
 [$('wfTip'),'Wasserfall','Klick in den Wasserfall legt den Sendeton fest (rot). Klick auf ein Rufzeichen öffnet das Gespräch: Grün sendet gerade oder hat eben gesendet, Blass war in den letzten 10 Minuten zu hören, Rot ruft dich. Ein „?“ ist JS8, das zu schwach oder gestört ist. Orange ist FT8 oder FT4, das kann diese App nicht lesen.'],
 [$('wfCon').parentElement,'Kontrast','Höher macht schwache Signale im Wasserfall deutlicher. Auf den Empfang hat das keinen Einfluss.',1],
 [$('ftRowsBand').parentElement,'Nachrichten','Alles, was gerade zu hören ist. Neueste oben, UTC-Zeit. dB: Signalstärke. Hz: Tonhöhe im Wasserfall. Dahinter Land und Sendegeschwindigkeit. Grün sind CQ-Rufe, Rot ist an dich gerichtet, Blau hast du selbst gesendet. Grau sind Heartbeats. Lange Texte wachsen mit jedem Durchgang, „…“ heißt: Es kommt noch etwas oder ein Teil fehlt. Ein Klick öffnet das Gespräch mit der Station.'],
 [$('jsHeardN').parentElement,'Stationen','Wen du auf diesem Band gehört hast, zuletzt gehörte oben. Die Entfernung steht dabei, sobald die Station ihr Feld gesendet hat. Am Ende steht, wie schnell sie zuletzt gesendet hat. Antworte am besten genauso schnell. „neu“ heißt: Sie hat dir geschrieben, während ein anderes Gespräch offen war.'],
 [document.querySelector('label[for=myGrid]'),'Mein Feld','Dein Standort als vierstelliger Locator, zum Beispiel JO62 für Berlin. Das Symbol daneben ermittelt ihn über den Standort deines Computers. Er wird beim Anrufen mitgesendet.',1],
 [$('armF').parentElement,'Senden freigeben','Ohne dieses Häkchen sendet die App nie. Häkchen weg stoppt eine laufende Sendung sofort. Bei jedem Bandwechsel geht es von selbst aus.'],
 [$('ftCq').parentElement,'Rufen','CQ sucht jemanden zum Funken. Der Heartbeat ist nur ein Lebenszeichen: Andere Stationen melden oft automatisch zurück, wie stark sie dich hören. Beides wird einmal gesendet. Unter „Weitere JS8-Einstellungen“ kannst du es wiederholen lassen.'],
 [$('jsMode').parentElement,'Geschwindigkeit','Gilt für dein Senden. Normal ist üblich. Schnell und Turbo brauchen ein stärkeres Signal, Langsam kommt auch bei sehr schwachem Signal durch.',1],
 [$('jsAuto').parentElement,'Automatisch antworten','Beantwortet nur Fragen, die direkt an dich gehen: Rapport, Feld, wen du hörst, Info-Text, Status, Wiederholung und Empfangsbestätigung für MSG. Dafür muss „Senden freigeben“ gesetzt sein. Bleib dabei am Gerät.'],
 [$('jsCqR').parentElement,'CQ wiederholen','Beginnt, wenn du „CQ rufen“ drückst. Es endet, sobald dir jemand antwortet, du stoppst oder das Band wechselst, spätestens nach 60 Minuten. Bleib dabei am Gerät.',1],
 [$('jsHbR').parentElement,'Heartbeat wiederholen','Beginnt, wenn du „Heartbeat“ drückst, und endet wie beim CQ. Empfangsberichte auf den Heartbeat beenden es nicht.',1],
 [$('jsGrp').parentElement,'Meine Gruppen','Rundrufe an eine Gruppe beginnen mit @, zum Beispiel @DL. Nachrichten an deine Gruppen werden rot markiert. Automatisch beantwortet werden sie nicht.',1],
 [$('ftTxf').parentElement,'Tonhöhe','Deine Position im Wasserfall. Such dir eine freie Lücke, am einfachsten per Klick in den Wasserfall.',1],
 [$('ftLvl').parentElement,'Tonpegel','Wie laut der JS8-Ton ins Funkgerät geht. Zu leise: wenig Leistung. Zu laut: verzerrtes Signal, das andere stört.',1],
 [$('ftAuto').parentElement,'Automatisch einpegeln','Stellt den Tonpegel während deiner normalen Sendungen anhand von Leistung und ALC ein und merkt ihn sich je Band. Verschiebst du den Regler von Hand, schaltet sich die Automatik aus.'],
 [MTR.RM4.el.firstChild,'ALC','Die Übersteuerungsbremse des Funkgeräts. Bei JS8 soll sie kaum ausschlagen, sonst ist der Ton zu laut.'],
 [$('pwF').querySelector('label'),'Sendeleistung','Die Obergrenze in Watt. JS8 sendet 13 Sekunden am Stück, deshalb lieber moderat. Oft reichen wenige Watt.',1],
 [MTR.RM5.el.firstChild,'Sendet','Zeigt, ob wirklich Leistung aus dem Funkgerät kommt. Bleibt der Balken beim Senden leer, prüfe „Senden an“. Wie viel Watt es höchstens sind, legst du mit dem Regler Sendeleistung fest.'],
 [MTR.RM6.el.firstChild,'SWR','Wie gut die Antenne passt: 1,0 ist ideal, bis 2 gut, über 3 solltest du nicht senden. Der Wert ist ungefähr umgerechnet, genau ist die Anzeige am Funkgerät. Meldet das Gerät ein zu hohes SWR, stoppt die App das Senden.'],
 [$('wfDev').parentElement,'Empfang von','Hier muss das „USB Audio Device“ stehen, das ist der Ton aus dem Funkgerät.',1],
 [$('ftOut').parentElement,'Senden an','Auch hier gehört das „USB Audio Device“ hin. Sonst kommt der JS8-Ton aus den Lautsprechern statt ins Funkgerät.',1],
 [$('qSsb').parentElement.previousElementSibling,'Schnellwahl','SSB und JS8 stellen Frequenz und Betriebsart passend zum Band ein. „Stand vor JS8“ holt die Einstellungen zurück, die vor JS8 galten.'],
 [$('swHead'),'SWR-Messreihe','Sendet an vielen Stellen im Band einen kurzen Ton mit der gewählten kleinen Leistung und zeichnet daraus die SWR-Kurve deiner Antenne. Das wird wirklich ausgesendet: Hör vorher, ob das Band frei ist, und nenne dein Rufzeichen. Danach stellt die App Frequenz, Betriebsart und Leistung zurück. Die Werte sind ungefähr, die Lage des besten Punkts ist aussagekräftiger als die genaue Zahl.'],
 [$('ftCount').parentElement,'Log','Ein QSO landet hier von selbst, sobald ihr euch geschrieben habt und einer 73 oder SK sendet. Sonst nimm „QSO ins Log“. Die Einträge bleiben in diesem Browser gespeichert. Mit ADIF nimmst du sie in andere Logprogramme mit.']];
let tipBtn=null;const tip=$('tip'),hideTip=()=>{if(tipBtn){tipBtn.setAttribute('aria-expanded','false');tipBtn=null;tip.hidden=true}};
for(const[el,name,text,inText]of TIPS){const b=mk('button',{type:'button',className:'q',textContent:'?'});b.setAttribute('aria-label','Erklärung: '+name);b.setAttribute('aria-expanded','false');
  b.onclick=e=>{e.preventDefault();e.stopPropagation();if(tipBtn===b)return hideTip();hideTip();tipBtn=b;b.setAttribute('aria-expanded','true');tip.replaceChildren(mk('b',{textContent:name}),typeof text==='function'?text():text);tip.hidden=false;
    const q=b.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight,x=Math.max(12,Math.min(document.documentElement.clientWidth-w-12,q.left-20)),below=q.bottom+8+h<innerHeight||q.top<h+16;tip.style.left=x+scrollX+'px';tip.style.top=(below?q.bottom+8:q.top-h-8)+scrollY+'px'};
  if(inText)[...el.childNodes].find(n=>n.nodeType===3&&n.data.trim()).after(b);else el.append(b)}
addEventListener('click',e=>{if(!tip.contains(e.target))hideTip()});addEventListener('keydown',e=>{if(e.key==='Escape'&&tipBtn){const b=tipBtn;hideTip();b.focus()}});
if(location.protocol==='file:')note('Bitte öffne die App unter „johannesosterberg.github.io/WebCATJS8“ oder starte sie mit „WebCATJS8 starten.command“. Nur dann merkt sich Chrome die Mikrofon-Erlaubnis, die auch für den Tonausgang nötig ist.');
S.push(drawFt);drawLog();netzStart();drawFt();draw();
rigPlan();if(rigInfo(store('rig')))keepRig(store('rig'));else if(store('rig')!=='FTX-1')keepRig(OFFEN);else $('rigSel').value='FTX-1';
L10N.start();
