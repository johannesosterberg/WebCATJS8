/* ---------- Zeitabgleich ----------
   FT8 und JS8 brauchen eine Uhr, die auf etwa eine halbe Sekunde stimmt. Stellen kann ein Browser die Computeruhr nicht, die App rechnet den Fehler aber heraus (clkOff in cat-befehle.js).
   - Nach UTC: Ein Browser darf kein NTP, aber jeder Webserver schickt seine Uhrzeit mit (Antwortkopf „Date“), auf ganze Sekunden. Die App fragt deshalb genau um den erwarteten
     Sekundenwechsel herum und halbiert so mit jeder Anfrage den Spielraum. Nach etwa sechs Anfragen bleiben wenige Hundertstel.
     Online fragt sie beim Empfang von selbst nur die eigene Seite. Vom eigenen Computer gestartet hätte die dieselbe Uhr, dort geht es nur auf Knopfdruck, über time.akamai.com.
   - Nach den Stationen: Ohne Internet vergleicht sie mit den empfangenen Stationen, deren Uhren meist stimmen.
   Jede App liefert zeitNeu(d): eigene Zeitmarken um d ms verschieben und alte Messwerte vergessen. */
const LOKAL=/^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|)$/.test(location.hostname),UTCQ=LOKAL?'https://time.akamai.com/':'./';
let clkWant=null,dtNow=0,nachSt=false,utcJob=false,utcNext=0;const sek=ms=>(ms<0?'−':'+')+(Math.abs(ms)/1000).toFixed(1).replace('.',',')+' s';
function setClk(ms){if(ft.on||keyed||sw.on){clkWant=ms;return}clkWant=null;const d=ms-clkOff;if(!d)return;clkOff=ms;
  if(base!==null)base+=d;if(wf)wf.since+=d;releasedAt+=d;al.t+=d;for(const k in hold)hold[k]+=d;zeitNeu(d)}
/* Ergebnis: off = UTC minus Computeruhr in ms, um = Unsicherheit in ms */
async function utcMess(){let lo=-1e15,hi=1e15,rt=1e9,falsch=0;const P=()=>performance.now();
  for(let i=0;i<14&&hi-lo>Math.max(60,rt*1.5);i++){
    if(i){const m=(lo+hi)/2,t=Math.ceil((P()+5+rt/2+m)/1000)*1000-m-rt/2;await sleep(t-P())}
    const a=P(),r=await fetch(UTCQ,{method:'HEAD',cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(5000)}),b=P(),d=Date.parse(r.headers.get('date'));if(!(d>0))throw new Error('ohne Uhrzeit');
    rt=Math.min(rt,b-a);const l=d-b,h=d+1000-a;if(l>=hi||h<=lo){if(++falsch>2)throw new Error('Uhrzeiten passen nicht zusammen');lo=l;hi=h}else{lo=Math.max(lo,l);hi=Math.min(hi,h)}}
  if(hi-lo>500)throw new Error('zu ungenau');return{off:(lo+hi)/2+P()-Date.now(),um:(hi-lo)/2}}
async function utcSync(auto){if(utcJob)return;utcJob=true;const I=$('clkInfo'),B=$('utcGo'),alt=I.textContent;B.disabled=true;if(!auto)I.textContent='UTC wird geprüft …';
  try{const r=await utcMess(),T=Math.max(100,2*r.um),ms=Math.abs(r.off)<T?0:Math.abs(r.off-clkOff)<T?clkOff:Math.round(r.off);if(auto&&nachSt)return;nachSt=false;utcNext=performance.now()+18e5;setClk(ms);
    I.textContent=ms?'Uhr nach UTC ausgeglichen ('+sek(ms)+')':'Uhr stimmt mit UTC';I.title=`Geprüft um ${utc(Date.now()+ms)} UTC, genau auf etwa ${Math.max(.01,r.um/1000).toFixed(2).replace('.',',')} s`}
  catch(e){utcNext=performance.now()+12e4;console.info('Zeitabgleich:',e.message);if(auto)I.textContent=alt;else{I.textContent='UTC nicht erreichbar';I.title='Ohne Internet vergleicht die App die Uhr mit den empfangenen Stationen.'}}
  finally{utcJob=false;B.disabled=false}}
$('utcGo').onclick=()=>utcSync(false);$('utcGo').title=LOKAL?'Fragt die genaue Uhrzeit bei time.akamai.com ab und gleicht die Uhr der App aus.':'Vergleicht die Uhr dieses Computers mit der Uhrzeit des Webservers und gleicht die Uhr der App aus.';
/* md: mittlerer Zeitversatz der empfangenen Stationen in s, oder null. Positiv heißt: Diese Uhr geht vor. */
function clkWarn(md){dtNow=md||0;$('clkFix').hidden=md===null;$('ftClock').textContent=md===null?'':`Die Uhr dieses Computers geht gegenüber den Stationen etwa ${Math.abs(md).toFixed(1).replace('.',',')} s ${md>0?'vor':'nach'}.`}
$('clkFix').onclick=()=>{nachSt=true;setClk(Math.round(clkOff-dtNow*1000));clkWarn(null);$('clkInfo').textContent='Uhr ausgeglichen ('+sek(clkWant??clkOff)+')';$('clkInfo').title='Gilt bis zum Neuladen der Seite'};
setInterval(()=>{if(clkWant!==null)setClk(clkWant);else if(!LOKAL&&wf&&!nachSt&&!ft.on&&!keyed&&performance.now()>utcNext)utcSync(true)},1000);
