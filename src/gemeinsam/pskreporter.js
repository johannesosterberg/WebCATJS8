/* ---------- Verbindung zu PSK Reporter ----------
   Empfangsmeldungen von Stationen aus aller Welt, live über MQTT 3.1.1 auf WebSocket, nur lesend. Verbunden wird erst, wenn ein Haken gesetzt ist, und immer nur einmal für alles:
   - „Was ist auf den Bändern los?“ abonniert die Betriebsart der App im eigenen Feld und den acht Nachbarfeldern. Übertragen wird das Feld.
   - „Wer hört mich?“ abonniert Meldungen über das eigene Rufzeichen. Übertragen wird das Rufzeichen, auch in der Kennung der Verbindung als Kontakt für den Betreiber.
   Nutzungsregeln: https://mqtt.pskreporter.info/ (nur Nötiges abonnieren, Programmname und möglichst Rufzeichen angeben, langsam neu verbinden, Quelle nennen). */
const NETZ='wss://mqtt.pskreporter.info:1886/mqtt',netz={ws:null,da:false,feld:'',ruf:'',seit:0,pause:5,uhr:0,zuletzt:0,daten:0,min:new Map()};
const mqStr=s=>{const b=new TextEncoder().encode(s);return[b.length>>8,b.length&255,...b]},mqPaket=(t,b)=>{const l=[];let n=b.length;do{l.push(n>127?n&127|128:n);n>>=7}while(n);return new Uint8Array([t,...l,...b])};
const nachbarn=g=>{const[a,b]=ctr(g),L=new Set();for(const y of[0,-1,1])for(const x of[0,-2,2])L.add(locator(Math.max(-89.5,Math.min(89.5,a+y)),(b+x+540)%360-180));return[...L]};
const RUFZ=/^(?=.*\d)(?=.*[A-Z])[A-Z\d/]{3,11}$/;
function netzText(t){for(const k of['nb','hm'])if($(k+'Live').checked)$(k+'Info').textContent=t}
/* Haken, Feld oder Rufzeichen geändert: sofort mit den neuen Wünschen verbinden */
function netzNeu(){netz.pause=5;netzAuf()}
function netzAuf(){clearTimeout(netz.uhr);netzZu();const nb=$('nbLive').checked&&ctr(me.grid),hm=$('hmLive').checked&&RUFZ.test(me.call);if(!nb&&!hm)return;
  const g=nb?me.grid:'',L=nb?nachbarn(g):[];if(g!==netz.feld){netz.min.clear();netz.seit=0}else if(Date.now()-netz.daten>FENSTER*6e3)netz.seit=0;netz.feld=g;netz.ruf=hm?me.call:'';netzText('Verbinde mit PSK Reporter …');
  const themen=[...L.map(f=>`pskr/filter/v2/+/${APP}/+/+/+/`+f+'/#'),...(hm?[`pskr/filter/v2/+/${APP}/`+me.call.replace(/\//g,'.')+'/#']:[])],nah=new Set(L);
  let ws,rest=new Uint8Array(0);try{ws=new WebSocket(NETZ,'mqtt')}catch{return netzWieder()}
  netz.ws=ws;netz.zuletzt=Date.now();ws.binaryType='arraybuffer';ws.onopen=()=>ws.send(mqPaket(0x10,[...mqStr('MQTT'),4,2,0,60,...mqStr([PROG,...(hm?[me.call.replace(/\//g,'.')]:[]),Math.random().toString(36).slice(2,10)].join('-'))]));
  ws.onclose=()=>{if(netz.ws===ws)netzWieder()};
  ws.onmessage=e=>{if(netz.ws!==ws)return;netz.zuletzt=Date.now();const a=new Uint8Array(e.data),z=new Uint8Array(rest.length+a.length);z.set(rest);z.set(a,rest.length);rest=z;
    for(;;){let i=1,l=0,s=0,x;do{if(i>=rest.length)return;x=rest[i++];l+=(x&127)<<s;s+=7}while(x&128&&s<28);if(rest.length<i+l)return;const typ=rest[0]>>4,qos=rest[0]>>1&3,p=rest.subarray(i,i+l);rest=rest.slice(i+l);
      if(typ===2){if(p[1])return ws.close();ws.send(mqPaket(0x82,[0,1,...themen.flatMap(t=>[...mqStr(t),0])]))}
      else if(typ===9){if(p.subarray(2).every(c=>c>2))return ws.close();netz.pause=5;netz.da=true;if(nb)netz.seit||=clk();zeigBetrieb();zeigHoerer()}
      else if(typ===3)try{const j=JSON.parse(new TextDecoder().decode(p.subarray(2+(p[0]<<8|p[1])+(qos?2:0))));if(nah.has(String(j.rl).slice(0,4).toUpperCase())){netz.daten=netz.zuletzt;netzMeldung(j)}if(hm&&j.sc===netz.ruf)gehoertVon(j)}catch{}}}}
function netzZu(){const w=netz.ws;netz.ws=null;netz.da=false;if(w){w.onclose=null;if(w.readyState===1)w.send(new Uint8Array([0xE0,0]));w.close()}}
/* Nach einem Abbruch erst nach 5 Sekunden neu versuchen, dann jedes Mal doppelt so lange warten, höchstens zwei Minuten. */
function netzWieder(){netzZu();netzText('Keine Verbindung zu PSK Reporter. Nächster Versuch in {} Sekunden.'.replace('{}',netz.pause));netz.uhr=setTimeout(netzAuf,netz.pause*1000);netz.pause=Math.min(120,netz.pause*2)}
/* Lebenszeichen. Kommt zwei Minuten lang nichts zurück, etwa nach dem Ruhezustand, wird neu verbunden. */
setInterval(()=>{const w=netz.ws;if(!w)return;if(Date.now()-netz.zuletzt>12e4)return netzWieder();if(w.readyState===1)w.send(new Uint8Array([0xC0,0]))},45000);
