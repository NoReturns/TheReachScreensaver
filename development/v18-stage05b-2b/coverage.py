"""Angular support along the selected camera path, using the accepted 05B-2A mask unchanged.
Separates observed emptiness from missing survey: every panorama ray is walked through the retained cells."""
import json,numpy as np,motion as M
C=299792.458
_,assigned,mask=np.load(M.A/'support.npy');keep=mask>0
def distance(z):
    n,w=np.polynomial.legendre.leggauss(16)
    return C/70*z/2*sum(b/np.sqrt(.3*(1+z*(1+u)/2)**3+.7) for u,b in zip(n,w))
NEAR,FAR,CENTRE=distance(.03),distance(.08),distance(15500/C)
a0,d0=np.deg2rad([222.945833,45.795556])
axis=np.array([np.cos(d0)*np.cos(a0),np.cos(d0)*np.sin(a0),np.sin(d0)]);east=np.array([-np.sin(a0),np.cos(a0),0])
basis=np.array([east,-axis,np.cross(axis,east)])
def cells(q):
    """Fibre assignment of the retained one-degree cell holding each point of the 05B-2A frame, else zero."""
    v=q@basis+CENTRE*axis;r=np.linalg.norm(v,axis=-1)
    i=np.floor(np.rad2deg(np.arctan2(v[...,1],v[...,0]))%360-200).astype(int);j=np.floor(np.rad2deg(np.arcsin(v[...,2]/r))-29).astype(int)
    ok=(i>=0)&(i<46)&(j>=0)&(j<34)&(r>=NEAR)&(r<FAR);out=np.zeros(r.shape);out[ok]=(keep*assigned)[i[ok],j[ok]];return out
def observed(q):return cells(q)>0
STEP=2.;walk=np.arange(1,241,STEP)
def rays(pose,nx=96,ny=18):
    """Observed or not, every 2 Mpc out to 240 Mpc, along each ray of an nx by ny panorama."""
    eye,_,right,up,back=pose;x=(np.arange(nx)+.5)*5760/nx-2880;y=540-(np.arange(ny)+.5)*1080/ny
    d=x[None,:,None]*right+y[:,None,None]*up-M.F*back;d/=np.linalg.norm(d,axis=-1)[...,None]
    return observed(eye+d[...,None,:]*walk[:,None])
def inview(pose,p,limit,w=1.):
    x,y,d,_=M.project(pose,p);return float((((abs(x)<2880)&(abs(y)<540)&(d<limit))*w).sum())
def run():
    p,r=M.sources();q=M.paths(1)[0];rng=np.random.default_rng(52)
    # Uniform control sample of the same observed volume, thinned by fibre assignment and scaled to the same total.
    side=np.ptp(p,0)+10;box=rng.random((3_000_000,3))*side+p.min(0)-5;w=cells(box);box=box[w>0];w=w[w>0]
    w*=len(p)/w.sum();rows=[]
    for t in range(0,481,10):
        H=rays(q[t]);L=H.sum(-1)*STEP;n=inview(q[t],p,40);e=inview(q[t],box,40,w)
        x,y,d,z=M.project(q[t],p);size=M.F*M.GROW*r/z;on=(abs(x)<2880)&(abs(y)<540)
        rows.append(dict(t=t,eyeObserved=bool(observed(q[t,0])),first40=float(H[...,:20].mean()),first40Display=float(min(H[:,i:i+32,:20].mean() for i in (0,32,64))),over40=float((L>=40).mean()),
            worstDisplayOver40=float(min((L[:,i:i+32]>=40).mean() for i in (0,32,64))),median=float(np.median(L)),
            within20=int((on&(d<20)).sum()),within40=int(n),uniform40=round(float(e),1),ratio40=round(n/e,3),resolved=int((on&(size>14)).sum()),inView=int(on.sum())))
    return q,rows
