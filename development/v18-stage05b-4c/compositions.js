// Stage 05B-4C camera settings. Still poses only. a3 is the accepted 05B-4B camera, unchanged. Sheet frame, Mpc.
// p* are legibility probes made in answer to the owner's comment. They are not the candidate.
export const base={grow:1,env:0,ref:4,fall:.9,near:.1,gain:1.5,dot:2.3,disc:.42,expo:2.8}
export const compositions={
 a3:{title:'Edge of the Sheet',set:'sheet',eye:[3.5302,-2.0494,-.0412],look:[-.0609,1.4885,-.0412],up:[0,0,1],style:{grow:3}},
 p1:{title:'Probe: pulled back, 5 Mpc from centre',set:'sheet',eye:[-2.5769,4.7631,0],look:[.362,.718,0],up:[0,0,1],style:{grow:4}},
 p2:{title:'Probe: far edge-on, 8 Mpc from centre',set:'sheet',eye:[6.5792,-4.3166,0],look:[.362,.718,0],up:[0,0,1],style:{grow:4}},
}
