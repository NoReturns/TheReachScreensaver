"""Pilot-only coverage plate. No interpolation of galaxy positions."""
from pathlib import Path
import json,numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.colors import ListedColormap
from matplotlib.lines import Line2D
from matplotlib.patches import Patch

root=Path(__file__).resolve().parent
m=json.loads((root/'manifest.json').read_text())
def read(key):return np.load(root/'local'/(key+'.npy'))
coverage,assignment,mask=read('support')
tiles=read('tiles')
p=read('position')
bg,grey,gold,green,white='#09121d','#374658','#eeb26b','#55d5bd','#eff5fa'
plt.rcParams.update({'text.color':white,'axes.labelcolor':white,'axes.edgecolor':grey,
    'xtick.color':'#b9c9d7','ytick.color':'#b9c9d7','font.size':11,'axes.facecolor':bg})
fig=plt.figure(figsize=(16,9),facecolor=bg)
fig.text(.047,.925,'Boötes Void   /   observed corridor',fontsize=25,weight='bold')
fig.text(.047,.876,'DESI DR1   •   Iron v1.5   /   BGS Bright   /   16,860 galaxies   /   0.03 ≤ z < 0.08   /   approximate absolute r ≤ −18.5',fontsize=13)
ax=fig.add_axes([.062,.236,.39,.54])
ax.set_title('01    Angular selection',loc='left',pad=14,weight='bold')
ax.imshow(np.where(mask,2,np.where(coverage>0,1,0)).T,extent=[200,246,29,63],origin='lower',aspect='auto',
          cmap=ListedColormap([grey,'#946746','#187667']),interpolation='nearest')
ax.scatter(*tiles.T,s=20,facecolors='none',edgecolors=white,lw=.8)
ax.scatter(222.945833,45.795556,marker='+',s=180,color=white,lw=2)
ax.set(xlabel='Right ascension (degrees)',ylabel='Declination (degrees)',xlim=(200,246),ylim=(29,63))
ax.legend(handles=[Patch(color='#187667',label='Retained'),Patch(color='#946746',label='Below cuts or detached'),
    Patch(color=grey,label='No randoms'),Line2D([],[],marker='o',mfc='none',color=white,ls='',label='SV3 tile centres')],
    loc='upper left',bbox_to_anchor=(-.02,-.15),frameon=False,ncol=2,fontsize=10)
ax=fig.add_axes([.54,.485,.418,.29])
ax.set_title('02    Redshift-space section   /   ±10 Mpc north of centre',loc='left',pad=14,weight='bold')
x,y,n=p.T
cut=np.abs(n)<10
ax.scatter(-y[cut],x[cut],s=3,color=green,linewidths=0,alpha=.76)
ax.scatter(0,0,marker='+',s=90,color=white)
ax.set(xlabel='Offset along the central sightline (Mpc, positive away)',ylabel='East (Mpc)',xlim=(-110,125),ylim=(-105,115))
ax.grid(alpha=.1)
ax=fig.add_axes([.54,.188,.418,.173])
ax.set_title('03    Same sightlines within 6°   /   count per 1,000 Mpc³',loc='left',pad=9,weight='bold')
rho=np.array(m['perMpc3'])*1000
ax.bar(range(3),rho,color=[green,gold,green],width=.8)
for i,v in enumerate(rho):
    ax.text(i,v/2,f'{v:.2f}   (N = {m["selected"][i]})',color=bg,ha='center',va='center',fontsize=10,weight='bold')
ax.set_xticks(range(3),['11–14','14–17','17–20'])
ax.set_xlabel('cz (thousands of km/s)')
fig.text(.048,.039,'+   Historical direction / reference centre.   Gaps beyond the selected field are unknown.   Points are measured tracers, not a fitted boundary.',fontsize=11,color='#bbcada')
(root/'media').mkdir(exist_ok=True)
fig.savefig(root/'media/coverage.png',dpi=120)
