// Stage 04B scenic choreography. Pure functions of time, shared by every view.
// Coordinates are the accepted Stage 04A frame in Mpc: x across the sky, y toward
// the observer, z toward celestial north. No position here is a source position.
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const r=Math.hypot(...a);return a.map(x=>x/r)}
// Uniform cubic B-spline. Position, velocity and acceleration are continuous.
// Control points shape the curve and are not waypoints that the camera must hit.
function spline(points,u){
 const n=points.length-3,i=Math.min(n-1,Math.max(0,Math.floor(u*n))),f=u*n-i
 const w=[(1-f)**3/6,(3*f**3-6*f*f+4)/6,(-3*f**3+3*f*f+3*f+1)/6,f**3/6]
 return [0,1,2].map(k=>w.reduce((s,x,j)=>s+x*points[i+j][k],0))
}
export const concepts={
 expanse:{title:'A  The Great Expanse',seconds:480,tau:12,far:230,from:[.28,.36,.89],
  eye:[[112,52,120],[98,50,116],[82,47,111],[64,44,106],[46,42,102],[28,42,99],[11,43,97]],
  look:[[60,-6,0],[51,-5,1],[41,-4,2],[29,-2,3],[16,1,4],[3,5,5],[-9,9,6]],
  style:{grow:6,fall:1.15,ref:140,env:.95,gain:2.8,dot:2.5,expo:2.35}},
 through:{title:'B  Through the Wall',seconds:480,tau:11,far:140,from:[-.539,.308,.784],
  eye:[[-112,55.4,18.1],[-95,49.7,19.3],[-78,47.8,18],[-60,38.5,15.2],[-41,31.2,15.7],[-22,28.9,18.5],[-4,23.8,21.4],[13,19.5,12.5]],
  look:[[-10,12,15],[4,6,15],[18,1,14],[32,-4,12],[46,-9,9],[61,-12,6],[77,-12,4],[93,-10,3]],
  style:{grow:10,fall:1.4,ref:90,env:.95,gain:2.8,dot:2.5,expo:2.35}},
 landscape:{title:'C  The Cosmic Landscape',seconds:480,tau:11,far:170,from:[.22,.95,.2],
  eye:[[104,80,13],[90,80,13],[75,79,13],[60,77,14],[45,74,14],[30,71,15],[16,69,16]],
  look:[[64,0,12],[53,0,12],[41,0,13],[28,0,14],[15,0,15],[2,2,15],[-11,5,16]],
  style:{grow:10,fall:1.4,ref:90,env:.95,gain:3,dot:2.5,expo:2.35}}
}
// t in seconds from the start of the approach. The exponential offset gives a constant
// rate of change in apparent size, then dissolves into the drift without a stop.
export function pose(c,t){
 const u=Math.min(1,Math.max(0,t/c.seconds))
 const offset=c.far*Math.exp(-t/c.tau),from=unit(c.from)
 const eye=spline(c.eye,u).map((x,k)=>x+offset*from[k])
 const look=spline(c.look,u)
 const back=unit(eye.map((x,k)=>x-look[k])),right=unit(cross([0,0,1],back))
 return {t,eye,look,right,up:cross(back,right),back}
}
export {dot,cross,unit}
