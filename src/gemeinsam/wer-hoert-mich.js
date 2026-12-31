/* ---------- Wer hört mich? ----------
   Stationen, die das eigene Signal empfangen und an PSK Reporter gemeldet haben, je Station und Band die letzte Meldung, 24 Stunden lang gemerkt.
   Es kommen nur Meldungen an, solange der Haken gesetzt und die App offen ist. */
const hoerer=new Map((store(merk('hoerer'))||[]).map(e=>[e.c+' '+e.b,e]));
function gehoertVon(j){const b=String(j.b).replace(/^(\d+)(c?m)$/,'$1 $2'),c=String(j.rc).toUpperCase();if(bandRang(b)>98||!/^[A-Z\d][A-Z\d/_.-]{2,19}$/.test(c))return;const t=Math.min(clk(),1000*(j.t_tx||j.t)||clk()),k=c+' '+b,g=String(j.rl||'').slice(0,4).toUpperCase();
  if(hoerer.get(k)?.t>=t)return;hoerer.delete(k);hoerer.set(k,{c,b,t,g:ctr(g)?g:'',db:Number.isFinite(j.rp)?j.rp:null,ruf:netz.ruf});for(const[k,e]of hoerer)if(clk()-e.t>TAG||hoerer.size>1000)hoerer.delete(k);store(merk('hoerer'),[...hoerer.values()]);zeigHoerer.g=''}
/* Neueste oben. Neu gezeichnet wird nur, wenn sich etwas geändert hat. */
function zeigHoerer(){const an=$('hmLive').checked,L=[...hoerer.values()].filter(e=>e.ruf===me.call&&clk()-e.t<TAG).sort((a,b)=>b.t-a.t).map(e=>({...e,r:e.c.replace(/[-_.].*$/,'')})),H=L.filter(e=>clk()-e.t<36e5),km=e=>+kmTxt(e.g)||(kmTxt(e.g)?50:-1),W=H.reduce((a,e)=>!a||km(e)>km(a)?e:a,null),n=new Set(H.map(e=>e.c)).size;
  if(!an)$('hmInfo').textContent=netz.ohneRuf&&!RUFZ.test(me.call)?'Trag zuerst unter „Mein Rufzeichen“ dein Rufzeichen ein.':'';else if(netz.da)$('hmInfo').textContent=n?(n===1?'In der letzten Stunde hat dich 1 Station gehört.':`In der letzten Stunde haben dich ${n} Stationen gehört.`)+(km(W)>0?` Am weitesten: ${W.c}, ${kmTxt(W.g)} km, auf ${W.b}.`:''):'Noch keine Meldung. Nach deiner Sendung dauert es meist ein bis fünf Minuten.';
  const g=[me.call,me.grid,L.length,L[0]?.t,H.length].join();if(g===zeigHoerer.g)return;zeigHoerer.g=g;
  $('hmRows').tBodies[0].replaceChildren(...L.slice(0,200).map(e=>mk('tr',{className:clk()-e.t>36e5?'alt':''},mk('td',{className:'ruf raw',textContent:e.c}),mk('td',{className:'land',textContent:landTxt(e.r),title:land(e.r)?landName(land(e.r)):''}),mk('td',{},feldLink(e.g)),mk('td',{className:'km',textContent:kmTxt(e.g),title:e.g}),mk('td',{textContent:e.b}),mk('td',{textContent:e.db===null?'':String(e.db).replace('-','−')}),mk('td',{textContent:utc(e.t)}))),
    ...(L.length?[]:[mk('tr',{},mk('td',{colSpan:7,className:'leer',textContent:'Noch hat dich niemand gemeldet.'}))]))}
$('hmLive').onchange=()=>{const an=$('hmLive').checked,ok=!an||RUFZ.test(me.call);if(!ok)$('hmLive').checked=false;store(merk('hm'),an&&ok);netz.ohneRuf=!ok;netzNeu();zeigHoerer()};
/* Neues Rufzeichen: erst umziehen, wenn die Eingabe fertig ist, nicht bei jedem Buchstaben. */
$('myCall').addEventListener('change',()=>{if($('hmLive').checked&&me.call!==netz.ruf)netzNeu();zeigHoerer()});
/* Gemerkte Haken wieder setzen und alles zum ersten Mal zeichnen, ruft die App am Ende auf. */
function netzStart(){zeigBaender(true);$('nbLive').checked=!!store(merk('netz'))&&!!ctr(me.grid);$('hmLive').checked=!!store(merk('hm'))&&RUFZ.test(me.call);netzNeu();zeigBetrieb();zeigHoerer()}
