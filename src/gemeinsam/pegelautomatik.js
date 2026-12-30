/* --- Pegelautomatik ---
   Regelt nur während ohnehin laufender Sendungen: Ton erhöhen, solange PO noch steigt und ALC ruhig bleibt,
   bei ALC-Ausschlag zurücknehmen. Rohwerte 0-255. Der gefundene Pegel wird je Band gemerkt. */
const ALC_OK=8,ALC_MAX=20,al={t:0,done:false,cap:0,p:null,v:0,dead:0};
const lvls=store('ft8lvls')||{},voll=()=>!!rigInfo(rigName)?.voll; // voll: Das QMX misst die Tonhöhe und sendet erst ab 80 % Aussteuerung
const VOLL='Das FTX-1 braucht vollen Ton, deshalb steht der Regler fest auf 100 %.';
const autoSay=t=>$('ftAutoInfo').textContent=RN(t);
const lvlOut=()=>$('ftLvlOut').textContent=String(+$('ftLvl').value).replace('.',',')+' %';
function applyLvl(v){$('ftLvl').value=Math.max(.5,Math.min(100,Math.round(v*2)/2));lvlOut();if(txGain&&txSrc)txGain.gain.setTargetAtTime($('ftLvl').value/100,outCtx.currentTime,.03)}
function autoReset(){Object.assign(al,{done:false,cap:0,p:null,dead:0});autoSay(voll()?VOLL:$('ftAuto').checked?'Pegelt sich bei der nächsten Sendung ein.':'Von Hand: so hoch, dass „Sendet“ ausschlägt, aber ALC kaum.')}
const lvlKey=()=>(rigName==='FTX-1'?'':rigName+' ')+bandNow;
function keepLvl(){if(bandNow&&!voll()){lvls[lvlKey()]=+$('ftLvl').value;store('ft8lvls',lvls)}}
function loadLvl(){applyLvl(voll()?100:lvls[lvlKey()]||20);autoReset();$('ftLvl').disabled=$('ftAuto').disabled=voll()}
function autoLevel(now){if(now<al.t)return;
  if(voll()){if(st.RM5===undefined)return;al.t=now+800;al.dead=st.RM5<=3?al.dead+1:0;return autoSay(al.dead>2?'Es geht keine Leistung raus. Stelle am Computer die Lautstärke des FTX-1 auf Maximum und prüfe „Senden an“.':VOLL)}
  if(!$('ftAuto').checked)return;const a=st.RM4,p=st.RM5,v=+$('ftLvl').value;if(a===undefined||p===undefined)return;al.t=now+800;
  const fin=t=>{al.done=true;keepLvl();autoSay(t||'Eingepegelt.')};
  if(a>ALC_MAX){al.cap=v;al.done=false;al.p=null;if(v<=.5)return autoSay('ALC bleibt hoch, obwohl der Ton ganz leise ist. Am FTX-1 USB MOD GAIN senken.');applyLvl(Math.min(v-.5,v*(a>120?.6:.8)));return autoSay('ALC zu hoch, Ton wird leiser.')}
  if(al.done)return;if(a>ALC_OK)return fin();
  if(al.p!==null&&p>10&&p<=al.p*1.04){applyLvl(al.v);return fin()}
  const next=Math.max(v+.5,v*1.3);if(v>=100)return p<=3?(al.dead++,autoSay('Es geht keine Leistung raus. Prüfe „Senden an“ und die '+APP+'-Einstellungen unter „FTX-1 einrichten“.')):fin('Eingepegelt, Ton steht auf Maximum.');
  if(al.cap&&next>=al.cap)return fin();al.p=p;al.v=v;applyLvl(next);autoSay('Pegelt ein, Ton wird lauter.')}
$('ftAuto').checked=store('ft8auto')!==false;$('ftAuto').onchange=()=>{store('ft8auto',$('ftAuto').checked);autoReset()};
$('ftLvl').oninput=()=>{if($('ftAuto').checked){$('ftAuto').checked=false;store('ft8auto',false);autoReset()}applyLvl(+$('ftLvl').value)};
$('ftLvl').onchange=keepLvl;$('pwF').addEventListener('input',autoReset);$('ftOut').addEventListener('change',autoReset);lvlOut();autoReset();

