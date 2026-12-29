import cv2 as c,numpy as np
v=c.VideoCapture('input.mp4')
a=np.array([c.resize(v.read()[1][:,:,0],(480,270),interpolation=c.INTER_AREA) for i in range(180)],np.float32)-127
def norm(x):
 return np.clip((x-x.mean())/x.std()*45+127,0,255).astype('uint8')
def blur(x):return c.GaussianBlur(x,(0,0),3)
out=[]
for x,y in zip(a,a[1:]):
 d=np.array(c.phaseCorrelate(x,y)[0]).round().astype(int)
 out.append(abs(y-np.roll(x,d[::-1],(0,1))))
out=np.array(out)
# Exclude edges where alignment wraps pixels from the other side.
out[:,:6,:]=out[:,-6:,:]=out[:,:,:6]=out[:,:,-6:]=0
c.imwrite('grid.png',np.vstack([np.hstack([norm(blur(out[i:i+3].mean(0))) for i in [j,j+10]]) for j in range(0,100,20)]))
# Choose a short interval with six separated glyphs.
i=70
v.set(c.CAP_PROP_POS_FRAMES,i+1)
c.imwrite('source.png',v.read()[1])
def save(name,f):
 c.imwrite(name+'.png',c.resize(np.clip(f,0,255).astype('uint8'),(960,540),interpolation=c.INTER_CUBIC))
save('difference',out[i]*2)
avg=out[i:i+3].mean(0)
save('stack',avg*3)
smooth=c.GaussianBlur(avg,(0,0),1.5)
save('reveal',(smooth-18)*8)
