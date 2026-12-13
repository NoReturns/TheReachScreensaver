// Stage 05B-2B choreography. A pure function of time, shared by every view.
// Accepted 05B-2A frame in Mpc from the reference centre: x east, y toward Earth, z north.
// No position here is a source position and none of them marks a void boundary.
import {cross,unit,spline} from './prior.js'
export const seconds=480
// The slow observation drift runs the whole time. The departure is one offset on top of it that
// fades on a logistic curve, so position, velocity, acceleration and look target have no joins.
export const route={t0:66.9,tau:20,
 eye:[[-15.83,-37.63,8.05],[-16.4,-31.68,9.6],[-16.98,-25.73,11.15],[-17.56,-19.78,12.7],[-18.14,-13.82,14.25],[-18.71,-7.87,15.8],[-19.29,-1.92,17.35],[-19.87,4.03,18.9],[-20.44,9.98,20.45]],
 look:[[91.44,-8.59,-72.82],[83.62,-7.21,-71.13],[75.8,-5.82,-69.43],[67.98,-4.44,-67.73],[60.16,-3.06,-66.03],[52.34,-1.67,-64.33],[44.52,-0.29,-62.64],[36.7,1.1,-60.94],[28.88,2.48,-59.24]],
 // Start inside the populated southeastern region. bow bends only the middle of the withdrawal.
 // Exact values were searched for clear galaxy passages, full angular support and a quiet interior.
 from:[32.6,0.4,-29.1],aim:[39.1,-65.4,-19.4],bow:[1.6,-11.3,-5.4],
 // Galaxy space has no up. This fixed roll lays the wide panorama along the observed field.
 up:[.51,0,.86]}
export const style={grow:16,fall:2,ref:45,env:0,gain:2.8,dot:1.8,expo:2.35}
export const hold=(t,r=route)=>1/(1+Math.exp((t-r.t0)/r.tau))
export function pose(t,r=route){
 const u=Math.min(1,Math.max(0,t/seconds)),h=hold(t,r)
 const eye=spline(r.eye,u).map((x,k)=>x+h*r.from[k]+4*h*(1-h)*r.bow[k])
 const look=spline(r.look,u).map((x,k)=>x+h*r.aim[k])
 const back=unit(eye.map((x,k)=>x-look[k])),right=unit(cross(r.up,back))
 return {t,eye,look,right,up:cross(back,right),back}
}
