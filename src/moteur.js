// Moteur : incruste un QR dans une image en ne corrigeant la luminosité que là où il le faut.
const lum=(d,i)=>.299*d[i]+.587*d[i+1]+.114*d[i+2];
const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
function matrice(QR,lien,fin,mask){
  const o={errorCorrectionLevel:'H',maskPattern:mask};
  try{return QR.create(lien,{...o,version:fin}).modules}catch(e){return QR.create(lien,o).modules}
}
// 1 = repère de coin (avec séparateur), 2 = synchro ou alignement, 0 = donnée
function roles(n){
  const v=(n-17)/4,r=new Uint8Array(n*n),al=[];
  if(v>1){const k=Math.floor(v/7)+2,pas=v===32?26:Math.ceil((n-13)/(2*k-2))*2;al.push(6);for(let p=n-7,i=0;i<k-1;i++,p-=pas)al.splice(1,0,p)}
  for(let l=0;l<n;l++)for(let c=0;c<n;c++){
    if((l<8&&c<8)||(l<8&&c>=n-8)||(l>=n-8&&c<8))r[l*n+c]=1;
    else if(l===6||c===6)r[l*n+c]=2;
    else for(const a of al)for(const b of al)if(Math.abs(l-a)<3&&Math.abs(c-b)<3&&!((a===6&&b===6)||(a===6&&b===n-7)||(a===n-7&&b===6)))r[l*n+c]=2;
  }
  return r;
}
// Couleur voulue dans un repère de coin, au pixel près : anneaux droits ou arrondis.
function oeil(n,y,x,rond){
  if(y>=n-8)y-=n-7;if(x>=n-8)x-=n-7; // ramené au repère en haut à gauche
  const u=Math.abs(x-3.5),v=Math.abs(y-3.5),dans=(h,r)=>{if(!rond)r=0;const a=u-h+r,b=v-h+r;return a<=0||b<=0?u<=h&&v<=h:Math.hypot(a,b)<=r};
  return dans(3.5,1.7)&&(!dans(2.5,1.1)||dans(1.5,.8));
}
// img : {data,width,height} carré de côté (n+2q)*P. deg : 0 très visible, 1 presque invisible.
function incruster(img,mat,q,P,deg,forme,marge,yeux,prot){
  const n=mat.size,N=n+2*q,W=N*P,d=img.data,out=new Uint8ClampedArray(d),R=roles(n);
  const moy=new Float32Array(N*N);
  for(let l=0;l<N;l++)for(let c=0;c<N;c++){let s=0,k=0;const p=Math.max(1,P>>3);
    for(let y=l*P+(P>>2);y<(l+1)*P-(P>>2);y+=p)for(let x=c*P+(P>>2);x<(c+1)*P-(P>>2);x+=p){s+=lum(d,(y*W+x)*4);k++}
    moy[l*N+c]=s/k}
  // moyenne locale sur 7 x 7 modules : c'est le seuil que cherchera le lecteur
  const loc=new Float32Array(N*N),r=3;
  for(let l=0;l<N;l++)for(let c=0;c<N;c++){let s=0,k=0;for(let y=Math.max(0,l-r);y<=Math.min(N-1,l+r);y++)for(let x=Math.max(0,c-r);x<=Math.min(N-1,c+r);x++){s+=moy[y*N+x];k++}loc[l*N+c]=s/k}
  const e=Math.pow(1-deg,1.35),D=9+118*e,ray=.36+.14*(1-deg),flou=.03+.2*deg;
  let effort=0;
  for(let l=0;l<N;l++)for(let c=0;c<N;c++){
    const a=l-q,b=c-q,dans=a>=0&&b>=0&&a<n&&b<n;
    if(!dans&&marge){for(let y=l*P;y<(l+1)*P;y++)for(let x=c*P;x<(c+1)*P;x++){const i=(y*W+x)*4;out[i]=out[i+1]=out[i+2]=255}continue}
    if(!dans&&(a<-1||b<-1||a>n||b>n))continue; // liseré clair d'un module autour du code
    const noir=dans&&!!mat.data[a*n+b],role=dans?R[a*n+b]:1;
    const dd=D*(role===1?1.3:role===2?1.15:1);
    const t=Math.min(250-dd,Math.max(8+dd,loc[l*N+c]));
    const m=moy[l*N+c];
    const force=dans&&role!==1&&prot?1-.9*prot[a*n+b]:1,coin=dans&&role===1;
    const vers=no=>no?Math.min(0,t-dd-m):Math.max(0,t+dd-m);
    const s=vers(noir)*force;
    if(!s&&!coin)continue; effort+=Math.abs(s);
    const plein=role===1||forme==='carre'&&deg<.5;
    for(let y=0;y<P;y++)for(let x=0;x<P;x++){
      let w=1,sp=s;
      if(coin)sp=vers(oeil(n,a+(y+.5)/P,b+(x+.5)/P,yeux==='rond'));
      if(!plein){const u=(x+.5)/P-.5,v=(y+.5)/P-.5,z=forme==='carre'?Math.max(Math.abs(u),Math.abs(v)):Math.hypot(u,v),rr=role===2?.5:ray;w=1-smooth(rr-flou,rr+.02,z)}
      if(w<=0)continue;
      const i=((l*P+y)*W+c*P+x)*4,L=lum(d,i);
      // on garde le détail de l'image, resserré quand l'incrustation est forte
      const L2=L+w*(sp+(1-deg)*.75*force*(m-L));
      if(L2<L){const k=Math.max(0,L2)/Math.max(L,1);for(let j=0;j<3;j++)out[i+j]=d[i+j]*k}
      else{const k=Math.min(1,(L2-L)/Math.max(1,255-L));for(let j=0;j<3;j++)out[i+j]=d[i+j]+(255-d[i+j])*k}
    }
  }
  return {data:out,width:W,height:W,effort:effort/(N*N)};
}
// Transparence : un QR noir et blanc ordinaire posé en calque, dont on baisse l'opacité.
function calque(img,mat,q,P,deg,marge,yeux,prot){
  const R=roles(mat.size);
  const n=mat.size,N=n+2*q,W=N*P,d=img.data,out=new Uint8ClampedArray(d),al=1-.95*deg;
  for(let y=0;y<W;y++){const a=(y/P|0)-q;for(let x=0;x<W;x++){const b=(x/P|0)-q,i=(y*W+x)*4,dans=a>=0&&b>=0&&a<n&&b<n;
    if(!dans&&marge){out[i]=out[i+1]=out[i+2]=255;continue}
    if(a<-1||b<-1||a>n||b>n)continue;
    const ro=dans?R[a*n+b]:0,f=dans&&ro!==1&&prot?al*(1-.9*prot[a*n+b]):al;
    const v=(ro===1?oeil(n,(y+.5)/P-q,(x+.5)/P-q,yeux==='rond'):dans&&mat.data[a*n+b])?0:255;for(let j=0;j<3;j++)out[i+j]=d[i+j]*(1-f)+v*f}}
  return {data:out,width:W,height:W,effort:0};
}
if(typeof module!=='undefined')module.exports={matrice,incruster,calque,roles,lum};
