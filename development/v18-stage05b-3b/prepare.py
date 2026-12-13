"""Join the measured Sersic index to the accepted scene by identity. Reads 05B-3A, writes only local/look.json.
Positions, depths, sizes, fluxes and order stay in the accepted file, which is never rewritten."""
import csv,hashlib,json
from pathlib import Path
here=Path(__file__).resolve().parent;pilot=here.parent/'v18-stage05b-3a/local'
raw=(pilot/'scene.json').read_bytes()
assert hashlib.sha256(raw).hexdigest()=='64e5443855ec1d94b9f962c58a57c73e192638e4a7a5236b1b7ae7a878976591'
rows=json.loads(raw);assert len({r['key'] for r in rows})==len(rows)==1094
index={r['TARGETID']:float(r['SERSIC']) for r in csv.DictReader(open(pilot/'aperture.csv'))}
# The giants have no usable survey fit. Their indices are display choices: NGC 4874 is a cD with the broader envelope.
look={r['key']:{'NGC4889':4.,'NGC4874':5.}.get(r['key']) or index[r['key']] for r in rows}
(here/'local').mkdir(exist_ok=True);(here/'local/look.json').write_text(json.dumps(look))
v=sorted(look.values());print(len(v),v[0],v[len(v)//2],v[-1])
