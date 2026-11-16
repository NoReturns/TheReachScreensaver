"""Reduce retained R28 buffers into source, join and native visual evidence."""
import argparse
import base64
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw


def unpack(value, width, height):
    return np.frombuffer(base64.b64decode(value), '<f2').reshape(height, width, 4)[::-1].astype('f8')


def compare(a, b, encoded=False):
    a, b = a[..., :3], b[..., :3]
    delta = abs(a - b)
    limit = 1 / 255 if encoded else np.maximum(.002, .01 * np.maximum(abs(a), abs(b)))
    return {'peak':float(delta.max() * (255 if encoded else 1)),
            'failedPixels':int(np.count_nonzero(np.any((delta > limit) | ~np.isfinite(delta),axis=-1)))}


def join(a, b, x, top, origin=0):
    luma = np.array([.2126,.7152,.0722])
    diff = abs(a[top:, x-1,:3] @ luma - b[:a.shape[0]-top,0,:3] @ luma)
    return {'rowsOver20':int((diff > 20).sum()), 'peak':float(diff.max()),
            'peakVirtualY':int(diff.argmax()+top+origin), 'mean':float(diff.mean()),
            'y1034':float(diff[1034-top-origin]) if top+origin<=1034<a.shape[0]+origin else None}


def comparison_strip(images, out, label, box):
    crops = [Image.fromarray(im[box[1]:box[3],box[0]:box[2],:3]) for im in images]
    w,h = crops[0].size
    canvas = Image.new('RGB',(w*len(crops),h+24))
    for i,(crop,name) in enumerate(zip(crops,label)):
        canvas.paste(crop,(w*i,24))
        ImageDraw.Draw(canvas).text((w*i+4,6),name,fill='white')
    canvas.save(out)


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('run',type=Path)
    run=parser.parse_args().run
    out=run/'analysis'; out.mkdir(exist_ok=False)
    records={}
    for path in sorted((run/'metrics').glob('r28-??-*.json')):
        d=json.loads(path.read_bytes())
        d['fileStem']=path.stem
        records.setdefault(d['tick'],{})[d['display']]=d
    references=json.loads((Path(__file__).parent/'r22-review/traces.json').read_bytes())
    report={}
    for tick,group in records.items():
        row={'contexts':list(group),'controlled':all(d['controlled'] for d in group.values()),
             'yaw':next(iter(group.values()))['yaw']}
        report[tick]=row
        if len(group)!=3 or not row['controlled']:
            continue
        row['stateMatched']=len({d['stateKey'] for d in group.values()})==1
        row['resources']={s:d['resources'] for s,d in group.items()}
        images={mode:{s:np.array(Image.open(run/'captures'/f"{d['fileStem']}-{mode}.png"))
                      for s,d in group.items()} for mode in ['control','candidate']}
        row['join']={}
        for tag,a,b,x,y in [('left-primary','left','primary',3840,720),('primary-right','primary','right',2560,360)]:
            pair={}
            for mode,im in images.items():
                first,second=group[a],group[b]
                box=next(z for z in first['boxes'] if z['name']==tag)
                def strip(d, stage):
                    return unpack(d['captures'][mode][stage][tag],box['width'],box['height'])
                pair[mode]={'native':join(im[a],im[b],x,y,720 if a=='primary' else 0),
                            'sameRayRaw':compare(strip(first,'raw'),strip(second,'raw')),
                            'sameRayPost':compare(strip(first,'post'),strip(second,'post'),True)}
            row['join'][tag]=pair
        row['nativeChange']={s:{
            'changedPixelsOverOne':int((np.max(abs(images['candidate'][s].astype('i2')-images['control'][s].astype('i2')),axis=-1)>1).sum()),
            'peak':int(abs(images['candidate'][s].astype('i2')-images['control'][s].astype('i2')).max())} for s in group}
        def trace(s,mode,channel):
            d=group[s]; p=d['probe']; return unpack(d['traces'][mode][channel],p['width'],p['height'])
        def trace_pair(a,b,mode):
            left,right=trace(a,mode,'selection'),trace(b,mode,'selection')
            return {'selectionEqual':bool(np.array_equal(left,right)),
                    'routes':[np.unique(data[...,2:].reshape(-1,2),axis=0).tolist() for data in [left,right]],
                    'maxUVDelta':float(abs(left[...,:2]-right[...,:2]).max()),
                    **{k:compare(trace(a,mode,k),trace(b,mode,k)) for k in ['incoming','deflected','source','raw']}}
        if tick==0:
            row['r7']={mode:{'left-primary':trace_pair('left','primary',mode),
                             'primary-right':trace_pair('primary','right',mode)} for mode in images}
            row['r7']['candidateS3Counts']={s:int(np.count_nonzero((trace(s,'candidate','selection')[...,3]==0) &
                (abs(trace(s,'candidate','selection')[...,2]-.733150292618528)<.001) &
                (trace(s,'candidate','deflected')[...,3]==1))) for s in group}
            seams=[np.concatenate([im['left'][930:1130,-64:],im['primary'][210:410,:64]],axis=1) for im in images.values()]
            comparison_strip(seams,out/'seam-native.png',['Control','Candidate'],(0,0,128,200))
        else:
            tag=str(int(row['yaw'])); ref=references[tag]
            x,y=ref['pixelVirtual']; p=group['left']['probe']
            if [p['x'],p['y']] != [x,y]: raise ValueError('Wrong R22 coordinate')
            src=trace('left','candidate','source')[0,0,:3]
            reference=np.array(ref['reference324RGB'])
            row['r22']={'pixel':[x,y],'source':src.tolist(),'reference':reference.tolist(),
                        'meanErrorPercent':float(100*abs(src.mean()-reference.mean())/reference.mean()),
                        'pair':trace_pair('left','primary','candidate'),
                        'deflectedVsRetained':compare(trace('left','candidate','deflected'),np.array(ref['deflectedRay'])),
                        'native':{mode:im['left'][y,x,:3].tolist() for mode,im in images.items()},
                        'retainedStaticNative':ref['finalStaticRGB8']}
            comparison_strip([im['left'] for im in images.values()],out/f'interior-{tag}.png',
                             ['Control','Candidate'],(x-48,y-80,x+48,y+80))
    (out/'summary.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
    for tick,row in report.items():
        print(tick,json.dumps(row))


if __name__=='__main__':
    main()
