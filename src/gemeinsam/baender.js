/* ---------- Wer ist auf welchem Band? ----------
   Merkt sich zu jedem Rufzeichen, auf welchen Bändern es zuletzt zu hören war, auch über Bandwechsel und Neuladen hinweg, 24 Stunden lang.
   Gezählt wird nur, was die App selbst dekodiert hat. Das zuletzt gehörte Rufzeichen steht am Ende von gehoert und oben in der Liste.
   Die App liefert APP (Betriebsart), DIAL, bandNow, qsos und tuneBand() und ruft für jede gelesene Station merkBand() auf. */
const merk=k=>APP.toLowerCase()+k; // Namen im Speicher des Browsers, zum Beispiel ft8baender
const TAG=864e5,gehoert=new Map((store(merk('baender'))||[]).map(([c,g,b])=>[c,{g,b}])),bandRang=b=>{const i=DIAL.findIndex(x=>x[0]===b);return i<0?99:i};
let baenderNeu=false;
/* c: Rufzeichen, g: Feld oder leer, t: Zeit in ms, snr: Signalstärke in dB */
function merkBand(c,g,t,snr){if(!bandNow||c===me.call||!/^(?=.*\d)(?=.*[A-Z])[A-Z\d/]{3,11}$/.test(c))return;
  const e=gehoert.get(c)||{g:'',b:{}};e.g=g||e.g;e.b[bandNow]=[t,snr];gehoert.delete(c);gehoert.set(c,e);baenderNeu=true}
function sichereBaender(){baenderNeu=false;const alt=clk()-TAG;for(const[c,e]of gehoert){for(const b in e.b)if(e.b[b][0]<alt)delete e.b[b];if(!Object.keys(e.b).length||gehoert.size>2000)gehoert.delete(c)}
  store(merk('baender'),[...gehoert].map(([c,e])=>[c,e.g,e.b]))}
/* Solange die Maus über der Liste steht oder ein Knopf darin angewählt ist, bleibt sie stehen, sonst rutscht einem das Ziel unter dem Zeiger weg. */
function zeigBaender(sofort){const T=$('bdRows');if(!sofort&&(T.matches(':hover')||T.querySelector(':focus-visible')))return;
  const q=$('bdSuche').value.trim().toUpperCase(),w=$('bdBand').value,jetzt=clk(),anzahl={};for(const e of gehoert.values())for(const b in e.b)anzahl[b]=(anzahl[b]||0)+1;
  if(document.activeElement!==$('bdBand')){const L=Object.keys(anzahl).sort((a,b)=>bandRang(a)-bandRang(b));if(w&&!anzahl[w])L.push(w);$('bdBand').replaceChildren(mk('option',{value:'',textContent:'alle Bänder'}),...L.map(b=>mk('option',{value:b,textContent:`${b} (${anzahl[b]||0})`})));$('bdBand').value=w}
  const L=[...gehoert].reverse().filter(([c,e])=>c.includes(q)&&(!w||e.b[w])),log=new Set(qsos.map(x=>x.call+' '+bandOf(x.f)));
  $('bdRows').tBodies[0].replaceChildren(...L.slice(0,150).map(([c,e])=>mk('tr',{},mk('td',{className:'ruf raw',textContent:c}),mk('td',{className:'land',textContent:landTxt(c),title:land(c)?landName(land(c)):''}),mk('td',{},feldLink(e.g)),mk('td',{className:'km',textContent:kmTxt(e.g),title:e.g}),
    mk('td',{},...Object.keys(e.b).sort((a,b)=>bandRang(a)-bandRang(b)).map(b=>{const[t,snr]=e.b[b],qso=log.has(c+' '+b.replace(' ','')),ziel=DIAL.find(x=>x[0]===b),da=b===bandNow;
      return mk('button',{type:'button',className:(da?'da ':'')+(jetzt-t>36e5?'alt':''),disabled:!ziel||da||sw.on,textContent:`${b} ${utc(t)}${qso?' ✓':''}`,title:`${String(snr).replace('-','−')} dB`+(qso?', QSO im Log':'')+(da?', dieses Band ist eingestellt':ziel?'. Klick wechselt auf '+b:''),onclick:()=>{if(sw.on)return;$('ftBand').value=ziel[1];tuneBand()}})})))),
    ...(L.length?[]:[mk('tr',{},mk('td',{colSpan:5,className:'leer',textContent:gehoert.size?'In den letzten 24 Stunden nicht gehört.':'Noch keine Station gehört.'}))]));
  $('bdPsk').disabled=!RUFZ.test(q)}
$('bdSuche').oninput=$('bdBand').onchange=()=>zeigBaender(true);$('bdRows').onmouseleave=()=>zeigBaender();
setInterval(()=>{if(baenderNeu){sichereBaender();zeigBaender()}},3000);addEventListener('pagehide',()=>{if(baenderNeu)sichereBaender()});
/* Erst der Klick ruft die fremde Seite auf. Übergeben wird nur das gesuchte Rufzeichen. */
const pskKarte=c=>open('https://pskreporter.info/pskmap.html?preset&callsign='+encodeURIComponent(c)+'&txrx=tx&mode='+APP+'&timerange=3600','_blank','noopener,noreferrer');
$('bdPsk').onclick=()=>pskKarte($('bdSuche').value.trim().toUpperCase());$('hmKarte').onclick=()=>RUFZ.test(me.call)?pskKarte(me.call):$('hmInfo').textContent='Trag zuerst unter „Mein Rufzeichen“ dein Rufzeichen ein.';
