/* ---------- Was ist auf den Bändern los? ----------
   Links, was andere in der eigenen Gegend in den letzten Minuten auf jedem Band gehört haben (live, siehe pskreporter.js), rechts der eigene Empfang aus baender.js.
   FENSTER legt die App fest, in Minuten: kurz bei viel Betrieb, lang bei wenig. */
$('nbZeit').textContent=FENSTER===60?'Stationen, 1 Stunde':`Stationen, ${FENSTER} Minuten`;
/* Eine Meldung landet im Fach ihrer Minute. So altert das Bild von selbst, ohne dass jede Meldung einzeln aufgehoben wird. */
function netzMeldung(j){const b=String(j.b).replace(/^(\d+)(c?m)$/,'$1 $2');if(bandRang(b)>98||!/^[A-Z\d/]{3,11}$/.test(j.sc))return;const m=Math.floor(clk()/6e4);let f=netz.min.get(m);
  if(!f){netz.min.set(m,f={});for(const k of netz.min.keys())if(k<=m-FENSTER||k>m)netz.min.delete(k)}
  const e=f[b]||={sender:new Map(),hoerer:new Set()};e.sender.set(j.sc,String(j.sl||'').slice(0,4).toUpperCase());e.hoerer.add(j.rc)}
function netzStand(){const m=Math.floor(clk()/6e4),S={};for(const[k,f]of netz.min){const alter=m-k;if(alter<0||alter>=FENSTER)continue;
    for(const b in f){const e=S[b]||={alle:new Map(),neu:new Set(),alt:new Set(),hoerer:new Set()};for(const[c,g]of f[b].sender){e.alle.set(c,g);(alter<FENSTER/2?e.neu:e.alt).add(c)}for(const h of f[b].hoerer)e.hoerer.add(h)}}return S}
/* Die Zeilen stehen fest, es ändern sich nur ihre Inhalte. So bleibt jedes Band an seinem Platz. */
const nbZeile=new Map(DIAL.map(([b,f])=>{const Z={go:mk('button',{type:'button',textContent:b,onclick:()=>{if(sw.on)return;$('ftBand').value=f;tuneBand()}}),bar:mk('b'),n:mk('span',{className:'n'}),tr:mk('span',{className:'tr'}),weit:mk('td',{className:'weit'}),ich:mk('td',{className:'ich'})};
  $('nbRows').tBodies[0].append(Z.tr0=mk('tr',{},mk('td',{},Z.go),mk('td',{className:'st'},mk('div',{},mk('span',{className:'nbbar'},Z.bar),Z.n,Z.tr)),Z.weit,Z.ich));return[b,Z]}));
function zeigBetrieb(){const an=$('nbLive').checked&&netz.seit,S=an?netzStand():{},jetzt=clk(),max=Math.max(10,...Object.values(S).map(e=>e.alle.size)),reif=an&&jetzt-netz.seit>FENSTER*6e4,ich={},alle=new Set(),hoerer=new Set();
  for(const e of gehoert.values())for(const b in e.b){const i=ich[b]||={n:0,t:0},t=e.b[b][0];if(jetzt-t<36e5)i.n++;if(t>i.t)i.t=t}
  for(const[b,Z]of nbZeile){const e=S[b],n=e?e.alle.size:0,i=ich[b],da=b===bandNow;if(e){for(const c of e.alle.keys())alle.add(c);for(const h of e.hoerer)hoerer.add(h)}
    Z.tr0.className=da?'da':'';Z.go.disabled=da||sw.on;Z.go.title=da?'Dieses Band ist eingestellt.':'Klick wechselt auf '+b;
    Z.bar.style.width=n/max*100+'%';Z.n.textContent=an?n:'–';Z.n.title=n?`Empfänger: ${e.hoerer.size}`:'';
    const d=e?e.neu.size-e.alt.size:0,tr=!reif||Math.abs(d)<Math.max(4,.25*Math.max(e?.neu.size||0,e?.alt.size||0))?0:Math.sign(d);Z.tr.textContent=tr>0?'▲':tr<0?'▼':'';Z.tr.title=tr>0?`Wird mehr: in den letzten ${FENSTER/2} Minuten mehr Stationen als in den ${FENSTER/2} davor`:tr<0?`Wird weniger: in den letzten ${FENSTER/2} Minuten weniger Stationen als in den ${FENSTER/2} davor`:'';
    let w=-1,wc='',wt='';if(e)for(const[c,g]of e.alle){const t=kmTxt(g),k=t?+t||50:-1;if(k>w){w=k;wc=c;wt=t}}
    Z.weit.textContent=wc&&w>=0?`${wt} ${landTxt(wc)}`:'';Z.weit.title=wc&&w>=0?wc+(land(wc)?', '+landName(land(wc)):''):'';
    Z.ich.textContent=i?.n?`${i.n} · ${utc(i.t)}`:i?utc(i.t):'';Z.ich.className='ich'+(i&&!i.n?' alt':'');Z.ich.title=!i?'':i.n?`In der letzten Stunde, zuletzt um ${utc(i.t)} UTC`:`Zuletzt um ${utc(i.t)} UTC, in der letzten Stunde nichts`}
  if(!$('nbLive').checked)$('nbInfo').textContent=netz.ohneFeld&&!ctr(me.grid)?'Trag zuerst unter „Mein Feld“ dein Feld ein, zum Beispiel JO62.':'';else if(netz.seit&&netz.da)$('nbInfo').textContent=(reif?`${alle.size} Stationen rund um ${netz.feld}, Empfänger: ${hoerer.size}.`:`Das Bild ist um ${utc(netz.seit+FENSTER*6e4+6e4)} UTC vollständig, bis dahin steigen die Zahlen noch.`)}
$('nbLive').onchange=()=>{const an=$('nbLive').checked,feld=!an||!!ctr(me.grid);if(!feld)$('nbLive').checked=false;store(merk('netz'),an&&feld);if(!an){netz.min.clear();netz.seit=0;netz.feld=''}
  netz.ohneFeld=!feld;netzNeu();zeigBetrieb()};
/* Neues Feld: erst umziehen, wenn es vollständig ist. */
function netzFeld(){if($('nbLive').checked&&ctr(me.grid)&&me.grid!==netz.feld)netzNeu();zeigBetrieb();zeigHoerer()}
setInterval(()=>{if(!document.hidden){zeigBetrieb();zeigHoerer()}},4000);
