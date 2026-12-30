/* JS8-Kern: Kodieren und Dekodieren. Läuft im Hauptfenster und im Worker.
   Copyright (C) 2026 Johannes Osterberg, DN9ABC (JavaScript-Fassung)
   Copyright (C) 2018 Jordan Sherer KN4CRD und Mitwirkende (JS8Call, https://github.com/js8call/js8call)
   Copyright (C) 2001-2026 Joseph Taylor K1JT und die WSJT Development Group (WSJT-X, Grundlage von JS8Call), voller Hinweis in QUELLEN.md
   Geändert: im Dezember 2026 in JavaScript neu geschrieben, mit eigenem Decoder.
   Fehlerkorrektur-Tabellen (NM, PAR), CRC und Rahmenaufbau nach JS8Call, Demodulator eigene Umsetzung.
   Zweite Stufe der Fehlerkorrektur (OSD): eigene Umsetzung des bekannten Verfahrens der geordneten Statistik.
   Erkennungsfolgen von FT8 und FT4 nach WSJT-X (Joe Taylor K1JT, Steve Franke K9AN, Bill Somerville G4WJS und Mitwirkende), GPL 3.
   Dieses Programm ist freie Software: Du darfst es unter den Bedingungen der GNU General Public License, Version 3 oder (nach deiner Wahl)
   jeder späteren Version, weitergeben und ändern. Es kommt OHNE JEDE GEWÄHR. Lizenztext: LICENSE oder https://www.gnu.org/licenses/.
   SPDX-License-Identifier: GPL-3.0-or-later */
