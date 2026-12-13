// Stage 05B-3B choreography. A pure function of time, shared by every view.
// Accepted 05B-3A frame in Mpc from the midpoint of the two giants: x west, y north, z toward Earth.
import {cross,unit,spline} from './prior.js'
export const seconds=480
// Searched for slow, clear galaxy passages, both giants unobscured and galaxies on all three displays.
export const route={tau:31.979,
 eye:[[0.6281,-0.3275,0.2549],[0.5231,-0.1816,0.2464],[0.4169,-0.0738,0.2488],[0.3096,-0.0041,0.2619],[0.2012,0.0274,0.2859],[0.0916,0.0207,0.3207],[-0.0191,-0.0242,0.3664],[-0.131,-0.1071,0.4228],[-0.244,-0.2283,0.4901]],
 look:[[-0.2221,0.082,0.0583],[-0.1647,0.0583,0.0425],[-0.1073,0.0346,0.0267],[-0.0498,0.011,0.0109],[0.0076,-0.0127,-0.0049],[0.065,-0.0364,-0.0207],[0.1225,-0.06,-0.0365],[0.1799,-0.0837,-0.0523],[0.2373,-0.1074,-0.0681]],
 // The approach is one decaying offset on top of the observation drift, so nothing joins or stops.
 from:[-0.031,0.174,1.687],aim:[0,0,0],up:[0,1,0]}
export const style={grow:1,env:0,ref:1.1,fall:.9,near:.15,gain:1.5,dot:2.3,disc:.28,expo:2.8}
export function pose(t,r=route){
 const u=Math.min(1,Math.max(0,t/seconds)),h=Math.exp(-t/r.tau)
 const eye=spline(r.eye,u).map((x,k)=>x+h*r.from[k])
 const look=spline(r.look,u).map((x,k)=>x+h*r.aim[k])
 const back=unit(eye.map((x,k)=>x-look[k])),right=unit(cross(r.up,back))
 return {t,eye,look,right,up:cross(back,right),back}
}
