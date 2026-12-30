/* ---------- Wasserfall (Empfangston) ---------- */
const WF_MAX=3500,W=1024;let wf=null,wfBusy=false;
const sp=$('wfSpec').getContext('2d'),fa=$('wfFall').getContext('2d',{willReadFrequently:true});
const LUT=(()=>{const c=[[0,10,14,24],[.35,28,62,120],[.6,60,150,170],[.8,240,180,90],[1,255,250,235]],o=[];
  for(let i=0;i<256;i++){const x=i/255,j=c.findIndex(e=>e[0]>=x)||1,a=c[j-1],b=c[j],t=(x-a[0])/(b[0]-a[0]);o.push([1,2,3].map(n=>a[n]+(b[n]-a[n])*t))}return o})();
/* +1: HF steigt mit dem Ton (USB), -1: gespiegelt (LSB), 0: keine feste Zuordnung */
const sense=()=>'2C'.includes(mode(0)||'?')?1:'18'.includes(mode(0)||'?')?-1:0;
const toneAt=x=>sense()<0?(1-x)*WF_MAX:x*WF_MAX;
const wfLabel=(x,long)=>{const t=Math.round(toneAt(x)),d=sense(),f=freq(0);return d&&f?fmt(f+d*t)+(long?' MHz, Ton '+t+' Hz':''):t+' Hz'};
function axis(){const n=innerWidth<600?2:4,l=[];for(let i=0;i<=n;i++)l.push(wfLabel(i/n));const g=l.join();if(g===axis.g)return;axis.g=g;
  $('wfAxis').replaceChildren(...l.map((t,i)=>{const e=mk('span',{textContent:t});e.style.left=i/n*100+'%';return e}))}
const askAudio=id=>navigator.mediaDevices.getUserMedia({audio:{deviceId:id?{exact:id}:undefined,echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
async function wfStart(id){if(wfBusy)return;wfBusy=true;wfStop();let stream=null,ctx=null;
  try{
    if(!navigator.mediaDevices)throw new Error('Audioeingang nicht verfügbar');
      stream=await askAudio(id);
      const devs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput'&&d.deviceId!=='default');
      let use=stream.getAudioTracks()[0].getSettings().deviceId;
      const usb=devs.find(d=>/usb.*(audio|codec)|codec/i.test(d.label));
      if(!id&&usb&&usb.deviceId!==use){stream.getTracks().forEach(t=>t.stop());stream=await askAudio(usb.deviceId);use=usb.deviceId}
      $('wfDev').replaceChildren(...devs.map((d,i)=>mk('option',{value:d.deviceId,textContent:d.label||'Eingang '+(i+1)})));$('wfDev').value=use;$('wfDev').disabled=false;
      const lab=stream.getAudioTracks()[0].label;if(!/usb|codec|c-media/i.test(lab))note('Der Empfang kommt gerade von „'+(lab||'unbekannter Eingang')+'“, nicht vom FTX-1. Wähle unter „Empfang von“ das „USB Audio Device“.');
    ctx=new AudioContext({sampleRate:12800});const an=ctx.createAnalyser(),mute=ctx.createGain();an.fftSize=4096;an.smoothingTimeConstant=.3;mute.gain.value=0;an.connect(mute).connect(ctx.destination);
    const input=ctx.createGain();input.connect(an);await tap(ctx,input,mute);await listOut();ctx.createMediaStreamSource(stream).connect(input);stream.getAudioTracks()[0].onended=()=>{wfStop();note('Der Audioeingang wurde getrennt.')};
    await ctx.resume();
    wf={ctx,stream,an,since:clk(),buf:new Float32Array(an.frequencyBinCount),floor:null};wf.timer=setInterval(wfDraw,60);
    fa.fillStyle='#101213';fa.fillRect(0,0,W,200);$('wfBox').hidden=false;$('wfGo').textContent='Empfang stoppen';$('wfGo').classList.remove('on');axis.g=''}
  catch(e){stream&&stream.getTracks().forEach(t=>t.stop());ctx&&ctx.close();
    note(e.name==='NotAllowedError'?'Der Browser darf nicht auf den Audioeingang zugreifen. Erlaube das Mikrofon für diese Seite und in den macOS-Einstellungen für Chrome.':'Audioeingang lässt sich nicht öffnen: '+e.message)}
  wfBusy=false}
function wfStop(){if(!wf)return;clearInterval(wf.timer);wf.stream&&wf.stream.getTracks().forEach(t=>{t.onended=null;t.stop()});wf.ctx.close();wf=null;$('wfBox').hidden=true;$('wfGo').textContent='Empfang starten';$('wfGo').classList.add('on');$('wfRead').textContent=''}
function wfDraw(){
  const {an,buf,ctx}=wf;an.getFloatFrequencyData(buf);const hz=ctx.sampleRate/an.fftSize,row=new Float32Array(W);
  for(let x=0;x<W;x++){const a=toneAt(x/W)/hz,b=toneAt((x+1)/W)/hz,lo=Math.max(1,Math.floor(Math.min(a,b))),hi=Math.max(lo,Math.floor(Math.max(a,b)));let m=-160;for(let i=lo;i<=hi;i++)m=Math.max(m,buf[i]);row[x]=Math.max(m,-160)}
  const med=Float32Array.from(row).sort()[W>>1];wf.floor=wf.floor===null?med:wf.floor+(med-wf.floor)*.05;
  const min=wf.floor-5,span=90-$('wfCon').value,n=v=>Math.max(0,Math.min(1,(v-min)/span));
  fa.drawImage($('wfFall'),0,1);const im=fa.createImageData(W,1);
  sp.clearRect(0,0,W,70);sp.beginPath();
  for(let x=0;x<W;x++){const v=n(row[x]),c=LUT[Math.round(v*255)];im.data.set([c[0],c[1],c[2],255],x*4);sp.lineTo(x,68-v*64)}
  fa.putImageData(im,0,0);sp.strokeStyle='#f0b45a';sp.lineWidth=1.5;sp.stroke();axis()}
$('wfGo').onclick=()=>wf?wfStop():wfStart();$('wfDev').onchange=()=>wfStart($('wfDev').value);
$('wfBox').onpointermove=e=>{const r=$('wfFall').getBoundingClientRect(),x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));$('wfLine').hidden=false;$('wfLine').style.left=x*100+'%';$('wfRead').textContent=wfLabel(x,true)};
$('wfBox').onpointerleave=()=>{$('wfLine').hidden=true;$('wfRead').textContent=''};