function JS8Core(){
/* Betriebsarten: T Symboldauer s, P Durchgang s, D Startverzögerung s, id Kennung in JS8Call */
const MODES={normal:{id:0,T:.16,P:15,D:.5,c:0},fast:{id:1,T:.1,P:10,D:.2,c:1},turbo:{id:2,T:.05,P:6,D:.1,c:1},slow:{id:4,T:.32,P:30,D:.5,c:1}};
const COS=[[[4,2,5,6,1,3,0],[4,2,5,6,1,3,0],[4,2,5,6,1,3,0]],[[0,6,2,3,5,4,1],[1,5,0,2,3,6,4],[2,5,0,6,4,1,3]]];
/* Alle Arten werden auf 2048 Abtastwerte je Symbol umgerechnet, danach rechnet der Kern immer mit 6,25 Hz Tonabstand. */
const FS=12800,NSPS=2048,BLK=[0,36,72];
const NM='0 29 59 88 117 146,1 30 60 89 118 146,2 31 61 90 119 147,3 32 62 91 120 148,1 33 63 92 121 149,4 32 64 93 122 147,5 33 65 94 123 150,6 34 66 95 119 151,7 35 67 96 124 152,8 36 68 97 125 151,9 37 69 98 126 153,10 38 70 99 125 154,11 39 60 100 127 144,9 32 59 94 127 155,12 40 71 96 125 156,12 41 72 89 128 155,13 38 73 98 129 157,14 42 74 101 130 158,15 42 70 102 117 159,16 43 75 97 129 155,17 44 59 95 131 160,18 45 72 82 132 161,11 37 76 101 133 162,18 46 77 103 134 146,0 31 76 104 135 163,19 47 72 105 122 162,20 40 78 106 136 164,21 41 65 107 137 151,17 41 79 108 138 153,22 48 80 109 134 165,15 49 81 90 128 157,2 47 62 106 123 166,5 50 66 110 133 154,23 34 76 99 121 161,19 44 75 111 139 156,20 35 63 91 129 158,7 51 82 110 117 165,20 52 83 112 137 167,24 50 78 88 121 157,21 43 74 106 132 154 171,8 53 83 89 140 168,21 53 84 109 135 160,7 36 64 101 128 169,18 38 84 113 138 149,25 54 70 92 141 166,26 55 64 95 132 159 173,27 30 85 99 116 170,27 51 69 103 131 143,23 56 67 94 136 141,6 29 71 109 142 150,3 50 75 114 126 167,15 44 86 113 124 171,14 29 85 114 122 149,22 45 63 90 143 172,22 34 74 112 144 152,13 40 86 107 116 148 169,24 39 84 93 123 158,24 57 68 115 142 173,28 42 60 115 131 161,14 57 87 111 120 163,3 58 71 113 118 162 172,26 46 85 97 133 152,4 43 77 108 140,9 45 68 102 135 164,8 49 58 92 127 163,13 56 57 108 119 165,16 54 61 115 124 153,2 53 69 100 139 169,0 35 81 107 126 173,4 52 80 104 139,28 52 66 98 141 172,17 48 73 96 114 166,1 56 62 102 137 156,25 37 78 111 134 170,10 51 65 87 118 147,19 39 67 116 140 159,10 47 80 88 145 168,28 46 79 91 145 171,5 31 86 103 144 168,26 33 73 105 130 164,11 55 83 87 138,12 55 61 110 145 170,25 36 79 104 143 150,16 30 81 112 120 160,27 48 58 93 136,6 54 82 100 130 167,23 49 77 105 142 148'.split(',').map(r=>r.split(' ').map(Number));
const MN=Array.from({length:174},()=>[]);NM.forEach((r,i)=>r.forEach((c,j)=>MN[c].push([i,j])));
const PAR='23bba830e23b6b6f50982e 1f8e55da218c5df3309052 ca7b3217cd92bd59a5ae20 56f78313537d0f4382964e 6be396b5e2e819e373340c 293548a138858328af4210 cb6c6afcdc28bb3f7c6e86 3f2a86f5c5bd225c961150 849dd2d63673481860f62c 56cdaec6e7ae14b43feeee 04ef5cfa3766ba778f45a4 c525ae4bd4f627320a3974 41fd9520b2e4abeb2f989c 7fb36c24085a34d8c1dbc4 40fc3e44bb7d2bb2756e44 d38ab0a1d2e52a8ec3bc76 3d0f929ef3949bd84d4734 45d3814f504064f80549ae f14dbf263825d0bd04b05e db714f8f64e8ac7af1a76e 8d0274de71e7c1a8055eb0 51f81573dd4049b082de14 d8f937f31822e57c562370 b6537f417e61d1a7085336 ecbd7c73b9cd34c3720c8a 3d188ea477f6fa41317a4e 1ac4672b549cd6dba79bcc a377253773ea678367c3f6 0dbd816fba1543f721dc72 ca4186dd44c3121565cf5c 29c29dba9c545e267762fe 1616d78018d0b4745ca0f2 fe37802941d66dde02b99c a9fa8e50bcb032c85e3304 83f640f1a48a8ebc0443ea 3776af54ccfbae916afde6 a8fc906976c35669e79ce0 f08a91fb2e1f78290619a8 cc9da55fe046d0cb3a770c d36d662a69ae24b74dcbd8 40907b01280f03c0323946 d037db825175d851f3af00 1bf1490607c54032660ede 0af7723161ec223080be86 eca9afa0f6b01d92305edc 7a8dec79a51e8ac5388022 9059dfa2bb20ef7ef73ad4 6abb212d9739dfc02580f2 f6ad4824b87c80ebfce466 d747bfc5fd65ef70fbd9bc 612f63acc025b6ab476f7c 05209a0abb530b9e7e34b0 45b7ab6242b77474d9f11a 6c280d2a0523d9c4bc5946 f1627701a2d692fd9449e6 8d9071b7e7a6a2eed6965e bf4f56e073271f6ab4bf80 c0fc3ec4fb7d2bb2756644 57da6d13cb96a7689b2790 a9fa2eefa6f8796a355772 164cc861bdd803c547f2ac cc6de59755420925f90ed2 a0c0033a52ab6299802fd2 b274db8abd3c6f396ea356 97d4169cb33e7435718d90 81cfc6f18c35b1e1f17114 481a2a0df8a23583f82d6c 081c29a10d468ccdbcecb6 2c4142bf42b01e71076acc a6573f3dc8b16c9d19f746 c87af9a5d5206abca532a8 012dee2198eba82b19a1da b1ca4ea2e3d173bad4379c b33ec97be83ce413f9acc8 5b0f7742bca86b8012609a 37d8e0af9258b9e8c5f9b2 35ad3fb0faeb5f1b0c30dc 6114e08483043fd3f38a8a cd921fdf59e882683763f6 95e45ecd0135aca9d6e6ae 2e547dd7a05f6597aac516 14cd0f642fc0c5fe3a65ca 3a0a1dfd7eee29c2e827e0 c8b5dffc335095dcdcaf2a 3dd01a59d86310743ec752 8abdb889efbe39a510a118 3f231f212055371cf3e2a2'.split(' ').map(h=>[...h].flatMap(c=>{const v=parseInt(c,16);return[v>>3&1,v>>2&1,v>>1&1,v&1]}).slice(0,87));

/* ---- FFT (Zweierpotenzen, in-place) ---- */
const plans={};
function fft(re,im,inv){const n=re.length;let P=plans[n];
  if(!P){const b=Math.log2(n),rev=new Uint32Array(n),c=new Float64Array(n/2),s=new Float64Array(n/2);for(let i=0;i<n;i++)rev[i]=(rev[i>>1]>>1)|((i&1)<<(b-1));for(let i=0;i<n/2;i++){c[i]=Math.cos(2*Math.PI*i/n);s[i]=Math.sin(2*Math.PI*i/n)}P=plans[n]={rev,c,s}}
  const{rev,c,s}=P;for(let i=0;i<n;i++){const j=rev[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
  const sg=inv?1:-1;
  for(let h=1;h<n;h<<=1){const st=n/(2*h);for(let k=0;k<h;k++){const wr=c[k*st],wi=sg*s[k*st];for(let i=k;i<n;i+=2*h){const j=i+h,xr=re[j]*wr-im[j]*wi,xi=re[j]*wi+im[j]*wr;re[j]=re[i]-xr;im[j]=im[i]-xi;re[i]+=xr;im[i]+=xi}}}}


/* ---- Kodieren: 72 Nutzbits + 3 Bit Rahmenart + CRC12 ---- */
const num=(b,i,n)=>{let v=0;for(let k=0;k<n;k++)v=v*2+b[i+k];return v};
function crc12(b){let r=0;for(let i=0;i<88;i++){r=(r<<1)|(i<75?b[i]:0);if(r&0x1000)r^=0x1c06}return r^42}
function cwOf(b75){const c=crc12(b75),m=[...b75];for(let i=11;i>=0;i--)m.push(c>>i&1);return[...PAR.map(g=>{let p=0;for(let i=0;i<87;i++)p^=g[i]&m[i];return p}),...m]}
function tonesOf(b75,mode){const cw=cwOf(b75),d=[],C=COS[MODES[mode].c];for(let i=0;i<58;i++)d.push(cw[3*i]*4+cw[3*i+1]*2+cw[3*i+2]);return[...C[0],...d.slice(0,29),...C[1],...d.slice(29),...C[2]]}
/* Phasenstetige FSK, n Abtastwerte je Symbol, f0 und Tonabstand 1/n in Zyklen je Abtastwert */
function phase(tones,f0,n){const N=79*n,d=new Float64Array(N);let ph=0;for(let i=0;i<N;i++){d[i]=ph;ph+=2*Math.PI*(f0+tones[Math.floor(i/n)]/n);if(ph>6.283185307179586)ph-=6.283185307179586}return d}
function wave(tones,f0,fs,mode){const d=phase(tones,f0/fs,Math.round(MODES[mode].T*fs)),N=d.length,o=new Float32Array(N),r=Math.round(fs*.01);for(let i=0;i<N;i++){const e=Math.min(i,N-1-i);o[i]=Math.sin(d[i])*(e<r?(1-Math.cos(Math.PI*e/r))/2:1)}return o}

/* ---- LDPC (Sum-Product) ---- */
const tov=NM.map(r=>new Float64Array(r.length)),toc=NM.map(r=>new Float64Array(r.length));
const okCrc=m=>crc12(m)===num(m,75,12)&&m.some(x=>x);
const zsum=new Float64Array(174);
function ldpc(llr){zsum.fill(0);for(const a of tov)a.fill(0);const cw=new Uint8Array(174),z=new Float64Array(174);let last=0,cnt=0;
  for(let it=0;it<=30;it++){let bad=0;for(let i=0;i<174;i++){let s=llr[i];for(const[a,b]of MN[i])s+=tov[a][b];z[i]=s;if(it>0&&it<4)zsum[i]+=s;cw[i]=s>0?1:0}
    for(const r of NM){let p=0;for(const c of r)p^=cw[c];bad+=p}
    if(!bad){const m=cw.slice(87);return okCrc(m)?m:null}
    if(it){if(bad<last)cnt=0;else cnt++;if(cnt>=5&&it>=10&&bad>15)return null}last=bad;
    for(let a=0;a<87;a++){const r=NM[a],t=toc[a],v=tov[a],L=r.length;for(let j=0;j<L;j++)t[j]=Math.tanh((v[j]-z[r[j]])/2);
      for(let j=0;j<L;j++){let p=1;for(let k=0;k<L;k++)if(k!==j)p*=t[k];p=Math.max(-.9999999,Math.min(.9999999,p));v[j]=-Math.log((1+p)/(1-p))}}}
  return null}


/* ---- Zweite Stufe: geordnete Statistik (OSD) ----
   Nimmt die 87 zuverlässigsten unabhängigen Bits als richtig an, kippt davon bis zu drei und behält das Codewort, das am besten zum Empfang passt. */
const GEN=(()=>{const g=new Uint32Array(87*6);for(let i=0;i<87;i++){for(let p=0;p<87;p++)if(PAR[p][i])g[i*6+(p>>5)]|=1<<(p&31);const c=87+i;g[i*6+(c>>5)]|=1<<(c&31)}return g})();
const osdG=new Uint32Array(87*6),osdR=new Uint32Array(87*3),osdT=new Float64Array(11*256);
function osd(llr,deep=40){const G=osdG,R=osdR,T=osdT;G.set(GEN);const ab=Array.from(llr,Math.abs),ix=ab.map((_,i)=>i).sort((a,b)=>ab[b]-ab[a]),piv=[],rest=[];
  for(const c of ix){const w=c>>5,m=1<<(c&31),n=piv.length;let q=n;while(q<87&&!(G[q*6+w]&m))q++;if(n>=87||q>=87){rest.push(c);continue}
    if(q!==n)for(let j=0;j<6;j++){const t=G[q*6+j];G[q*6+j]=G[n*6+j];G[n*6+j]=t}
    for(let k=0;k<87;k++)if(k!==n&&G[k*6+w]&m)for(let j=0;j<6;j++)G[k*6+j]^=G[n*6+j];piv.push(c)}
  const cw=new Uint32Array(6);for(let k=0;k<87;k++)if(llr[piv[k]]>0)for(let j=0;j<6;j++)cw[j]^=G[k*6+j];
  R.fill(0);const W=new Float64Array(88);let d0=0;for(let i=0;i<87;i++){const c=rest[i],w=c>>5,b=c&31;for(let k=0;k<87;k++)if(G[k*6+w]>>>b&1)R[k*3+(i>>5)]|=1<<(i&31);const bad=(cw[w]>>>b&1)!==(llr[c]>0?1:0);W[i]=bad?-ab[c]:ab[c];if(bad)d0+=ab[c]}
  for(let b=0;b<11;b++){const o=b*256;T[o]=0;for(let v=1;v<256;v++){const l=31-Math.clz32(v&-v);T[o+v]=T[o+(v&v-1)]+(W[b*8+l]||0)}}
  const sum=(x,y,z)=>T[x&255]+T[256+(x>>>8&255)]+T[512+(x>>>16&255)]+T[768+(x>>>24)]+T[1024+(y&255)]+T[1280+(y>>>8&255)]+T[1536+(y>>>16&255)]+T[1792+(y>>>24)]+T[2048+(z&255)]+T[2304+(z>>>8&255)]+T[2560+(z>>>16&255)];
  let best=d0,A=-1,B=-1,C=-1;const cost=piv.map(c=>ab[c]);
  /* piv ist nach Zuverlässigkeit geordnet, das unsicherste Bit steht hinten: Sobald allein das Kippen zu teuer ist, kann abgebrochen werden. */
  for(let a=86;a>=0;a--){const ca=d0+cost[a];const x=R[a*3],y=R[a*3+1],z=R[a*3+2],d=ca+sum(x,y,z);if(d<best){best=d;A=a;B=C=-1}
    for(let b=a-1;b>=0;b--){const cb=ca+cost[b];if(cost[a]+cost[b]>=best)break;const x2=x^R[b*3],y2=y^R[b*3+1],z2=z^R[b*3+2],e=cb+sum(x2,y2,z2);if(e<best){best=e;A=a;B=b;C=-1}
      if(b<=86-deep)continue;for(let c=b-1;c>86-deep;c--){if(cost[a]+cost[b]+cost[c]>=best)break;const f=cb+cost[c]+sum(x2^R[c*3],y2^R[c*3+1],z2^R[c*3+2]);if(f<best){best=f;A=a;B=b;C=c}}}}
  for(const k of[A,B,C])if(k>=0)for(let j=0;j<6;j++)cw[j]^=G[k*6+j];return Array.from({length:87},(_,i)=>cw[87+i>>5]>>>(87+i&31)&1)}
/* ---- Dekodieren ---- */
/* Gefensterter Sinc: von 12800 Hz auf die Rechenrate der Betriebsart */
function resample(x,mode){const M=MODES[mode],k=M.T/.16,n=Math.round(M.P*FS/k),o=new Float64Array(n);if(k===1){for(let i=0;i<n;i++)o[i]=x[i]||0;return o}
  const cut=Math.min(1,1/k)*.98,h=Math.ceil(12/cut);for(let i=0;i<n;i++){const p=i*k,a=Math.ceil(p-h),b=Math.floor(p+h);let s=0;for(let j=Math.max(0,a);j<=b&&j<x.length;j++){const u=p-j,v=Math.PI*u*cut;s+=x[j]*(Math.abs(v)<1e-9?1:Math.sin(v)/v)*(.5+.5*Math.cos(Math.PI*u/h))}o[i]=s*cut}return o}
const TS=512;
/* Leistung je Zeitschritt und Frequenz (3,125 Hz), Fenster win und Schritt hop in Abtastwerten */
function spec(x,win,hop,NF){const nt=Math.floor((x.length-win)/hop)+1,S=new Float32Array(nt*NF),re=new Float64Array(4096),im=new Float64Array(4096);
  for(let t=0;t<nt;t+=2){re.fill(0);im.fill(0);const o=Math.round(t*hop),p=Math.round((t+1)*hop),two=t+1<nt;for(let i=0;i<win;i++){re[i]=x[o+i];if(two)im[i]=x[p+i]||0}fft(re,im);
    for(let k=1;k<NF;k++){const a=re[k],b=im[k],c=re[4096-k],d=im[4096-k];S[t*NF+k]=((a+c)**2+(b-d)**2)/4;if(two)S[(t+1)*NF+k]=((a-c)**2+(b+d)**2)/4}}
  return{S,nt}}
function candidates(x,minSync,CO,NF,lo){const NMAX=x.length,{S,nt}=spec(x,NSPS,TS,NF);
  const A=new Float32Array(nt*NF);for(let t=0;t<nt;t++)for(let k=0;k<NF-14;k++){let s=0;for(let j=0;j<7;j++)s+=S[t*NF+k+2*j];A[t*NF+k]=s}
  const c=[],T0=-25,T1=Math.floor((NMAX-79*NSPS)/TS)+17;const row=new Float64Array(T1-T0+1);
  for(let f=lo;f<NF-16;f++){for(let t0=T0;t0<=T1;t0++){const s=[0,0,0],a=[0,0,0];for(let b=0;b<3;b++)for(let j=0;j<7;j++){const t=t0+4*(BLK[b]+j);if(t<0||t>=nt)continue;s[b]+=S[t*NF+f+2*CO[b][j]];a[b]+=A[t*NF+f]}
      const q=(i,k)=>{let p=0,r=0;for(let b=i;b<k;b++){p+=s[b];r+=a[b]}return p/((r-p)/6+1e-30)};row[t0-T0]=Math.max(q(0,3),q(1,3),q(0,2)*.9)}
    let used=-99;for(let n=0;n<2;n++){let b=-1;for(let i=0;i<row.length;i++)if(Math.abs(i-used)>4&&(b<0||row[i]>row[b]))b=i;c.push({f:f*3.125,t:(b+T0)*.04,s:row[b]});used=b}}
  const base=c.map(x=>x.s).sort((a,b)=>a-b)[Math.floor(c.length*.4)];for(const x of c)x.s/=base;c.sort((a,b)=>b.s-a.s);
  const o=[];for(const x of c){if(x.s<minSync||o.length>=400)break;if(!o.some(y=>Math.abs(y.f-x.f)<4&&Math.abs(y.t-x.t)<.05))o.push(x)}return o}
const DF=FS/262144,TW=[0,1,2,3,4,5,6,7].map(k=>{const c=[],s=[];for(let n=0;n<32;n++){c.push(Math.cos(2*Math.PI*k*n/32));s.push(-Math.sin(2*Math.PI*k*n/32))}return{c,s}});
function baseband(X,f0){const re=new Float64Array(4096),im=new Float64Array(4096),i0=Math.round(f0/DF),lo=-Math.round(9.4/DF),hi=Math.round(53.1/DF),T=100;
  for(let k=lo;k<=hi;k++){const j=i0+k;if(j<1||j>131071)continue;const e=Math.min(k-lo,hi-k),w=e<T?(1-Math.cos(Math.PI*e/T))/2:1,m=k&4095;re[m]=X.re[j]*w;im[m]=X.im[j]*w}
  fft(re,im,true);return{re,im}}
function corr(B,o,k,d){let a=0,b=0;const{c,s}=TW[k];for(let n=0;n<32;n++){const i=o+n;if(i<0||i>4095)continue;let wr=c[n],wi=s[n];if(d){const q=-2*Math.PI*d*n/200,x=Math.cos(q),y=Math.sin(q),z=wr*x-wi*y;wi=wr*y+wi*x;wr=z}a+=B.re[i]*wr-B.im[i]*wi;b+=B.re[i]*wi+B.im[i]*wr}return[a,b]}
function sync(B,o,d,CO){let p=0;for(let b=0;b<3;b++)for(let j=0;j<7;j++){const[r,i]=corr(B,o+32*(BLK[b]+j),CO[b][j],d);p+=r*r+i*i}return p}
function peak(B,o,r,st,CO){let b=o,m=-1;for(let i=o-r;i<=o+r;i+=st){const p=sync(B,i,0,CO);if(p>m){m=p;b=i}}return b}
function soft(cr,ci,ns,norm){const L=new Float64Array(174),N=1<<(3*ns),nb=3*ns;
  for(let h=0;h<2;h++)for(let k=0;k<29;k+=ns){const b1=new Float64Array(nb).fill(-1),b0=new Float64Array(nb).fill(-1),s0=(h?43:7)+k;let mx=0;
    for(let v=0;v<N;v++){let a=0,b=0;for(let j=0;j<ns;j++){const s=s0+j;if(k+j>28)break;const t=v>>(3*(ns-1-j))&7;a+=cr[s*8+t];b+=ci[s*8+t]}const m=Math.sqrt(a*a+b*b);if(m>mx)mx=m;for(let q=0;q<nb;q++)if(v>>(nb-1-q)&1){if(m>b1[q])b1[q]=m}else if(m>b0[q])b0[q]=m}
    for(let q=0;q<nb;q++){if(k+Math.floor(q/3)>28)break;L[h*87+3*k+q]=(b1[q]-b0[q])/(norm?mx||1:1)}}
  let a=0,b=0;for(const v of L){a+=v;b+=v*v}const sd=Math.sqrt(Math.max(1e-30,b/174-(a/174)**2));for(let i=0;i<174;i++)L[i]*=2.83/sd;return L}
function subtract(x,tones,f0,t0){const NMAX=x.length,d=phase(tones,f0/FS,NSPS),N=d.length,o=Math.round(t0*FS),ar=new Float64Array(N+1),ai=new Float64Array(N+1);
  for(let i=0;i<N;i++){const v=o+i>=0&&o+i<NMAX?x[o+i]:0;ar[i+1]=ar[i]+v*Math.cos(d[i]);ai[i+1]=ai[i]-v*Math.sin(d[i])}
  const box=(a,h)=>{const r=new Float64Array(N+1);for(let i=0;i<N;i++){const p=Math.max(0,i-h),q=Math.min(N,i+h+1);r[i+1]=r[i]+(a[q]-a[p])/(q-p)}return r};
  const br=box(ar,1100),bi=box(ai,1100),h=1100;for(let i=0;i<N;i++){const j=o+i;if(j<0||j>=NMAX)continue;const p=Math.max(0,i-h),q=Math.min(N,i+h+1),a=(br[q]-br[p])/(q-p),b=(bi[q]-bi[p])/(q-p);x[j]-=2*(a*Math.cos(d[i])-b*Math.sin(d[i]))}}
/* Anteil der Leistung, der in den 58 Nutzsymbolen auf den Tönen dieses Codeworts liegt */
function share(pw,m){const c=cwOf(m.slice(0,75));let q=0;for(let i=0;i<58;i++){const o=(i<29?7+i:14+i)*8;let t=1e-30;for(let u=0;u<8;u++)t+=pw[o+u];q+=pw[o+c[3*i]*4+c[3*i+1]*2+c[3*i+2]]/t}return q/58}
const hard=(m,L)=>{const c=cwOf([...m].slice(0,75));let n=0;for(let i=0;i<174;i++)n+=(L[i]>0?1:0)!==c[i];return n};
/* Rauschen je Ton neben dem Signal, aus dem Spektrum: Median in vier Fenstern links und rechts, davon das zweitkleinste. Anders als die Nachbartöne enthält das keine Reste
   des Signals selbst, sonst kämen starke Signale zu niedrig heraus. Belegte Fenster fallen so meist heraus.
   Außerhalb von 300 bis 2800 Hz dämpft der Empfangsfilter das Rauschen, dort wird nur gemessen, wenn sonst nichts bleibt. k: Zeitdehnung der Betriebsart. */
function noiseAt(X,f,len,k=1){const D=[-300,-150,60,210],inside=D.filter(d=>f+d>=300*k&&f+d+140<=2800*k),m=(inside.length>1?inside:D).map(d=>{const a=Math.max(8,Math.round((f+d)/DF)),b=Math.min(131071,a+Math.round(140/DF)),v=[];for(let j=a;j<b;j+=3)v.push(X.re[j]**2+X.im[j]**2);return v.length<99?1/0:v.sort((p,q)=>p-q)[v.length>>1]/Math.LN2}).sort((p,q)=>p-q);
  return m[1]*131072*262144/len}
/* ---- Was ist sonst noch zu hören? ----
   FT8, FT4 und JS8 senden an festen Stellen bekannte Tonfolgen. Gezählt wird, an wie vielen dieser Stellen der erwartete Ton der stärkste ist.
   Liefert Tonhöhen in Hz. Gelesen wird davon nichts. */
const SYNC={ft8:{win:2048,hop:512,n:8,step:2,df:1,bw:50,len:79,min:14,at:[0,36,72].flatMap(o=>[3,1,4,0,6,5,2].map((t,j)=>[o+j,t]))},
  js8:{win:2048,hop:512,n:8,step:2,df:1,bw:50,len:79,min:14,at:[0,36,72].flatMap(o=>COS[0][0].map((t,j)=>[o+j,t]))},
  ft4:{win:614,hop:153.6,n:4,step:20/3,df:2,bw:84,len:103,min:15,at:[[0,1,3,2],[1,0,2,3],[2,3,1,0],[3,2,0,1]].flatMap((c,b)=>c.map((t,j)=>[b*33+j,t]))}};
function survey(x,hits=[]){const NF=1000,out={},cache={};
  for(const[name,P]of Object.entries(SYNC)){const{S,nt}=cache[P.win]??=spec(x,P.win,P.hop,NF),off=Array.from({length:P.n},(_,t)=>Math.round(t*P.step)),miss=P.at.length-P.min,L=[];
    for(let t0=0;t0+4*P.len<=nt+4;t0++)for(let f=48;f<NF-24;f+=P.df){let bad=0,a=0,b=0;for(const[s,t]of P.at){const o=(t0+4*s)*NF+f;if(t0+4*s>=nt){bad++;continue}const v=S[o+off[t]];a+=v;for(const q of off){b+=S[o+q];if(S[o+q]>v){bad++;break}}if(bad>miss)break}
        if(bad<=miss)L.push({f:f*3.125,n:P.at.length-bad+a/(b+1e-30),bad})}
    L.sort((p,q)=>q.n-p.n);const u=out[name]=[];for(const c of L)if(!u.some(f=>Math.abs(f-c.f)<P.bw*.8))u.push(c.f);
    if(name==='ft4'&&u.length===1&&L[0].bad)u.length=0} // Ein einzelnes, nicht ganz passendes FT4 kann Zufall sein
  /* Ein Signal gehört nur zu einer Art. Gelesenes ist nicht unlesbar. */
  out.js8=out.js8.filter(f=>!hits.some(h=>Math.abs(h.f-f)<40)&&!out.ft8.some(g=>Math.abs(g-f)<20));for(const k in out)out[k]=out[k].map(Math.round).sort((a,b)=>a-b);return out}
/* ---- Vorwissen nutzen ----
   Ein Rahmen „X: ICH KOMMANDO“ besteht zum großen Teil aus Bits, die vorher feststehen.
   toMe: 75 Bits, unbekannte sind null. Damit sucht die Fehlerkorrektur nur noch unter Rahmen, die an das eigene Rufzeichen gehen. */
function force(L,toMe){const o=L.slice();for(let i=0;i<75;i++)if(toMe[i]!==null)o[87+i]=toMe[i]?60:-60;return o}
/* Kommandorahmen, wie sie in einem Gespräch vorkommen, b: 72 Bits „X: ICH“ mit beliebigem Kommando.
   Ohne Weiterleitung, Postfach und Heartbeat-Antwort: Je kürzer die Liste, desto sicherer das Ergebnis. */
const TALK=[0,2,3,4,6,7,8,9,14,15,16,17,18,19,20,21,22,23,25,26,27,28,30,31];
function frames(b){const o=[];for(const c of TALK)for(let x=c===25?1:0;x<(c===25?63:1);x++)for(const last of[0,1]){const m=b.slice(0,72);for(let i=0;i<5;i++)m[59+i]=c>>(4-i)&1;for(let i=0;i<6;i++)m[66+i]=x>>(5-i)&1;m.push(0,last,1);o.push(m)}return o}
/* Obere Schranke (Chernoff) für ln der Wahrscheinlichkeit, dass ein beliebiges anderes Codewort auf den Symbolen ix so gut passt. Gilt für Rauschen und für fremde Signale. */
function lnP(sh,tn,ix){let q=0,best=0;for(const i of ix)q+=sh[i*8+tn[i]];for(const l of[2,4,6,8,11,15,20,28]){let k=0;for(const i of ix){let e=0;for(let t=0;t<8;t++)e+=Math.exp(l*sh[i*8+t]);k+=Math.log(e/8)}best=Math.min(best,k-l*q)}return best}
/* Symbole, die von keinem anderen Rahmen vorherbestimmt sind: Prüfbits (7..35) und der Teil ab dem Kommando (62..71) */
const ALLSYM=Array.from({length:79},(_,i)=>i),OWNSYM=[...ALLSYM.slice(7,36),...ALLSYM.slice(63,72)];
function partner(X,w,mode,k,lim){const M=MODES[mode],CO=COS[M.c],P=[],pw=new Float64Array(632),sh=new Float64Array(632),n0=Math.round((w.dt+M.D)/k*200);
  const symb=(B,o,s)=>{let t=1e-30;for(let u=0;u<8;u++){const[a,b]=corr(B,o+32*s,u,0);t+=pw[s*8+u]=a*a+b*b}for(let u=0;u<8;u++)sh[s*8+u]=pw[s*8+u]/t};
  for(let d=-7;d<=7;d+=1){const f=w.f*k+d,B=baseband(X,f);for(let o=n0-60;o<=n0+60;o+=5){let q=0;for(let b=0;b<3;b++)for(let j=0;j<7;j++){const s=BLK[b]+j;symb(B,o,s);q+=sh[s*8+CO[b][j]]}P.push({f,o,q,B})}}
  P.sort((a,b)=>b.q-a.q);const use=[];for(const p of P){if(use.length>=5)break;if(!use.some(u=>Math.abs(u.f-p.f)<2.5&&Math.abs(u.o-p.o)<12))use.push(p)}
  w.tn??=frames(w.b).map(b=>({b,tn:tonesOf(b,mode)}));let best=null;
  for(const p of use)for(const[df,dt]of[[0,0],[0,-3],[0,3],[-.5,0],[.5,0]]){const B=df?baseband(X,p.f+df):p.B,o=p.o+dt;for(let s=0;s<79;s++)symb(B,o,s);let a=null,z=0;for(const h of w.tn){let q=0;for(let s=0;s<79;s++)q+=sh[s*8+h.tn[s]];if(!a||q>a.q){z=a?a.q:0;a={q,h}}else if(q>z)z=q}
      if(!best||a.q>best.q)best={q:a.q,gap:a.q-z,h:a.h,all:lnP(sh,a.h.tn,ALLSYM),own:lnP(sh,a.h.tn,OWNSYM),f:p.f+df,o,pw:pw.slice()}}
  return best&&(lim.raw||best.all<=lim.all&&best.own<=lim.own&&best.gap>=lim.gap)?best:null}
/* input: ein Durchgang bei 12800 Hz ab Beginn. Liefert Rahmen {bits(72),type,snr,dt,f}, Text entsteht erst in JS8Msg. */
function decode(input,mode,onHit,opt={}){const{passes=2,budget=5000,minSync=1.15,maxHard=38,minFit=.315,minMe=.31,toMe=null,known=[],lim={all:-20,own:-11.5,gap:.8}}=opt,M=MODES[mode],k=M.T/.16,CO=COS[M.c],T=Date.now(),x=resample(input,mode),out=[],seen=new Set();let X=null;
  const NF=Math.min(2030,Math.ceil(3000*k/3.125)+16),lo=Math.max(4,Math.round(150*k/3.125));
  for(let p=0;p<passes;p++){let found=0;const cand=candidates(x,minSync,CO,NF,lo);if(!cand.length)break;const re=new Float64Array(262144),im=new Float64Array(262144);re.set(x);fft(re,im);X={re,im};const subs=[];
    for(const c of cand){if(Date.now()-T>budget)break;if(subs.some(s=>Math.abs(s.f-c.f)<3.2&&Math.abs(s.t-c.t)<.06))continue;
      let B=baseband(X,c.f),o=peak(B,Math.round(c.t*200),8,1,CO),bd=0,m=-1;for(let d=-3;d<=3;d+=.5){const q=sync(B,o,d,CO);if(q>m){m=q;bd=d}}
      const f=c.f+bd;B=baseband(X,f);o=peak(B,o,4,1,CO);
      const cr=new Float64Array(632),ci=new Float64Array(632),pw=new Float64Array(632);let ok=0;
      for(let s=0;s<79;s++){let bt=0;for(let t=0;t<8;t++){const[a,b]=corr(B,o+32*s,t,0),i=s*8+t;cr[i]=a;ci[i]=b;pw[i]=a*a+b*b;if(pw[i]>pw[s*8+bt])bt=t}for(let b=0;b<3;b++)if(s>=BLK[b]&&s<BLK[b]+7&&CO[b][s-BLK[b]]===bt)ok++}
      if(ok<=6)continue;
      let msg=null,L1=null,osdOn=false,ap=0;const zs=[];for(const[ns,no]of[[1,0],[2,0],[3,0],[1,1]]){const L=soft(cr,ci,ns,no);L1=L1||L;msg=ldpc(L);zs.push(L,zsum.slice());if(msg&&hard(msg,L1)>maxHard)msg=null;if(msg)break}
      if(!msg&&ok>=8){ // Zweite Stufe. Ihr Ergebnis gilt nur, wenn genug Leistung auf den vermuteten Tönen liegt (Rauschen: höchstens 0,318 in 21000 Versuchen, echte Signale meist über 0,34).
        let best=minFit;for(const m of new Map(zs.map(L=>osd(L)).filter(okCrc).map(m=>[m.join(''),m])).values()){const q=share(pw,m);if(q>best){best=q;msg=m;osdOn=true}}
        if(!msg&&toMe){let best=minMe;for(let i=0;i<zs.length;i+=2){const L=force(zs[i],toMe),m=ldpc(L)||osd(L);if(!okCrc(m)||toMe.some((b,i)=>b!==null&&b!==m[i]))continue;const q=share(pw,m);if(opt.dbg)opt.dbg({me:q,ok,m:[...m].slice(0,72).join('')});if(q>best){best=q;msg=m;ap=1}}}}
      if(!msg)continue;const b75=[...msg].slice(0,75),tones=tonesOf(b75,mode);subs.push({f:c.f,t:c.t,tones,f0:Math.round(f/DF)*DF,t0:o/200});found++;
      const key=b75.join('')+Math.round(f/12);if(seen.has(key))continue;seen.add(key);let sg=0,nz=0;for(let s=0;s<79;s++){sg+=pw[s*8+tones[s]];nz+=pw[s*8+(tones[s]+4)%8]}
      nz=Math.min(nz,79*noiseAt(X,f,x.length,k));const snr=Math.max(-30,Math.min(31,Math.round(10*Math.log10(Math.max(1e-3,sg/(nz+1e-30)-1))-26-10*Math.log10(k)))),r={bits:b75.slice(0,72),type:num(b75,72,3),snr,dt:+(o/200*k-M.D).toFixed(2),f:Math.round(f/k),mode,hard:hard(msg,L1),osd:osdOn,ap};out.push(r);onHit&&onHit(r)}
    if(!found||Date.now()-T>budget)break;if(p<passes-1)for(const s of subs)subtract(x,s.tones,s.f0,s.t0)}
  /* Bekannte Gegenstationen, von denen in diesem Durchgang nichts gelesen wurde, auf ihrer letzten Tonhöhe suchen */
  if(!X&&known.length){const re=new Float64Array(262144),im=new Float64Array(262144);re.set(x);fft(re,im);X={re,im}}
  if(X)for(const w of known){if(out.some(h=>Math.abs(h.f-w.f)<12))continue;const p=partner(X,w,mode,k,lim);if(!p)continue;let sg=0;for(let s=0;s<79;s++)sg+=p.pw[s*8+p.h.tn[s]];
      const nz=79*noiseAt(X,p.f,x.length,k),r={bits:p.h.b.slice(0,72),type:num(p.h.b,72,3),snr:Math.max(-30,Math.min(31,Math.round(10*Math.log10(Math.max(1e-3,sg/(nz+1e-30)-1))-26-10*Math.log10(k)))),dt:+(p.o/200*k-M.D).toFixed(2),f:Math.round(p.f/k),mode,hard:0,osd:false,ap:2,q:[p.all,p.own,p.gap]};out.push(r);onHit&&onHit(r)}
  return out}
return{FS,MODES,tonesOf,wave,decode,survey,crc12}}
