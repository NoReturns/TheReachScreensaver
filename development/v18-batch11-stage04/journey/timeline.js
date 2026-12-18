// Stage 04 R1: one continuous journey from Sol to the cosmic microwave background and back.
// One address -> one state. Frame n and LAST-n share a state, so the return retraces the outbound path.
export const TURN=1800,LAST=2*TURN
export const LAST_SCATTERING_GPC=13.86,HORIZON_GPC=14.14,FIRST_GALAXIES_GPC=10.4
const S=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}

/** Monotone cubic (Fritsch-Carlson) through keys [frame, value]: continuous speed, no overshoot. */
function pchip(keys){
 const n=keys.length,x=keys.map(k=>k[0]),y=keys.map(k=>k[1]),d=[],m=new Array(n).fill(0)
 for(let i=0;i<n-1;i++)d.push((y[i+1]-y[i])/(x[i+1]-x[i]))
 for(let i=1;i<n-1;i++)if(d[i-1]*d[i]>0){const w1=2*(x[i+1]-x[i])+(x[i]-x[i-1]),w2=(x[i+1]-x[i])+2*(x[i]-x[i-1]);m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i])}
 return t=>{
  if(t<=x[0])return y[0];if(t>=x[n-1])return y[n-1]
  let i=0;while(t>x[i+1])i++
  const h=x[i+1]-x[i],s=(t-x[i])/h,s2=s*s,s3=s2*s
  return (2*s3-3*s2+1)*y[i]+(s3-2*s2+s)*h*m[i]+(-2*s3+3*s2)*y[i+1]+(s3-s2)*h*m[i+1]
 }
}

// log10 of the camera's distance from Sol in parsecs. Speed eases at the Milky Way and the web.
const logD=pchip([[0,-3.3],[50,-3.3],[330,1.9],[520,4.35],[600,4.62],[730,6.3],[920,7.9],[1100,9.0],[1500,9.1],[TURN,9.12]])
// Observed volume: grows with the camera's scale, then deepens in lookback until the microwave sky.
const deep=pchip([[0,0],[1100,0],[1460,10.6],[1600,13.86],[TURN,13.9]])

export function state(n){
 const j=Math.min(n,LAST-n),D=10**logD(j)
 return {n,j,D,
  // Azimuth about Galactic north and elevation from it. Both settle before the turn.
  az:.95*S(0,TURN,j)-.25,
  el:1.05-.45*S(250,620,j),
  // Sol-centred radius (pc) inside which structure is shown. Always several times the camera distance.
  front:Math.max(3.5*D,5e4,deep(j)*1e9),
  cmb:S(1530,1700,j),           // microwave sky brightens as the front reaches last scattering
  focus:1,                      // full angular resolution throughout
 }
}
