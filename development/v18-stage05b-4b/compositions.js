// Stage 05B-4B camera and composition settings. Still poses only: no time, path or motion.
// Positions in Mpc. Sheet frame: McCall 2014, z north of the mid-plane. Filament frame: x west, y north, z toward Earth.
// grow is one uniform size factor for every galaxy in that still. 1 is true scale. The camera lens is the production 45 degrees.
export const base={grow:1,env:0,ref:4,fall:.9,near:.1,gain:1.5,dot:2.3,disc:.42,expo:2.8}
const thread={ref:2,near:.03}
export const compositions={
 a1:{title:'Our Galactic Neighbourhood',set:'sheet',eye:[-.1088,-.7874,.1944],look:[.4066,-.4071,.2],up:[0,0,1],style:{grow:1}},
 a2:{title:'Council of Giants',set:'sheet',eye:[.1802,-4.1281,1.2748],look:[.3833,-.1443,0],up:[0,0,1],style:{grow:4}},
 a3:{title:'Edge of the Sheet',set:'sheet',eye:[3.5302,-2.0494,-.0412],look:[-.0609,1.4885,-.0412],up:[0,0,1],style:{grow:4}},
 b1:{title:'Along the Thread',set:'filament',eye:[-.1473,-1.074,-.0685],look:[.1784,.7488,-.0887],up:[-.1672,.1376,.9763],style:{...thread,grow:2}},
 b2:{title:'Across the Thread',set:'filament',eye:[.2351,.0977,-.5078],look:[.0178,.1055,0],up:[.8999,-.1944,.3905],style:{...thread,grow:3}},
 b3:{title:'Within the Filament',set:'filament',eye:[.0976,.2943,.1252],look:[.0185,.0341,.0103],up:[-.4426,-.6741,-.5914],style:{...thread,grow:1}},
}
