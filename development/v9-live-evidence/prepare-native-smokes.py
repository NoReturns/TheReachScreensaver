import json
from pathlib import Path
root=Path('development/v9-live-evidence');snapshots=json.loads((root/'reconstruction-snapshots.json').read_text());result=[]
for name,id in [('v8-mars','mars'),('new-ngc346','l-ngc346'),('new-v1','star:l23'),('galaxy-m31','galaxy:g1'),('internal-g1','l-g1'),('binary-lmcx1','lmcx1'),('nucleus-cenastar','cenastar'),('final-m87-return','m87star')]:
 row=next(x for x in snapshots if x['state']['destinationId']==id and x['state']['phase']['kind']=='observe')
 state=row['state'];state['phase']['duration']=60;state['phase']['elapsed']=59 if id=='m87star' else .5
 result.append({'name':name,'state':state,'dwellMs':13000 if id=='m87star' else 3000})
(root/'native-smoke-fixtures.json').write_text(json.dumps(result,indent=2))
