// Draws public/images/home/footer-paddy-field.webp, the footer's misty paddy field, in Primary Brand Green over
// the footer's mint. Seeded, so it always gives the same picture. Run: node scripts/make-footer-field.mjs
import sharp from "sharp";

let s=7; const r=()=>((s=(s*16807)%2147483647)/2147483647), R=(a,b)=>a+(b-a)*r();
const W=2400,H=560,HZ=250,G="#2E7D32",D="#1B5E20"; const f=n=>n.toFixed(1);
// 0 at the edges, 1 in the middle
const mid=x=>{const t=1-Math.abs(x/W-.5)*2;return Math.min(1,Math.max(0,(t-.15)/.6))};
function trees(n,h,hMid){let o="";for(let i=0;i<n;i++){const x=R(-40,W+40),k=(h*(1-mid(x))+hMid*mid(x))*(.55+.45*Math.sin(x/97)*Math.sin(x/41)+R(0,.35));for(let j=0;j<4;j++)o+=`<circle cx="${f(x+R(-18,18))}" cy="${f(HZ-k*R(.2,.75))}" r="${f(Math.max(3,k*R(.2,.38)))}"/>`;}
return o+`<rect x="0" y="${HZ-hMid*.35}" width="${W}" height="${hMid*.35+4}"/>`}
function palm(x,h,lean){const tx=x+lean,ty=HZ-h;let o=`<path d="M${x-4} ${HZ+4} Q${x+lean*.2} ${HZ-h*.5} ${tx-1.5} ${ty} L${tx+1.5} ${ty} Q${x+lean*.2+6} ${HZ-h*.5} ${x+4} ${HZ+4}Z"/>`;
const n=10;for(let i=0;i<n;i++){const a=Math.PI*(1.16-1.32*i/(n-1))+R(-.1,.1),L=h*R(.4,.52),ex=tx+Math.cos(a)*L,ey=ty-Math.sin(a)*L*.5+L*.42*Math.abs(Math.cos(a)),cx=tx+Math.cos(a)*L*.55,cy=ty-Math.sin(a)*L*.62-L*.2;
o+=`<path d="M${f(tx)} ${f(ty)} Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}" fill="none" stroke-width="1.6"/>`;
for(let t=.12;t<1;t+=.055){const u=1-t,px=u*u*tx+2*u*t*cx+t*t*ex,py=u*u*ty+2*u*t*cy+t*t*ey,l=L*.2*Math.sin(Math.PI*Math.min(1,t*.8+.18)),dx=Math.cos(a)*l*.45;
o+=`<path d="M${f(px)} ${f(py)}l${f(dx)} ${f(l*.85)}M${f(px)} ${f(py)}l${f(dx+l*.3)} ${f(-l*.18)}" fill="none" stroke-width="1.3"/>`}}return o}
let blades="",water="",bunds="";
for(let i=0;i<34;i++){const t=(i/34)**1.7,y=HZ+6+t*(H-HZ);const w=R(220,900),x=R(-200,W);water+=`<ellipse cx="${f(x+w/2)}" cy="${f(y)}" rx="${f(w/2)}" ry="${f(1.2+t*7)}"/>`}
for(let i=0;i<9;i++){const t=((i+.6)/9)**1.8,y=HZ+4+t*(H-HZ),a=R(-8,8)*(1+t*2);bunds+=`<path d="M0 ${f(y)} C${W*.25} ${f(y+a)} ${W*.35} ${f(y-a)} ${W*.5} ${f(y+a*.4)} S${W*.8} ${f(y-a*1.4)} ${W} ${f(y+a)}" stroke-width="${f(1.5+t*7)}"/>`}
for(let k=0;k<30;k++){const t=(k/29)**1.55,y=HZ+8+t*(H-HZ+14),h=3+t*30,step=3.2+t*5.5;for(let x=-10;x<W+10;x+=step*R(.6,1.4)){if(r()<.22+.12*Math.sin(x/130+k))continue;const l=h*R(.6,1.15);blades+=`<path d="M${f(x)} ${f(y+R(-2,2)*(1+t*3))}q${f(R(-1,1)*h*.1)} ${f(-l*.6)} ${f(R(-1,1)*h*.34)} ${f(-l)}" stroke-width="${f(.6+t*1.3)}" stroke-opacity="${f(R(.35,1))}"/>`}}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${G}" stop-opacity=".10"/><stop offset="1" stop-color="${G}" stop-opacity=".30"/></linearGradient>
<linearGradient id="m" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<radialGradient id="c" cx=".5" cy=".62" r=".5" gradientTransform="translate(.5 0) scale(.86 1) translate(-.5 0)"><stop offset="0" stop-color="#000"/><stop offset=".45" stop-color="#1a1a1a"/><stop offset="1" stop-color="#fff"/></radialGradient>
<mask id="k"><rect width="${W}" height="${H}" fill="#fff"/><rect width="${W}" height="${H}" fill="url(#c)"/></mask><mask id="k2"><rect width="${W}" height="${H}" fill="#fff"/><rect width="${W}" height="${H}" fill="url(#c)" opacity=".6"/></mask><filter id="b"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="b1"><feGaussianBlur stdDeviation=".7"/></filter></defs>
<rect y="${HZ}" width="${W}" height="${H-HZ}" fill="url(#g)" mask="url(#k2)"/>
<g mask="url(#k)"><g fill="${G}" opacity=".17" filter="url(#b)">${trees(260,64,20)}</g>
<g fill="${D}" opacity=".20" filter="url(#b)">${trees(150,44,4)}</g>
<g fill="${D}" stroke="${D}" opacity=".36" filter="url(#b1)">${palm(62,104,-10)}${palm(92,122,10)}${palm(182,80,6)}${palm(2290,94,-10)}${palm(2324,118,12)}</g>
<g fill="${D}" stroke="${D}" opacity=".20" filter="url(#b1)">${palm(676,62,5)}${palm(1890,54,-4)}</g>
<g fill="none" stroke="${D}" opacity=".13" filter="url(#b)">${bunds}</g><g fill="none" stroke="${G}" stroke-linecap="round" opacity=".34">${blades}</g>
<g fill="#fff" opacity=".30" filter="url(#b)">${water}</g></g>
<rect y="${HZ-60}" width="${W}" height="110" fill="url(#m)"/></svg>`;
sharp(Buffer.from(svg),{limitInputPixels:false,unlimited:true}).flatten({background:"#F0F9F4"}).webp({quality:66,effort:6}).toFile("public/images/home/footer-paddy-field.webp").then((i) => console.log(`${i.width}x${i.height}, ${i.size} bytes`));
