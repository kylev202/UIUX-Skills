import sys,time,json;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from kit import *;from shots import S
import shots3
HUE=json.load(open(D+'/hues.json'))
W,H,spp=int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
for job in sys.argv[1].split(','):
    if len(sys.argv)>6 and os.path.exists(f"{D}/{sys.argv[6]}/{job.replace(':','-')}{sys.argv[5]}.png"):continue
    n,h=job.split(':');t=time.time();reset();S[n](HUE[n.replace('item_','').split('_')[0].rstrip('0123456789')][int(h)]);
    c=bpy.context.scene.camera.data;c.sensor_fit='VERTICAL';c.sensor_height=36;m=sys.argv[5];J=n[0]=='j' or n in('cabin_a','beach_a','photo_a','paint_b','paint_z')
    if m=='p' and not J:c.lens*=1.18;c.shift_y=.09 if n[-1]=='a' else 0
    if m=='m':c.lens*=.98;c.shift_y=.19
    if m=='w':c.lens*=1 if J else 1.58;c.shift_x=0 if J else -.25
    if m=='w' and J:c.lens*=1.35
    shoot(f'{D}/'+(sys.argv[6] if len(sys.argv)>6 else 'out')+'/'+f'{n}-{h}{m}.png',W,H,spp);print('DONE',n,h,round(time.time()-t,1),flush=True)
