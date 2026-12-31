/* ---------- Zeitabgleich ----------
   FT8 und JS8 brauchen eine Uhr, die auf etwa eine halbe Sekunde stimmt. Stellen kann ein Browser die Computeruhr nicht, die App rechnet den Fehler aber heraus (clkOff in cat-befehle.js).
   - Nach UTC: Ein Browser darf kein NTP, aber jeder Webserver schickt seine Uhrzeit mit (Antwortkopf „Date“), auf ganze Sekunden. Die App fragt deshalb genau um den erwarteten
     Sekundenwechsel herum und halbiert so mit jeder Anfrage den Spielraum. Nach etwa sechs Anfragen bleiben wenige Hundertstel.
     Online fragt sie nur die eigene Seite. Vom eigenen Computer gestartet hätte die dieselbe Uhr, dort fragt sie time.akamai.com.
     Von selbst geschieht das beim Öffnen, beim Empfang danach stündlich, und sofort, wenn die Computeruhr springt, etwa nach dem Ruhezustand. Abschaltbar mit utcAuto.
   - Nach den Stationen: Ohne Internet vergleicht sie mit den empfangenen Stationen, deren Uhren meist stimmen.
   Jede App liefert zeitNeu(d): eigene Zeitmarken um d ms verschieben und alte Messwerte vergessen. */
const LOKAL=/^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|)$/.test(location.hostname),UTCQ=LOKAL?'https://time.akamai.com/':'./';
let clkWant=null,dtNow=0,nachSt=false,utcJob=false,utcNext=0,uhrStand=Date.now()-performance.now();const sek=ms=>(ms<0?'−':'+')+(Math.abs(ms)/1000).toFixed(1).replace('.',',')+' s';
function setClk(ms){if(ft.on||keyed||sw.on){clkWant=ms;return}clkWant=null;const d=ms-clkOff;if(!d)return;clkOff=ms;
  if(base!==null)base+=d;if(wf)wf.since+=d;releasedAt+=d;al.t+=d;for(const k in hold)hold[k]+=d;zeitNeu(d)}
/* Ergebnis: off = UTC minus Computeruhr in ms, um = Unsicherheit in ms */
async function utcMess(){let lo=-1e15,hi=1e15,rt=1e9,falsch=0;const P=()=>performance.now();
  for(let i=0;i<14&&hi-lo>Math.max(60,rt*1.5);i++){
    if(i){const m=(lo+hi)/2,t=Math.ceil((P()+5+rt/2+m)/1000)*1000-m-rt/2;await sleep(t-P())}
    const a=P(),r=await fetch(UTCQ,{method:'HEAD',cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(5000)}),b=P(),d=Date.parse(r.headers.get('date'));if(!(d>0))throw new Error('ohne Uhrzeit');
    rt=Math.min(rt,b-a);const l=d-b,h=d+1000-a;if(l>=hi||h<=lo){if(++falsch>2)throw new Error('Uhrzeiten passen nicht zusammen');lo=l;hi=h}else{lo=Math.max(lo,l);hi=Math.min(hi,h)}}
  if(hi-lo>500)throw new Error('zu ungenau');return{off:(lo+hi)/2+P()-Date.now(),um:(hi-lo)/2}}
/* Bleibt dauerhaft stehen: wie weit die Uhr dieses Computers bei der letzten Messung neben UTC lag. off = UTC minus Computeruhr, also positiv, wenn sie nachgeht. */
const sek2=ms=>(Math.abs(ms)/1000).toFixed(2).replace('.',',')+' s',abw=(r,ms)=>(Math.abs(r.off)<5?'Computeruhr stimmt genau':`Computeruhr geht ${sek2(r.off)} ${r.off<0?'vor':'nach'}`)+` (±${sek2(Math.max(10,r.um))})`+(ms?', ausgeglichen':'');
/* Der letzte gültige Stand wird gemerkt und kommt nach einer erfolglosen Abfrage zurück. */
let uhrLetzt=null,uhrNr=0;function zeigUhr(t,ti,gilt){const I=$('clkInfo');I.textContent=t;I.title=ti;if(gilt)uhrLetzt=[t,ti];return++uhrNr}
async function utcSync(auto){if(utcJob)return;utcJob=true;const B=$('utcGo');B.disabled=true;if(!auto)zeigUhr('UTC wird geprüft …','');
  try{const r=await utcMess(),T=Math.max(100,2*r.um),ms=Math.abs(r.off)<T?0:Math.abs(r.off-clkOff)<T?clkOff:Math.round(r.off);if(auto&&nachSt)return;nachSt=false;utcNext=performance.now()+36e5;uhrStand=Date.now()-performance.now();setClk(ms);
    zeigUhr(abw(r,ms),`Gemessen um ${utc(Date.now()+r.off)} UTC. `+(ms?'Die App rechnet die Abweichung heraus.':'So wenig stört nicht, die App rechnet erst ab etwa 0,1 s etwas heraus.'),true)}
  catch(e){utcNext=performance.now()+12e4;console.info('Zeitabgleich:',e.message);
    if(!auto||!uhrLetzt){const n=zeigUhr('Abweichung von UTC unbekannt, kein Internet','Ohne Internet vergleicht die App die Uhr mit den empfangenen Stationen.');if(uhrLetzt)setTimeout(()=>{if(uhrNr===n)zeigUhr(...uhrLetzt)},4000)}}
  finally{utcJob=false;B.disabled=false}}
$('utcGo').onclick=()=>utcSync(false);$('utcGo').title=LOKAL?'Fragt die genaue Uhrzeit bei time.akamai.com ab und gleicht die Uhr der App aus.':'Vergleicht die Uhr dieses Computers mit der Uhrzeit des Webservers und gleicht die Uhr der App aus.';
/* md: mittlerer Zeitversatz der empfangenen Stationen in s, oder null. Positiv heißt: Diese Uhr geht vor. */
function clkWarn(md){dtNow=md||0;$('clkFix').hidden=md===null;$('clkInfo').hidden=md!==null;$('ftClock').textContent=md===null?'':`Laut Stationen etwa ${Math.abs(md).toFixed(1).replace('.',',')} s ${md>0?'vor':'nach'}`;$('ftClock').title=md===null?'':'So weit geht die Uhr dieses Computers gegenüber den empfangenen Stationen falsch.'}
$('clkFix').onclick=()=>{nachSt=true;setClk(Math.round(clkOff-dtNow*1000));clkWarn(null);zeigUhr('Uhr ausgeglichen ('+sek(clkWant??clkOff)+')','Gilt bis zum Neuladen der Seite',true)};
/* Weicht die Computeruhr plötzlich von der laufenden Zeit ab, wurde sie gestellt oder der Computer hat geschlafen. Der alte Ausgleich gilt dann nicht mehr. */
setInterval(()=>{const u=Date.now()-performance.now(),an=$('utcAuto').checked;if(Math.abs(u-uhrStand)>250){uhrStand=u;if(an){nachSt=false;utcNext=0}}
  if(clkWant!==null)setClk(clkWant);else if(an&&(wf||!utcNext)&&!nachSt&&!ft.on&&!keyed&&!sw.on&&performance.now()>utcNext)utcSync(true)},1000);
