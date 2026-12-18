// One state for each moment of the journey. Distance from Earth is the only coordinate: every layer is a function of it, so the
// return retraces the way out, and any moment can be restored from its time alone. Pure functions, tested in test.mjs.
export const MPC_KM=3.0856775814913673e19
/** Development defaults in seconds, not final production timing. */
export const DEFAULTS={outward:120,observation:20,back:120}
export const S=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*t*(t*(6*t-15)+10)}
export function pchip(k){ // monotone cubic through [x,y]: continuous speed, no overshoot, at rest at both ends
 const n=k.length,h=[],d=[],m=[];for(let i=0;i<n-1;i++){h[i]=k[i+1][0]-k[i][0];d[i]=(k[i+1][1]-k[i][1])/h[i]}
 m[0]=0;m[n-1]=0;for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:3*(h[i-1]+h[i])/((2*h[i]+h[i-1])/d[i-1]+(h[i]+2*h[i-1])/d[i])
 return x=>{if(x<=k[0][0])return k[0][1];if(x>=k[n-1][0])return k[n-1][1];let i=0;while(x>k[i+1][0])i++
  const t=(x-k[i][0])/h[i],a=t*t*(3-2*t),b=t*(1-t)*(1-t),c=t*t*(t-1);return k[i][1]*(1-a)+k[i+1][1]*a+h[i]*(b*m[i]+c*m[i+1])}
}
export const START=Math.log10(30000/MPC_KM) // 30,000 km from Earth's centre
/** Pace of the way out: [share of the outward time, log10 of the distance from Earth in Mpc]. `end` depends on the display layout. */
export const keys=end=>[[0,START],[.05,-12.8],[.145,-9.75],[.2,-6.5],[.29,-4],[.4,-2.2],[.485,-1.3],[.58,-.35],[.665,.45],[.73,1.45],[.8,2.15],[.873,3],[.927,3.8],[1,end]]
export function createPath({outward,observation,back},end){
 const curve=pchip(keys(end)),total=outward+observation+back
 // The slow turn at the far end: up to 0.1 degrees a second, at rest at both ends, unwound early in the return.
 const turn=Math.min(6,.1*observation)*Math.PI/180
 return {total,end,at(t){
  const out=t<outward,done=t>=total,rest=t-outward-observation
  const x=out?Math.max(0,t)/outward:rest<=0?1:done?0:1-rest/back
  return {x,log:curve(x),phase:done?'complete':out?'outward':rest<=0?'observation':'return',angle:turn*(S(0,observation,t-outward)-S(0,.6*back,rest))}}}
}
/** Distance at which the horizon fills 78% of the primary display's height: R2's accepted final view. tan: half-height / focal length. */
export const endLog=(horizonGpc,tan)=>Math.log10(1e3*horizonGpc/Math.sin(Math.atan(.78*tan)))
/** Layer strengths at log distance l. Where R2 gives a moment of its pull-back, the value here is for the same distance. */
export const layers=l=>({
 galaxies:S(.5,1.7,l)*(1-S(2.98,3.67,l)), // the simulation's galaxies, behind the catalogue's until it thins out
 web:S(1.6,2.2,l)*(1-S(2.98,3.67,l)),
 cmb:S(2.84,3.82,l),
 horizon:.95*S(4.30,4.56,l),
 fog:S(4.18,4.46,l),
 keep:(1-.55*S(.6,2,l))*(1-S(2,2.6,l)),   // the application's own image: gone before the edge of its galaxy catalogue would show
})
/** How the application shows its own objects at log distance l. Inactive at Earth and on the largest scales. */
export const exposure=l=>({
 lines:S(-12.5,-11.5,l)*(1-S(-8.9,-8.1,l)), // orbit guides belong to the view of the planets only
 stars:3.5*S(-7.4,-5.6,l)*(1-S(-3.6,-2.4,l)), // magnitudes added to every star among the nearest ones
 boost:S(-1.3,-.5,l),                       // the application's exaggeration of unresolved galaxies
 shift:-4*(1-S(.1,1.1,l)),                  // magnitudes: in the Local Group only its own galaxies stand out, then ever fainter ones
})
/** Where the camera looks: Earth, the Sun, the centre of the Milky Way, then partly toward Andromeda so that the Local Group's two
 *  large galaxies share the view. These offsets are nothing on larger scales. */
export const aim=l=>({sun:S(-12.4,-10.6,l),centre:S(-3.1,-1.1,l),andromeda:.5*10**l/(1+10**l)*S(-1.1,-.2,l)*(1-S(.25,1.2,l))})
/** Share of the turn from the sunlit side of Earth to the axis of the journey. */
export const swing=l=>S(-13.6,-9.9,l)
export const CARDS=[ // from, to (log distance), title, text
 [START-1,-13.0,'Earth','A journey outward, from home to the edge of what can be observed. The scale grows by the same factor again and again.'],
 [-11.1,-8.8,'The Solar System','Planets at their calculated positions. The lines are guides to their orbits.'],
 [-6.0,-3.9,'The stellar neighbourhood','Observed: nearby stars at their measured places. Modelled: the fainter stars between them.'],
 [-2.25,-1.15,'The Milky Way','Modelled: our galaxy as reconstructed from inside it. Nothing has ever seen it from here.'],
 [-.45,.3,'The Local Group','Observed: the neighbouring galaxies at their measured distances. Their stars are modelled.'],
 [.8,1.55,'Galaxies beyond counting','Observed: catalogued galaxies out to a few hundred million light-years. Modelled: those that fill the distance.'],
 [1.9,2.85,'The cosmic web','Modelled: gravity acting on dark matter. It shows how galaxies gather, not a map of this region.'],
 [3.45,4.05,'The cosmic microwave background','Observed: the oldest light, measured by WMAP. Colours mark differences of about one part in 100,000.'],
 [4.36,99,'The particle horizon','Modelled: 46.1 billion light-years from Earth today, just beyond the microwave background at 45.2. Nothing further has had time to reach us. Seeing either from outside is illustrative, and so is the fog.']]
/** Card shown at distance l: its index and opacity. Each takes a tenth of its range to come and to go. */
export function cardAt(l){
 const i=CARDS.findIndex(c=>l>=c[0]&&l<c[1]);if(i<0)return {i,opacity:0}
 const [a,b]=CARDS[i],w=Math.min(.1*(b-a),.12);return {i,opacity:Math.min(1,(l-a)/w,(b-l)/w)}
}
/** Profile id, the only thing the pinned host can pass: cosmic-<outward>-<observation>-<return>-x<speed>-s<start second>. */
export function parseProfile(id){
 const m=/^cosmic-(\d{2,4})-(\d{1,4})-(\d{2,4})-x(\d{1,2})-s(\d{1,4})$/.exec(id??'');if(!m)return null
 const [outward,observation,back,speed,start]=m.slice(1).map(Number)
 if(outward<20||outward>1800||observation<5||observation>3600||back<20||back>1800||speed<1||speed>20||start>outward+observation+back)throw Error('journey time out of range: '+id)
 return {outward,observation,back,speed,start}
}
