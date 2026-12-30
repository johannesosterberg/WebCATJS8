/* Einrichtung: Setzen, zurücklesen, Ergebnis je Punkt anzeigen */
const SETUP=[['Betriebsart DATA-U','MD0C;','MD0;',()=>st.MD0==='C'],['Bandbreite 3000 Hz','SH0018;','SH0;',()=>st.SH0===18],['Sendeton kommt von USB (MOD SOURCE)','EX0104131;','EX010413;',()=>st.EX010413==='1'],
  ['PTT nur per CAT, nicht über RTS/DTR (RPTT SELECT)','EX0104150;','EX010415;',()=>st.EX010415==='0'],['Rauschminderung aus','RL000;','RL0;',()=>st.RL0===0],['Noise Blanker aus','NL0000;','NL0;',()=>st.NL0===0],['Auto-Notch aus','BC00;','BC0;',()=>st.BC0==='0'],['Senden auf MAIN','FT0;','FT;',()=>st.FT==='0'],['Split aus','ST0;','ST;',()=>st.ST==='0']];
$('ftSet').onclick=async()=>{if(!link){$('ftCheck').replaceChildren(mk('li',{className:'bad',textContent:'Verbinde zuerst das Funkgerät.'}));return}
  if(ft.on)stopFt('Senden für die Einrichtung gestoppt.');const L=link,SET=setupOf(rigName);$('ftSet').disabled=true;await keepSnap();if(link!==L){$('ftSet').disabled=false;return}$('ftCheck').replaceChildren(mk('li',{textContent:'Wird übertragen …'}));setFreq(0,$('ftBand').value*1000);
  for(const[,a,q]of SET){delete hold[q.slice(0,-1)];delete st[q.slice(0,-1)];put('SETUP'+q,a,q)}
  for(let i=0;i<120&&link===L&&(sets.size||pending&&pending.set);i++)await sleep(100);await sleep(300);$('ftSet').disabled=false;if(link!==L)return $('ftCheck').replaceChildren();
  $('ftCheck').replaceChildren(...SET.map(([n,,,ok])=>mk('li',{className:ok()?'good':'bad',textContent:(ok()?'✓ ':'✗ ')+n+(ok()?'':': bitte am Gerät einstellen')})))};
/* Geräteauswahl: zeigt schon vor dem Verbinden, was eingestellt wird. Beim Verbinden erkennt die App das Gerät selbst. */
function rigPlan(){if(rigName===OFFEN)return $('ftCheck').replaceChildren(mk('li',{className:'plan',textContent:'Wähle oben dein Funkgerät, dann steht hier, was der Knopf einstellt.'}));$('ftCheck').replaceChildren(mk('li',{className:'plan',textContent:'Diese Punkte stellt der Knopf ein:'}),...setupOf(rigName).map(x=>mk('li',{textContent:'• '+x[0]})))}
rigListe();
$('rigSel').onchange=()=>{note('');keepRig($('rigSel').value);if($('ftHelp').hidden)