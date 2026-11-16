import json
from pathlib import Path
from PIL import Image,ImageDraw
root=Path('development/v9-live-evidence');samples=json.loads((root/'native-smoke-fixtures.json').read_text());sheet=Image.new('RGB',(1600,650),'#111');d=ImageDraw.Draw(sheet)
for i,s in enumerate(samples):
 a=json.loads((root/'native-captures'/f"{s['name']}.json").read_text());state=a['checkpoint'];expected='galaxy:g25' if s['name']=='final-m87-return' else s['state']['destinationId'];assert state['destinationId']==expected,(s['name'],state['destinationId']);assert a['url']=='https://reach.example/index.html?reach=1'
 if s['name']=='final-m87-return':assert state['direction']=='inbound' and state['phase']['kind']=='cruise'
 else:assert state['phase']['kind']=='observe'
 im=Image.open(root/'native-captures'/f"{s['name']}.png").convert('RGB');im.thumbnail((400,295));x=(i%4)*400;y=(i//4)*325;sheet.paste(im,(x,y+25));d.text((x+8,y+5),s['name'],fill='white')
sheet.save(root/'native-smoke-contact.jpg');print('PASS eight exact native identities, production-only URLs, and final inbound cruise')
