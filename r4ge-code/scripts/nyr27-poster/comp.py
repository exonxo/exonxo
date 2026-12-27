"""beauty + depth -> sky.jpg, fore.png (alpha), glow.png (screen). args: beauty.npy depth.npy outdir"""
import sys,numpy as np; from PIL import Image; from scipy import ndimage as nd
b=np.load(sys.argv[1]).astype('f4'); z=np.load(sys.argv[2]); out=sys.argv[3]; N=b.shape[0]; k=N/1080
if z.shape[0]!=N: z=np.dstack([nd.zoom(z[...,i],N/z.shape[0],order=1) for i in range(4)])
SX,SY,HY=438*k,302*k,612*k; yy,xx=np.mgrid[0:N,0:N].astype('f4')
def tm(x): x=np.clip(x,0,None)*.92; return np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)
def srgb(x): return np.where(x<=.0031308,12.92*x,1.055*np.clip(x,1e-9,1)**(1/2.4)-.055)
def lin(h): c=np.array([int(h[i:i+2],16)/255 for i in(1,3,5)]); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
# ── sky (display-linear): night plum -> R4GE red -> gold at the horizon, thin clouds lit from below
st=[(0,'#150F1C'),(.17,'#3A1424'),(.42,'#A52A22'),(.66,'#EC5A2A'),(.86,'#FF9A4A'),(1,'#FFC98A')]; t=np.clip(yy/HY,0,1); sky=np.dstack([np.interp(t,[s[0] for s in st],[lin(s[1])[c] for s in st]) for c in range(3)])
g=np.random.default_rng(5)
def noise(sx,sy,seed):
    a=np.random.default_rng(seed).normal(size=(N//4+8,N//4+8)); a=nd.gaussian_filter(a,(sy*k/4,sx*k/4)); a=nd.zoom(a,4,order=1)[:N,:N]; return (a-a.mean())/a.std()
cl=sum(w*noise(sx,sy,s) for w,sx,sy,s in((1,150,14,1),(.7,70,7,2),(.45,30,3.5,3),(.25,12,1.8,4))); cl=np.clip((cl-.35)/2.2,0,1)*np.clip((yy/k-20)/160,0,1)*np.clip((590-yy/k)/150,0,1); cl=nd.map_coordinates(cl,[yy+(xx-N/2)*.06,xx],order=1,mode='nearest')[...,None]
r=np.hypot(xx-SX,yy-SY)/k; near=np.exp(-r/330)[...,None]; ccol=lin('#7A2433')*(1-near)+lin('#FFB56A')*near; sky=sky*(1-cl*.75)+ccol*cl*.75
sky=sky+near**2.2*lin('#FF9A45')*.75; R=105.; disc=np.clip((R-r)*k/1.5+.5,0,1)[...,None]; edge=np.clip(r/R,0,1)[...,None]; sun=lin('#FFFDF0')*(1-edge**3)+lin('#FFDF8C')*edge**3; sky=sky*(1-disc)+sun*disc
Image.fromarray((srgb(np.clip(sky,0,1))*255+g.uniform(0,1,(N,N,1))).clip(0,255).astype('uint8')).save(out+'/sky.png')
# ── the scene in the mist
A=np.clip(b[...,3:],0,1); c=b[...,:3]/np.maximum(A,1e-3); d=np.where(z[...,3]>.05,z[...,0]/np.maximum(z[...,3],.05),2000); h=np.where(z[...,3]>.05,z[...,1]/np.maximum(z[...,3],.05),0)
gm=nd.gaussian_filter(np.clip(1-np.abs(h)/.03,0,1)*(z[...,3]>.5),.5*k)[...,None]; gl=np.exp(-((xx-SX)/(150*k))**2)[...,None]; c=c*(1-gm*(1-np.array([.40,.47,.62])*(1+.75*gl)))
low=np.exp(-np.clip(h,0,None)/1.7); tau=np.clip(d-15,0,None)/430+np.clip(d-26,0,None)/150*low; f=1-np.exp(-tau); f=nd.gaussian_filter(f,.8*k)[...,None]*.97
sunny=np.exp(-np.abs(xx-SX)/(420*k))[...,None]; hz=lin('#E07A48')*(1-sunny)+lin('#FFC27C')*sunny*1.08
col=tm(c*np.array([1.05,.97,.93])); col=col**1.2; col=col*(1-f)+hz*f
col=np.clip(col,0,1); lum=col.mean(-1,keepdims=True); col=np.clip(lum+(col-lum)*1.12,0,1)
import os
if os.environ.get('BG'):   # painted look for the 2D crew: broad strokes instead of render grain
    for _ in range(2): col=np.dstack([nd.median_filter(col[...,i].astype('f4'),size=max(3,int(2.6*k)|1)) for i in range(3)])
Image.fromarray(np.dstack([srgb(col)*255+g.uniform(0,1,(N,N,1)),A*255]).clip(0,255).astype('uint8'),'RGBA').save(out+'/fore.png')
# ── light that spills: lamps and the sun
hot=np.clip(b[...,:3]-3.2,0,34)*A; hot=hot*np.exp(-np.clip(d-15,0,None)/240)[...,None]; G=np.zeros((N,N,3),'f4')
for s,w in((2.5,.06),(8,.13),(24,.19),(60,.12)): G+=np.dstack([nd.gaussian_filter(hot[...,i],s*k,truncate=3) for i in range(3)])*w*np.array([1,.86,.62])
G+=np.dstack([nd.gaussian_filter(hot[...,i],(1.6*k,85*k),truncate=3) for i in range(3)])*.09*np.array([1,.8,.55])
veil=np.exp(-r/170)[...,None]*.16*lin('#FFB45E')*(1-A*(1-.35*np.clip((d-14)/14,0,1)[...,None])*.85); G+=veil
G=srgb(np.clip(1-np.exp(-G),0,1)); Image.fromarray((G*255+g.uniform(0,1,(N,N,1))).clip(0,255).astype('uint8')).save(out+'/glow.png')
print('fog at',[(m,round(float(1-np.exp(-(max(0,m-15)/430+max(0,m-26)/150))),2)) for m in(23,34,55,77,150,300)])
