/* --- Schnellwahl: SSB, digital, vorheriger Stand --- */
const idle=async L=>{for(let i=0;i<120&&link===L&&(sets.size||pending&&pending.set!==''&&pending.set!=null);i++)await sleep(50);await sleep(250);return link===L};
const SNAP=[['FA','FA;'],['MD0','MD0;'],['SH0','SH0;'],['EX010413','EX010413;'],['EX010415','EX010415;'],['RL0','RL0;'],['NL0','NL0;'],['BC0','BC0;'],['FT','FT;'],['ST','ST;']];
let snap=store('ft8snap');
/* Merkt sich den Stand vor dem Digitalbetrieb. Steht schon DATA-U an, bleibt ein vorhandener Stand erhalten. */
async function keepSnap(){const L=link;if(!L||st.MD0==='C')return;
  for(const[,q]of snapOf(rigName))sets.set('SNAP'+q,{set:'',read:q});await sleep(30);for(let i=0;i<120&&link===L&&sets.size;i++)await sleep(50);await sleep(250);if(link!==L)return;
  const o={rig:rigName};for(const[k]of snapOf(rigName))if(st[k]!==undefined)o[k]=st[k];if(o.FA&&o.MD0){snap=o;store('ft8snap',o)}draw()}
const fmtSet=(k,v)=>k==='SH0'?'SH00'+pad(v,2):k==='RL0'?'RL0'+pad(v,2):k==='NL0'?'NL0'+pad(v,3):k+v;
const SSB=[[1.8,2,1850],[3.5,4,3700],[7,7.3,7150],[14,14.35,14200],[18.068,18.168,18130],[21,21.45,21250],[24.89,24.99,24950],[28,29.7,28450],[50,54,50150],[70,71,70200],[144,148,144300],[420,450,432200]];
/*@@gemeinsam/lautsprecher.js@@*/
$('qSsb').onclick=async()=>{const L=link;if(!L)return;stopFt('');ear(true);await keepSnap();if(link!==L)return;let f=freq(0);const m=f/1e6,b=SSB.find(x=>m>=x[0]&&m<=x[1]);
  if(b&&DIAL.some(([,k])=>Math.abs(f-k*1000)<4000)){f=b[2]*1000;setFreq(0,f)}
  const md=f<10e6&&!(f>5e6&&f<5.5e6)?'1':'2';for(const[k,c,q]of[['MD0','MD0'+md+';','MD0;'],['SH0','SH00'+pad(rigInfo(rigName)?.ssb||0,2)+';','SH0;'],['ST','ST0;','ST;'],['FT','FT0;','FT;']]){delete hold[k];put('Q'+k,c,q)}
  if(await idle(L))$('qInfo').textContent=st.MD0===md?`SSB eingestellt: ${fmt(freq(0))} MHz, ${MODES[md]}, Standardbandbreite.`+(b?'':' Dieser Bereich ist nicht als SSB-Band hinterlegt, bitte Frequenz prüfen.'):'Das Funkgerät hat die Betriebsart nicht übernommen.'};
$('qFt').onclick=async()=>{ear(false);const m=freq(0)/1e6,b=bandOf(freq(0)),o=DIAL.find(([,k])=>b&&bandOf(k*1000)===b);if(o)$('ftBand').value=o[1];await tuneBand();$('qInfo').textContent=`${APP} eingestellt: ${($('ftBand').value/1000).toFixed(3).replace('.',',')} MHz, DATA-U.`};
$('qBack').onclick=async()=>{const L=link,o=snap;if(!L||!o)return;stopFt('');ear('1245'.includes(o.MD0));
  const keys=snapOf(rigName).filter(([k])=>o[k]!==undefined&&!(k==='SH0'&&!widths(o.MD0)));for(const[k,q]of keys){delete hold[k];put('B'+k,fmtSet(k,o[k])+';',q)}
  if(!await idle(L))return;const bad=keys.filter(([k])=>st[k]!==o[k]).map(([k])=>k);if(!bad.length){snap=null;store('ft8snap',null)}
  $('qInfo').textContent=bad.length?'Nicht übernommen: '+bad.join(', ')+'. Bitte am Gerät prüfen.':`Wiederhergestellt: ${fmt(+o.FA)} MHz, ${MODES[o.MD0]||''}.`;draw()};
S.push(()=>{$('qSsb').disabled=$('qFt').disabled=!link;$('qBack').disabled=!link||!snap||(snap.rig||'FTX-1')!==rigName;$('qBack').title=snap?`${fmt(+snap.FA)} MHz, ${MODES[snap.MD0]||''}`:''});
