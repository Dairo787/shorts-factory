import sys,subprocess,numpy as np
from PIL import Image
f=sys.argv[1]; out=sys.argv[2]; w,h=[int(v) for v in subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height','-of','csv=p=0',f],capture_output=True,text=True).stdout.strip().split(',')]
p=subprocess.Popen(['ffmpeg','-v','error','-i',f,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE); prev=None; D=[];k=0; s=w/1280
R={'window':(370,160,700,390),'stove':(880,420,1100,560),'cat':(230,440,360,540),'table':(440,440,620,600),'vu+record':(390,400,650,460),'mantel':(840,170,1140,240),'kettle':(900,240,1000,400)}
S=[]
while True:
    b=p.stdout.read(w*h*3)
    if len(b)<w*h*3: break
    a=np.frombuffer(b,np.uint8).reshape(h,w,3)
    if prev is not None: D.append([np.abs(a[int(y0*s):int(y1*s),int(x0*s):int(x1*s)].astype(int)-prev[int(y0*s):int(y1*s),int(x0*s):int(x1*s)]).mean() for x0,y0,x1,y1 in R.values()]+[np.abs(a[::4,::4].astype(int)-prev[::4,::4]).mean()])
    if k%24==0 and len(S)<15: S.append(a.copy())
    prev=a; k+=1
D=np.array(D); print('frames',k); j=k//2-1
for i,n in enumerate([*R,'whole']): print(f'{n:10s} mean {D[:,i].mean():.3f} max {D[:,i].max():.3f} at {D[:,i].argmax()} | join {D[j,i]:.3f} around {np.round(D[j-3:j+4,i],3).tolist()}')
rows=[]
for n in ('window','stove','cat','table'):
    x0,y0,x1,y1=[int(v*s) for v in R[n]]; rows.append(np.hstack([np.asarray(Image.fromarray(q[y0:y1,x0:x1]).resize((280,int(280*(y1-y0)/(x1-x0))))) for q in S[::3]]))
Image.fromarray(np.vstack(rows)).save(out,quality=92)
