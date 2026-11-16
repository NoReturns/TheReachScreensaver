import cv2,numpy as np,json,hashlib
from pathlib import Path
base=Path('development/v9-live-evidence');src=cv2.imread(str(base/'esa-ngc604.jpg'));local=cv2.imread(r'C:/Storage/Universe/public/nebulae/ngc604.jpg')
sift=cv2.SIFT_create();a,da=sift.detectAndCompute(src,None);b,db=sift.detectAndCompute(local,None)
pairs=cv2.BFMatcher().knnMatch(da,db,k=2);good=[m for m,n in pairs if m.distance < .7*n.distance]
H,mask=cv2.findHomography(np.float32([a[m.queryIdx].pt for m in good]),np.float32([b[m.trainIdx].pt for m in good]),cv2.RANSAC,3)
warp=cv2.warpPerspective(src,H,(512,512));valid=cv2.warpPerspective(np.ones(src.shape[:2],np.uint8),H,(512,512))>0;valid[420:]=False;valid[:20]=False;valid[:,:20]=False;valid[:,492:]=False
corr=float(np.corrcoef(cv2.cvtColor(warp,cv2.COLOR_BGR2GRAY)[valid],cv2.cvtColor(local,cv2.COLOR_BGR2GRAY)[valid])[0,1])
result={'localSha256':hashlib.sha256(Path(r'C:/Storage/Universe/public/nebulae/ngc604.jpg').read_bytes()).hexdigest(),'officialReference':'https://cdn.esahubble.org/archives/images/screen/opo9627c.jpg','referenceSha256':hashlib.sha256((base/'esa-ngc604.jpg').read_bytes()).hexdigest(),'ratioMatches':len(good),'geometricInliers':int(mask.sum()),'homography':H.tolist(),'grayscaleCorrelationExcludingBottomCredit':corr,'referencePage':'https://esahubble.org/images/opo9627c/','credit':'Hui Yang (University of Illinois) and NASA/ESA','license':'CC BY 4.0 (ESA/Hubble usage terms)'}
(base/'ngc604-comparison.json').write_text(json.dumps(result,indent=2));cv2.imwrite(str(base/'ngc604-aligned-comparison.jpg'),np.hstack([local,warp]));print(json.dumps(result,indent=2));assert mask.sum()>30 and corr>.9
