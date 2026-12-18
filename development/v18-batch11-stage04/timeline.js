// One address -> one state. No history, random draw or wall clock enters any function here.
import {smoothstep as S} from '../v18-batch11-stage02/scale.js'
export const FROM=200      // Stage 03 frame at which this study begins
export const TURN=690,LAST=2*TURN
export const HORIZON_GPC=14.14,LAST_SCATTERING_GPC=13.86
const mix=(a,b,t)=>a+(b-a)*t

// All artistic differences between the treatments live in this table.
export const TREATMENTS={
 A:{name:'Afterglow',zoom:1,wide:0,chart:0,
  cold:[.0030,.0014,.0016],mid:[.020,.0082,.0040],hot:[.215,.100,.040],contrast:1.15,field:.34,waves:.92,end:.80,resolveEnd:.55},
 B:{name:'Light-cone section',zoom:1,wide:.85,chart:1,
  cold:[.0012,.0105,.0170],mid:[.0125,.0120,.0130],hot:[.190,.090,.033],contrast:1.1,field:.34,waves:0,end:1,resolveEnd:1},
 C:{name:'Whole sky',zoom:.155,wide:1,chart:0,
  cold:[.0026,.0075,.0320],mid:[.0150,.0125,.0210],hot:[.200,.100,.052],contrast:1.15,field:.15,waves:.55,end:.85,resolveEnd:1},
}
export function state(n,id){
 const T=TREATMENTS[id],j=Math.min(n,LAST-n)
 const i=Math.min(FROM+j,360)                       // Stage 03 chord address, held at its turn
 const deepen=S(90,330,j)                           // lookback selection moves outward
 const reveal=S(240,400,j)                          // large angular scales first
 const resolve=S(262,440,j)                         // then degree-scale structure
 const open=T.zoom<1?S(330,520,j):0                 // projection opens
 const horizon=S(470,640,j)
 return {j,i,sPres:S(90,665,j),direction:n<=TURN?'outbound':'inbound',
  structure:S(60,125,j),
  look:mix(2.6,11.2,deepen),lookWidth:mix(1.7,2.7,deepen),lookGain:mix(.36,2.3,deepen),
  field:mix(1,T.field,S(250,420,j)),
  reveal,resolve:resolve*mix(1,T.resolveEnd,horizon),
  glow:mix(1,T.end,horizon),contrast:T.contrast,
  wide:T.wide*(T.chart?S(430,520,j):open),
  zoom:Math.exp(Math.log(T.zoom)*open),
  chart:T.chart*S(450,615,j),rays:T.chart*S(590,665,j),
  waves:T.waves*horizon,clock:Math.max(0,j-450)/30}
}
