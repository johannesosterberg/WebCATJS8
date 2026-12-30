/* JS8-Textschicht: Rahmen <-> Text. Aufbau, Kommandoliste, Huffman-Tabelle und Wörterbuch nach JS8Call (varicode.cpp, jsc.cpp).
   Copyright (C) 2026 Johannes Osterberg, DN9ABC (JavaScript-Fassung)
   Copyright (C) 2018 Jordan Sherer KN4CRD und Mitwirkende (JS8Call, https://github.com/js8call/js8call)
   Copyright (C) 2001-2026 Joseph Taylor K1JT und die WSJT Development Group (WSJT-X, Grundlage von JS8Call), voller Hinweis in QUELLEN.md
   Geändert: im Dezember 2026 in JavaScript neu geschrieben. Das Wörterbuch liegt unverändert in js8-woerterbuch.gz.
   Dieses Programm ist freie Software: Du darfst es unter den Bedingungen der GNU General Public License, Version 3 oder (nach deiner Wahl)
   jeder späteren Version, weitergeben und ändern. Es kommt OHNE JEDE GEWÄHR. Lizenztext: LICENSE oder https://www.gnu.org/licenses/.
   SPDX-License-Identifier: GPL-3.0-or-later */
function JS8Msg(WORDS){
const IDX=new Map();WORDS.forEach((w,i)=>{if(i<262143&&!IDX.has(w))IDX.set(w,i)});let WMAX=0;for(const w of WORDS)WMAX=Math.max(WMAX,w.length);
const AN='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ /@',A41='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ+-./?';
const CMD={'SNR?':0,'?':0,'DIT DIT':1,'NACK':2,'HEARING?':3,'GRID?':4,'>':5,'STATUS?':6,'STATUS':7,'HEARING':8,'MSG':9,'MSG TO:':10,'QUERY':11,'QUERY MSGS':12,'QUERY MSGS?':12,'QUERY CALL':13,'ACK':14,'GRID':15,'INFO?':16,'INFO':17,'FB':18,'HW CPY?':19,'SK':20,'RR':21,'QSL?':22,'QSL':23,'CMD':24,'SNR':25,'NO':26,'YES':27,'73':28,'HEARTBEAT SNR':29,'AGN?':30,'':31};
const NAME=[];for(const[k,v]of Object.entries(CMD))if(NAME[v]===undefined||k==='QUERY MSGS')NAME[v]=k;
const CRC_CMD=new Set([5,9,10,11,12,13,24]);
const CMD_RE=/^(\s?(?:AGN\?|QSL\?|HW CPY\?|MSG TO:|SNR\?|INFO\?|GRID\?|STATUS\?|QUERY MSGS\?|HEARING\?|(?:(?:STATUS|HEARING|QUERY CALL|QUERY MSGS|QUERY|CMD|MSG|NACK|ACK|73|YES|NO|HEARTBEAT SNR|SNR|QSL|RR|SK|FB|INFO|GRID|DIT DIT)(?=[ ]|$))|[?> ]))/;
const HUFF={' ':'01',E:'100',T:'1101',A:'0011',O:'11111',I:'11100',N:'10111',S:'10100',H:'00011',R:'00000',D:'111011',L:'110011',C:'110001',U:'101101',M:'101011',W:'001011',F:'001001',G:'000101',Y:'000011',P:'1111011',B:'1111001','.':'1110100',V:'1100101',K:'1100100','-':'1100001','+':'1100000','?':'1011001','!':'1011000','"':'1010101',X:'1010100','0':'0010101',J:'0010100','1':'0010001',Q:'0010000','2':'0001001',Z:'0001000','3':'0000101','5':'0000100','4':'11110101','9':'11110100','8':'11110001','6':'11110000','7':'11101011','/':'11101010'};
const UNH=new Map(Object.entries(HUFF).map(([k,v])=>[v,k]));
const CQS=['CQ CQ CQ','CQ DX','CQ QRP','CQ CONTEST','CQ FIELD','CQ FD','CQ CQ','CQ'];
const NB=37*36*10*27*27*27,GROUPS=['<....>','@ALLCALL','@JS8NET','@DX/NA','@DX/SA','@DX/EU','@DX/AS','@DX/AF','@DX/OC','@DX/AN','@REGION/1','@REGION/2','@REGION/3','@GROUP/0','@GROUP/1','@GROUP/2','@GROUP/3','@GROUP/4','@GROUP/5','@GROUP/6','@GROUP/7','@GROUP/8','@GROUP/9','@COMMAND','@CONTROL','@NET','@NTS','@RESERVE/0','@RESERVE/1','@RESERVE/2','@RESERVE/3','@RESERVE/4','@APRSIS','@RAGCHEW','@JS8','@EMCOMM','@ARES','@MARS','@AMRRON','@RACES','@RAYNET','@RADAR','@SKYWARN','@CQ','@HB','@QSO','@QSOPARTY','@CONTEST','@FIELDDAY','@SOTA','@IOTA','@POTA','@QRP','@QRO'];
const NBG=32400,NUG=32410,NMG=32767;
const bin=(v,n)=>BigInt(v).toString(2).padStart(n,'0').split('').map(Number),val=(b,i,n)=>{let v=0n;for(let k=0;k<n;k++)v=v*2n+BigInt(b[i+k]);return v},int=(b,i,n)=>Number(val(b,i,n));
const fmtR=r=>(r<0?'-':'+')+String(Math.abs(r)).padStart(2,'0');

/* --- Rufzeichen und Felder --- */
const standard=c=>{const m=/^([0-9A-Z]?)([0-9A-Z])(\d)([A-Z]{0,3})(\/P)?$/.exec(c);return!!m&&c.length>2&&/\d[A-Z]|[A-Z]\d/.test(c)};
const compound=c=>!standard(c)&&!GROUPS.includes(c)&&(/^@[A-Z0-9/]{1,9}$/.test(c)||/^[A-Z0-9/]{3,11}$/.test(c)&&c.replace(/\//g,'').length<=9&&/\d[A-Z]|[A-Z]\d/.test(c)&&/^[A-Z0-9/][A-Z0-9/]{0,2}\/?[A-Z0-9/]{0,3}\/?[A-Z0-9/]{0,3}$/.test(c));
const valid=c=>standard(c)||GROUPS.includes(c)||compound(c);
function packCall(c){const g=GROUPS.indexOf(c);if(g>=0)return{v:NB+1+g,p:0};let p=0;if(c.endsWith('/P')){p=1;c=c.slice(0,-2)}
  if(c.startsWith('3DA0'))c='3D0'+c.slice(4);else if(/^3X[A-Z]/.test(c))c='Q'+c.slice(2);
  // Wie JS8Call: bei mehreren passenden Lagen gilt die letzte
  const L={2:[' '+c+'   '],3:[' '+c+'  ',c+'   '],4:[' '+c+' ',c+'  '],5:[' '+c,c+' '],6:[c]}[c.length]||[],s=L.filter(x=>/^[0-9A-Z ][0-9A-Z]\d[A-Z ]{3}$/.test(x)).pop();if(!s)return null;
  let v=AN.indexOf(s[0]);v=v*36+AN.indexOf(s[1]);v=v*10+ +s[2];for(let i=3;i<6;i++)v=v*27+AN.indexOf(s[i])-10;return{v,p}}
function unpackCall(v,p){if(v>NB)return GROUPS[v-NB-1]||null;let s='';for(let i=0;i<3;i++){s=AN[v%27+10]+s;v=Math.floor(v/27)}s=v%10+s;v=Math.floor(v/10);s=AN[v%36]+s;v=Math.floor(v/36);if(v>36)return null;s=AN[v]+s;
  if(s.startsWith('3D0'))s='3DA0'+s.slice(3);else if(/^Q[A-Z]/.test(s))s='3X'+s.slice(1);s=s.trim();return s&&!/ /.test(s)?s+(p?'/P':''):null}
function pack50(c){let w=c.replace(/[^A-Z0-9 /@]/g,'');if(w.length>3&&w[3]!=='/')w=w.slice(0,3)+' '+w.slice(3);if(w.length>7&&w[7]!=='/')w=w.slice(0,7)+' '+w.slice(7);if(w.length>11)return 0n;w=w.padEnd(11);
  let v=0n;for(let i=0;i<11;i++)v=i===3||i===7?v*2n+BigInt(+(w[i]==='/')):v*38n+BigInt(AN.indexOf(w[i]));return v}
function unpack50(v){let s='';for(let i=10;i>=0;i--){if(i===3||i===7){s=(v%2n?'/':' ')+s;v/=2n}else{const m=i?38n:39n;s=AN[Number(v%m)]+s;v/=m}}return v?null:s.replace(/ /g,'')}
/* Feld: Länge zählt in JS8Call nach Westen, gerechnet wird mit der Feldmitte und Abschneiden */
function packGrid(g){if(!/^[A-R]{2}\d\d$/.test(g))return NMG;const lo=180-20*(g.charCodeAt(0)-65)-2*+g[2]-5*12.5/60,la=-90+10*(g.charCodeAt(1)-65)+ +g[3]+2.5*12.5/60;return Math.trunc((Math.trunc(lo)+180)/2)*180+Math.trunc(la+90)}
function unpackGrid(v){if(v>NBG)return'';const la=v%180-90;let lo=Math.floor(v/180)*2-180+2;if(lo>180)lo-=360;const nl=Math.trunc(60*(180-lo)/5),n=Math.trunc(60*(la+90)/2.5),a=Math.floor(nl/240),b=Math.floor(n/240);return String.fromCharCode(65+a,65+b)+Math.floor((nl-240*a)/24)+Math.floor((n-240*b)/24)}

/* --- Wörterbuch-Kompression --- */
function code(i,sp){let o=bin((i%7)*2+(sp?1:0),5),x=Math.floor(i/7);while(x>0){x--;o=[...bin(x%9+7,4),...o];x=Math.floor(x/9)}return o}
function compress(t){const o=[],W=t.split(' ');W.forEach((w,i)=>{const last=i===W.length-1;let space=false;if(!w&&!last){w=' ';space=true}
    while(w){let n=Math.min(w.length,WMAX),k;for(;n;n--){k=IDX.get(w.slice(0,n));if(k!==undefined)break}if(!n)throw new Error('Zeichen „'+w[0]+'“ kann JS8 nicht senden.');w=w.slice(n);const sp=!w&&!space&&!last;o.push([code(k,sp),n+(sp?1:0)])}});return o}
const BASE=[0,7];for(let i=1,p=7;i<7;i++){p*=9;BASE.push(BASE[i]+p)}
function decompress(b){let s='',i=0,j=0,k=0;while(i+4<=b.length){const n=int(b,i,4);i+=4;if(n>=7){j=j*9+n-7;k++;if(k>6)break;continue}const x=j*7+n+BASE[k];if(x>=WORDS.length)break;s+=WORDS[x];if(i<b.length&&b[i])s+=' ';i++;j=k=0}return s}
const fill=b=>{if(b.length<72){b.push(0);while(b.length<72)b.push(1)}return b};
function fit(pre,L){const b=[...pre];let n=0;for(const[c,k]of L){if(b.length+c.length>=72)break;b.push(...c);n+=k}return{bits:fill(b),n}}
function packData(t,fast){const c=fit(fast?[]:[1,1],compress(t.slice(0,80)));if(fast||[...t].some(x=>!HUFF[x]))return c;const h=fit([1,0],[...t.slice(0,80)].map(x=>[[...HUFF[x]].map(Number),1]));return h.n>c.n?h:c}
function unpackData(b,fast){b=[...b];if(!fast){if(!b[0])return'';const c=b[1];b=b.slice(2,b.lastIndexOf(0));if(!c){let s='',q='';for(const x of b){q+=x;const y=UNH.get(q);if(y){s+=y;q=''}}return s}return decompress(b)}return decompress(b.slice(0,b.lastIndexOf(0)))}

/* --- Rahmen --- */
const crc16=t=>{let r=0;for(const ch of t){r^=ch.charCodeAt(0)&255;for(let i=0;i<8;i++)r=r&1?r>>1^0x8408:r>>1}return A41[Math.floor(r/1681)]+A41[Math.floor(r%1681/41)]+A41[r%41]};
const packComp=(call,type,num,b3=0)=>{const v=pack50(call);return v?[...bin(type,3),...bin(v,50),...bin(num,16),...bin(b3,3)]:null};
const isSnr=c=>c===25||c===29,cmdNum=(c,n)=>isSnr(c)?128+(c===29?64:0)+n:c;
const numOf=s=>s?Math.max(-30,Math.min(31,+s))+31:0;
function directed(t,my){const m=/^(@?[A-Z0-9/]+)/.exec(t);if(!m||m[1]===my||!valid(m[1]))return null;const c=CMD_RE.exec(t.slice(m[1].length));if(!c)return null;let n=m[1].length+c[1].length,name=c[1].trim(),num='';const id=CMD[name];
  if(/SNR$/.test(name)){const x=/^\s?([-+]?(?:3[01]|[0-2]?\d))/.exec(t.slice(n));if(x){num=x[1];n+=x[0].length}}return{to:m[1],id,num,n}}
/* Text in Rahmen zerlegen. Rückgabe: [{bits(72),type}], type 1 = erster, 2 = letzter, 4 = Daten ohne Kopf */
function build(my,grid,text,mode){let t=text.toUpperCase().replace(/\s+$/,'');const o=[],fast=mode!=='normal';let started=false;
  const hb=/^\s*(?:@(?:ALLCALL|HB)\s+)?(CQ CQ CQ|CQ DX|CQ QRP|CQ CONTEST|CQ FIELD|CQ FD|CQ CQ|CQ|HB|HEARTBEAT(?!\s+SNR))(?:\s([A-R]{2}\d\d))?(?![A-Z0-9])/.exec(t);
  if(hb){const cq=hb[1].startsWith('CQ'),g=hb[2]?packGrid(hb[2]):NMG;const b=packComp(my,0,g+(cq?32768:0),cq?CQS.indexOf(hb[1]):0);if(!b)throw new Error('Rufzeichen nicht kodierbar.');o.push({bits:b,type:0});t=t.slice(hb[0].length)}
  else{const d=directed(t,my);if(d){const a=packCall(compound(my)?'<....>':my),b=packCall(compound(d.to)?'<....>':d.to);
      if(compound(my)||compound(d.to)){o.push({bits:packComp(my,1,packGrid(grid)),type:0},{bits:packComp(d.to,2,NUG+cmdNum(d.id,numOf(d.num))),type:0})}
      else{if(!a||!b)throw new Error('Rufzeichen nicht kodierbar.');o.push({bits:[...bin(3,3),...bin(a.v,28),...bin(b.v,28),...bin(d.id,5),a.p,b.p,...bin(numOf(d.num),6)],type:0})}
      t=t.slice(d.n);if(CRC_CMD.has(d.id)&&t){t=t.replace(/^\s+/,'');if(t)t+=' '+crc16(t)}else if(d.id===15)t=t.replace(/^\s+/,'')}
    else if(!t.includes(my))t=my+': '+t}
  while(t){const d=packData(t,fast);if(!d.n)throw new Error('Text nicht kodierbar.');o.push({bits:d.bits,type:fast?4:0});t=t.slice(d.n)}
  if(o.length){o[0].type|=1;o[o.length-1].type|=2}return o}
function unpack(b,type){if(type&4){const s=unpackData(b,true);return s?{kind:'data',text:s}:null}
  if(b[0]){const s=unpackData(b,false);return s?{kind:'data',text:s}:null}
  const k=int(b,0,3);
  if(k===3){const de=unpackCall(int(b,3,28),b[64]),to=unpackCall(int(b,31,28),b[65]),c=int(b,59,5),x=int(b,66,6);if(!de||!to)return null;const cmd=NAME[c],num=x?isSnr(c)?fmtR(x-31):''+(x-31):'';return{kind:'dir',de,to,cmd,id:c,num,text:`${de}: ${to}${cmd==='>'||!cmd?cmd:' '+cmd}${num?' '+num:''} `}}
  const call=unpack50(val(b,3,50)),x=int(b,53,16),b3=int(b,69,3);if(!call||call.length<3)return null;
  if(k===0){const cq=x>>15,g=unpackGrid(x&32767);return{kind:cq?'cq':'hb',de:call,to:cq?'@ALLCALL':'@HB',grid:g,cmd:cq?CQS[b3]:'HEARTBEAT',text:`${call}: ${cq?'@ALLCALL '+CQS[b3]:'@HB HEARTBEAT'} ${g} `}}
  if(k===1)return{kind:'comp',de:call,grid:x<=NBG?unpackGrid(x):'',text:call+': '};
  if(x<NUG||x>=NMG)return{kind:'cdir',to:call,cmd:'',id:31,num:'',text:call+' '};
  const y=x-NUG,c=y&128?y&64?29:25:y&127;if(NAME[c]===undefined)return null;const num=y&128?fmtR((y&63)-31):'',cmd=NAME[c];return{kind:'cdir',to:call,cmd,id:c,num,text:`${call}${cmd==='>'||!cmd?cmd:' '+cmd}${num?' '+num:''} `}}
/* Prüfsumme am Textende bei MSG, QUERY usw.: {ok, text ohne Prüfsumme} */
function check(id,t){if(!CRC_CMD.has(id)||!t.trim())return{ok:true,text:t};const m=/^([\s\S]*) (.{3})$/.exec(t.replace(/^\s+/,''));return m&&crc16(m[1])===m[2]?{ok:true,text:m[1]}:{ok:false,text:t}}
return{build,unpack,check,valid,standard,compound,fmtR,packGrid,unpackGrid,crc16,GROUPS}}
