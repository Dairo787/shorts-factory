import subprocess,sys,json,numpy as np
from PIL import Image
D,o=sys.argv[1:3]; J=json.load(open(D+'/room.json')); W,H=J['w'],J['h']
def rd(n):
    b=subprocess.run(['ffmpeg','-v','error','-i',f'{D}/{n}_0001.exr','-f','rawvideo','-pix_fmt','gbrpf32le','-'],capture_output=True,check=True).stdout
    a=np.frombuffer(b,np.float32).reshape(3,H,W); return np.stack([a[2],a[0],a[1]],-1)
GR=['moon','fill','lamp','fire1','fire2','fire3','str1','str2','str3','candle','glow']
w=json.loads(sys.argv[3]) if len(sys.argv)>3 else {}
G={g:rd(g) for g in GR}; print({g:round(float(v.mean()),4) for g,v in G.items()})
def tone(L): x=np.clip(L,0,None); x=x*(1+x/9)/(1+x*.82); return (np.clip(x,0,1)**(1/2.2)*255).astype(np.uint8)
Image.fromarray(tone(sum(G[g]*w.get(g,1) for g in GR))).save(o+'.png')
t=[np.asarray(Image.fromarray(tone(v*2)).resize((480,270))) for v in G.values()]+[np.zeros((270,480,3),np.uint8)]
Image.fromarray(np.vstack([np.hstack(t[i:i+4]) for i in (0,4,8)])).save(o+'_g.jpg',quality=85)
