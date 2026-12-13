"""Check saved single-view captures independently of browser state."""
from pathlib import Path
import json
import cv2
import numpy as np

root = Path(__file__).resolve().parent / 'evidence'
motion = root / 'final-motion'
read = lambda path: json.loads(path.read_text())
image = lambda name: cv2.imread(str(motion / (name + '.png')))
summary = {}
series = {}
for variant in ['candidate','control']:
    info = read(motion / (variant+'.json'))
    assert info['count'] == 10000
    ref = read(motion / 'control.json')
    assert info['hash'] == ref['hash'] and info['selected'] == ref['selected']
    if variant == 'candidate':
        assert abs(info['light']-info['cellLight']) < 1e-8
    frames = read(motion / (variant+'-frames.json'))
    series[variant] = frames
    assert len(frames) == 721
    for a,b in zip(frames[:360],frames[:360:-1]):
        assert a['hash'] == b['hash']
        assert np.allclose(a['eye'],b['eye'],atol=1e-6)
        assert a['visible'] == b['visible']
    for i in range(0,360,60):
        assert np.array_equal(image(variant+'-path'+str(i)),image(variant+'-path'+str(720-i)))
    for i in [1,3,5]:
        assert np.array_equal(image(variant+str(i)),image(variant+'-restore'+str(i)))
    p = np.array([f['px'] for f in frames])
    assert np.all(np.diff(p[:361]) > 0)
    assert all(f['px'] < min(f['x'],1152-f['x'],f['y'],648-f['y']) for f in frames)
    assert all(0<=f['detail']<=1 and 0<=f['individual']<=1 and f['bright']>0 for f in frames)
    L = np.array([f['total'] for f in frames])
    probes = read(motion / (variant+'-light.json'))
    assert probes['centreClipRisks'] == 0
    handoff = [x for x in probes['targetLight'] if x['px']<=88]
    summary[variant] = dict(maxFrameFraction=float(max(abs(np.diff(L)/L[:-1]))),
        minBrightPixels=min(f['bright'] for f in frames), maxMeanAbsDelta=max(f['diff'] for f in frames),
        largestRadiusStep=float(max(abs(np.diff(p)))),
        maxProbeRegionError=max(abs(x['light']/x['reference']-1) for x in probes['region']),
        maxHandoffError=max(abs(x['blend']['light']/x['sprite']['light']-1) for x in handoff),
        maxAxisDifference=max(abs(x['cloud']['axis']-x['sprite']['axis']) for x in handoff),
        maxRmsRatioError=max(abs(x['cloud']['rms']/x['sprite']['rms']-1) for x in handoff))
pairs = list(zip(series['candidate'],series['control']))
assert all(a['hash']==b['hash'] for a,b in pairs if a['individual']==1)
summary['equalAfter'] = sum(a['individual']==1 for a,b in pairs)
summary['displayDifference'] = max(abs(a['total']/b['total']-1) for a,b in pairs)
for path in (root/'final-bench').glob('*.json'):
    bench = read(path)
    assert len(bench['frames'])==361 and bench['setup']['hash']==ref['hash']
    assert not any(bench['disposed'][k] for k in ('textures','programs','geometries'))
    summary[path.stem] = {k:np.percentile([x[k] for x in bench['frames']],[50,95,99,100]).round(4).tolist()
                          for k in ('interval','cpu','gpu')}
for path in root.glob('*.mp4'):
    movie = cv2.VideoCapture(str(path))
    assert movie.isOpened() and movie.get(cv2.CAP_PROP_FPS)==30
    j = 0
    errors = []
    while True:
        ok, frame = movie.read()
        if not ok: break
        if j%60 == 0:
            ref_frame = image('candidate-path'+str(j))
            if 'left' in path.name:
                assert frame.shape[:2] == (468,1664)
                ref_frame = np.hstack([cv2.resize(x,(832,468),interpolation=cv2.INTER_LANCZOS4)
                    for x in [image('control-path'+str(j)),ref_frame]])
            errors.append(float(cv2.absdiff(frame,ref_frame).mean()))
        j += 1
    movie.release()
    assert j==721 and max(errors)<10
    summary[path.name]=dict(frames=j,maxSampleCodecMAE=max(errors))
print(json.dumps(summary,indent=2))
(root/'verification.json').write_text(json.dumps(summary,indent=2)+'\n')

def sheet(name, titles, pairs):
    bands=[]
    for caption,left,right in pairs:
        canvas=np.full((368,1168,3),(29,21,14),np.uint8)
        for i,src in enumerate((left,right)):
            x=8+580*i
            cv2.putText(canvas,titles[i]+'   /   '+caption,(x+6,25),cv2.FONT_HERSHEY_SIMPLEX,.52,(225,210,180),1,cv2.LINE_AA)
            canvas[36:360,x:x+576]=cv2.resize(image(src),(576,324),interpolation=cv2.INTER_AREA)
        bands.append(canvas)
    cv2.imwrite(str(root/(name+'.png')),np.vstack(bands))

sheet('comparison',['REFERENCE','GRID'],[(title,'control'+str(i),'candidate'+str(i)) for i,title in
 enumerate(['Synthetic fork','Filament approach','Individual points','Resolved population','Selected spiral','Cloud handoff','Detailed cloud'])])
sheet('reversal',['INWARD','OUTWARD'],[(f'Frame {i} and {720-i}','candidate-path'+str(i),'candidate-path'+str(720-i)) for i in [0,60,120,180,240,300]])