def plate(q,rows):
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
    from matplotlib.colors import LinearSegmentedColormap
    bg,grid,ink,dim,hue,warn='#0d1117','#2b3440','#eef3f8','#a9b6c3','#4c9be8','#d9822b'
    plt.rcParams.update({'text.color':ink,'axes.labelcolor':dim,'axes.edgecolor':grid,'xtick.color':dim,'ytick.color':dim,'font.size':12,'axes.facecolor':bg})
    ramp=LinearSegmentedColormap.from_list('b',['#10233a','#1f5a96','#4c9be8','#cfe4fa'])
    fig=plt.figure(figsize=(16,11.2),facecolor=bg)
    fig.text(.05,.958,'Boötes Void  /  is the darkness observed?',fontsize=23,weight='bold')
    fig.text(.05,.928,'Accepted 05B-2A support mask, unchanged. A ray counts only where it crosses retained survey cells between z = 0.03 and 0.08.',fontsize=12.5,color=dim)
    for k,(t,name) in enumerate([(2,'Departure'),(90,'Entering'),(300,'Observation')]):
        ax=fig.add_axes([.05,.755-k*.155,.5,.118]);H=rays(q[t],192,36);L=H.sum(-1)*STEP
        im=ax.imshow(L,cmap=ramp,vmin=0,vmax=160,extent=[0,5760,1080,0],aspect='auto');ax.contour(np.linspace(0,5760,192),np.linspace(0,1080,36),L,[40],colors=warn,linewidths=2)
        for x in (1920,3840):ax.axvline(x,color=bg,lw=2)
        ax.set_xticks([]);ax.set_yticks([]);ax.set_title(f'{name}, {t} s.  {100*H[...,:20].mean():.0f}% of the nearest 40 Mpc in view is observed',loc='left',fontsize=12.5)
    cb=fig.colorbar(im,cax=fig.add_axes([.05,.415,.5,.014]),orientation='horizontal');cb.set_label('Observed depth along each ray (Mpc).  Any orange line encloses less than 40 Mpc.')
    ax=fig.add_axes([.62,.47,.345,.403]);p,_=M.sources();gx,gz=np.meshgrid(np.arange(-70,86,.5),np.arange(-75,61,.5));Y=-14
    ax.contourf(gx,gz,observed(np.stack([gx,np.full_like(gx,Y),gz],-1)),[.5,1.5],colors=['#16283b']);s=abs(p[:,1]-Y)<10
    ax.scatter(p[s,0],p[s,2],s=3.5,color=hue,linewidths=0,alpha=.85);ax.plot(q[:,0,0],q[:,0,2],color=warn,lw=2.5)
    for t,dx in ((0,4),(90,4),(480,4)):ax.plot(*q[t,0,[0,2]],'o',ms=8,color=warn,mec=bg,mew=1.5);ax.annotate(f'{t} s',q[t,0,[0,2]],xytext=(9,5),textcoords='offset points',fontsize=12,weight='bold')
    ax.set(xlim=(-70,85),ylim=(-75,60),xlabel='East of the reference centre (Mpc)',ylabel='North (Mpc)');ax.set_title('Camera path through a 20 Mpc slab, shaded where observed',loc='left',fontsize=12.5)
    T=[r['t'] for r in rows]
    ax=fig.add_axes([.05,.075,.4,.245]);ax.plot(T,[r['uniform40'] for r in rows],color=dim,lw=2,ls=(0,(4,2)));ax.plot(T,[r['within40'] for r in rows],color=hue,lw=2.5)
    ax.text(140,rows[25]['uniform40']+16,'Same observed volume, filled evenly',color=dim,fontsize=11.5);ax.text(140,rows[25]['within40']+22,'Measured galaxies',fontsize=11.5)
    ax.set_title('Galaxies in view closer than 40 Mpc',loc='left',fontsize=12.5);ax.set(xlabel='Time (s)',xlim=(0,480),ylim=(0,None));ax.grid(color=grid,lw=.6)
    ax=fig.add_axes([.53,.075,.435,.245]);ax.plot(T,[r['resolved'] for r in rows],color=hue,lw=2.5);ax.grid(color=grid,lw=.6)
    ax.set_title('Galaxies drawn larger than 14 px radius',loc='left',fontsize=12.5);ax.set(xlabel='Time (s)',xlim=(0,480),ylim=(0,None))
    fig.text(.05,.013,'DESI DR1 Iron v1.5 BGS Bright, redshift space. The even comparison uses the corridor mean density and local fibre assignment. Local review only.',fontsize=11,color=dim)
    fig.savefig(M.here/'media/coverage.png',dpi=120)
if __name__=='__main__':
    q,rows=run();(M.here/'local/coverage.json').write_text(json.dumps(rows));plate(q,rows)
    for r in rows[::4]:print(r)
