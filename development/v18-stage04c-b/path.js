// Stage 04C-B choreography. Concept B's accepted drift plus one decaying reveal offset.
// Pure function of time, shared by every view. Frame and units are those of Stage 04B.
import {concepts as prior,pose as before,cross,unit} from './prior.js'
export const original=prior.through
export const seconds=original.seconds
// h(t) is logistic: it holds near 1, then decays with time constant tau. It is smooth to
// every order, so position, velocity, acceleration and look target have no joins.
// bow bends the middle of the approach by at most that many Mpc and vanishes at both ends.
// The exact values were searched near the chosen composition to keep clear of individual galaxies.
export const reveal={t0:31.2,tau:10.6,eye:[-29.5,53.2,155],look:[42,-46.7,-18.5],bow:[-7,-18.3,5.2]}
export const hold=(t,r=reveal)=>1/(1+Math.exp((t-r.t0)/r.tau))
const still={...original,far:0}
export function pose(t,r=reveal){
 const p=before(still,t),h=hold(t,r)
 const eye=p.eye.map((x,k)=>x+h*r.eye[k]+4*h*(1-h)*r.bow[k]),look=p.look.map((x,k)=>x+h*r.look[k])
 const back=unit(eye.map((x,k)=>x-look[k])),right=unit(cross([0,0,1],back))
 return {t,eye,look,right,up:cross(back,right),back}
}
export const originalPose=t=>before(original,t)
