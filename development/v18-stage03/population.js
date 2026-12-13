// Nested stratified subsets avoid aliasing the generator's modulo-10 junction pattern.
// id is the dense index used by the existing grid. sourceId retains cross-scale identity.
function population(){
 const size=globalThis.populationSize
 const rows=[]
 const stride=Math.max(1,10000/size)
 for(let b=0;rows.length<size;b++){
  const members=block(1801+b,b?10001:10000)
  for(let i=b?1:0;i<members.length;i+=stride){
   const offset=stride>1&&i?new Rng(7319+i).int(0,9):0
   const m=members[i+offset]
   m.id=rows.length
   m.sourceId=b?b*10000+i-1:i+offset
   rows.push(m)
  }
 }
 check(rows.length===size&&new Set(rows.map(m=>m.sourceId)).size===size,'source IDs')
 return rows
}
