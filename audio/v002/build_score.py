"""NowBit 002 score + sound design. 100% synthesised (no samples), timed from src/v002/timeline.json."""
import json, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
from scipy.io import wavfile
SR=48000; TL=json.load(open("src/v002/timeline.json")); D=TL["frames"]/30; N=int(D*SR); rng=np.random.default_rng(2)
L={l["id"]:l for l in TL["lines"]}; A=lambda i:L[i]["s"]; Z=lambda i:L[i]["e"]; W=lambda i,n:[w for w in TL["words"] if w["line"]==i][n]["s"]
flt=lambda x,f,k="low",o=2: sosfilt(butter(o,f,k,fs=SR,output="sos"),x)
T=lambda d: np.arange(int(d*SR))/SR
hz=lambda m: 440*2**((m-69)/12)
def put(b,x,t,g=1.,pan=0.):
    i=int(t*SR); 
    if i<0: x=x[-i:]; i=0
    j=min(N,i+len(x)); 
    if j<=i: return
    a=(pan+1)*np.pi/4; b[i:j,0]+=x[:j-i]*g*np.cos(a)*1.414; b[i:j,1]+=x[:j-i]*g*np.sin(a)*1.414
def saw(f,t,det=0.): p=(f*(1+det)*t)%1; return 2*p-1
def ad(t,a,d): return np.minimum(1,t/a)*np.exp(-np.maximum(0,t-a)/d)
# ---- instruments
def bass(m,d=.3): t=T(d+.1); f=hz(m); x=np.tanh(1.6*(np.sin(2*np.pi*f*t)+.45*flt(saw(f,t),700))); return x*ad(t,.004,d*.55)*np.clip((d+.1-t)/.05,0,1)*.5
def pizz(m,d=.7):
    f=hz(m); n=int(SR/f); b=rng.uniform(-1,1,n); b=np.convolve(b,np.ones(4)/4,"same"); x=np.zeros(int(d*SR)); x[:n]=b; a=np.zeros(n+2); a[0]=1; a[n]=-.497; a[n+1]=-.497; return lfilter([1],a,x)*ad(T(d),.002,.22)*.55
def mar(m,d=.8): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*18)+.12*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*40))*.4
def brass(ms,d=.35,g=1.): 
    t=T(d+.15); x=sum(saw(hz(m),t,q) for m in ms for q in(-.004,.003,.0)); x=x/len(ms)/3; e=ad(t,.018,d*.9)*np.clip((d+.15-t)/.12,0,1); return (flt(x,3200)*e*.7+flt(x,900)*.6*e)*g
def pad(ms,d): t=T(d); x=sum(saw(hz(m),t+rng.random(),q) for m in ms for q in(-.005,.004,.001)); x=flt(flt(x/len(ms)/3,1300),2200); e=np.minimum(1,t/.35)*np.clip((d-t)/.4,0,1); return x*e*.42
def kick(): t=T(.35); return np.sin(2*np.pi*(46*t+(110/28)*(1-np.exp(-28*t))))*np.exp(-t*9)+flt(rng.standard_normal(len(t)),3000)*np.exp(-t*150)*.25
def snare(): t=T(.24); return flt(rng.standard_normal(len(t)),1500,"high")*np.exp(-t*19)*.42+np.sin(2*np.pi*190*t)*np.exp(-t*26)*.5
def snap(): t=T(.16); x=flt(rng.standard_normal(len(t)),[1400,3600],"band"); return x*(np.exp(-t*70)+.7*np.exp(-np.abs(t-.012)*160))*.9
def hat(o=False): t=T(.22 if o else .06); return flt(rng.standard_normal(len(t)),7500,"high")*np.exp(-t*(14 if o else 70))*.3
def rev(x,s=1.1,wet=.2): t=T(s); ir=np.stack([flt(rng.standard_normal(len(t)),5200)*np.exp(-t*(6/s)) for _ in "ab"],1); ir/=np.sqrt((ir**2).sum(0)); return x+wet*np.stack([fftconvolve(x[:,c],ir[:,c])[:N] for c in(0,1)],1)
# ---- score: Dm "caper" groove, 112 bpm, bar grid restarts on story beats
B=60/112; dr=np.zeros((N,2)); mu=np.zeros((N,2)); lo=np.zeros((N,2))
CH=[(38,[62,65,69]),(38,[62,65,69]),(43,[62,67,70]),(45,[61,64,69])]          # Dm Dm Gm A
MJ=[(41,[60,65,69]),(36,[60,64,67]),(38,[62,65,69]),(46,[62,65,70])]          # F C Dm Bb
def groove(t0,t1,ch=CH,drums=2,bas=True,comp="pizz",lead=None,g=1.,up=0):
    nb=int(np.ceil((t1-t0)/(4*B)-.02))
    for b in range(nb):
        r,c=ch[b%4]; r+=up; c=[m+up for m in c]
        for s in range(16):
            t=t0+b*4*B+s*B/4+(B/4*.16 if s%2 else 0)
            if t>=t1-.05: return
            if drums and s in((0,6,10) if drums>1 else (0,8)): put(lo,kick(),t,.62*g)
            if drums>1 and s in(4,12): put(dr,snare(),t,.5*g)
            if drums and s%2==0: put(dr,hat(s==14),t,(.5 if s%4==2 else .3)*g,.3)
            if drums==1 and s in(4,12): put(dr,snap(),t,.5*g,-.2)
            if bas and s in(0,3,6,8,11,14): put(lo,bass(r+{0:0,3:0,6:7,8:12,11:10,14:7}[s],.24),t,.62*g)
            if comp=="pizz" and s in(2,5,8,10,13): put(mu,pizz(c[(s*5+b)%3]+(12 if s==13 else 0)),t,.42*g,-.35 if s%4 else .35)
            if comp=="mar" and s%2==0: put(mu,mar(c[(s//2)%3]+12*(s//2%2)),t,.34*g,.4*np.sin(s))
            if lead=="brass" and s in(0,3,6): put(mu,brass([m for m in c],.16 if s<6 else .5),t,.36*g)
            if lead=="spy" and s in(0,2,4,6,10): put(mu,pizz([62,65,69,68,65][[0,2,4,6,10].index(s)]+up,1.),t,.6*g,.15)
def tick(t0,t1,m=50):
    k=0; t=t0
    while t<t1-.04: put(mu,pizz([m,m,m+1,m][k%4],.3),t,.5*min(1,.45+k*.03),(-1)**k*.3); put(dr,hat(),t,.24); t+=B/2; k+=1
drone=lambda t0,t1,m,g: put(lo,pad([m,m+7,m+12],t1-t0+.3),t0,g)
h2,h3=A("hook2"),A("hook3")
tick(0,h2-.1); drone(0,h2,38,.5)
groove(A("combo1")-.13,A("exec1")-.1,drums=2,comp="mar",g=.95)
tick(A("exec1")-.1,A("found1")-.1,57); drone(A("exec1"),A("found1"),45,.35)
drone(A("found1"),W("found2",2),38,.65)
groove(A("chg1")-.1,A("chg2")-.05,drums=2,lead="brass",g=1.)
groove(A("supp")-.07,A("vol1")-.1,drums=2,lead="brass",comp="pizz",g=1.)
groove(A("vol1")-.1,A("why")-.15,drums=2,lead="brass",comp="mar",g=1.05,up=2)
groove(A("why")-.1,A("this")-.35,drums=1,comp=None,lead="spy",g=.85)
groove(A("this")-.07,A("trust")-.1,ch=MJ,drums=2,lead="brass",comp="mar",g=1.05)
for i,(r,c) in enumerate([(38,[62,65,69]),(46,[62,65,70]),(41,[60,65,69]),(36,[60,64,67])]): t=A("trust")-.1+i*4*B*.87; put(mu,pad(c,4*B*.87+.3),t,.85) if t<A("ren1") else None
k=0; t=A("trust")-.1
while t<A("ren1")-.2: put(mu,mar([74,77,81,77,72,77,81,84][k%8]),t,.26,(-1)**k*.4); t+=B/2; k+=1
groove(A("see")-.1,A("ren1")-.1,ch=MJ,drums=1,comp=None,g=.6)
groove(A("ren1")-.1,A("prot")-.15,ch=MJ,drums=2,lead="brass",comp="mar",g=1.05)
groove(A("prot")-.1,A("ever")-.12,drums=1,comp=None,lead="spy",g=.95); drone(A("prot"),A("ever")-.1,38,.4)
for t,ms,g in [(h2-.03,[38,45,50,51],1.),(W("hook2",2),[38,44,50,56],1.1),(W("found2",2),[38,44,50,56],1.1),(A("chg2"),[50,57,62,66,69],1.),(A("this")-.04,[53,60,65,69,72,77],1.2),(W("half",3)-.02,[53,60,65,69],.8),(W("job",5),[50,57,62,65],.7),(A("ever")-.02,[38,44,50,56],1.1),(A("touch")+.75,[50,57,62,65,69,74],.95)]: put(mu,brass(ms,.7),t,.8*g); put(lo,kick(),t,.9*g)
music=rev(mu,1.2,.24)+rev(dr,.5,.1)+lo
# ---- sound effects
S=np.zeros((N,2))
def whoosh(d=.36,lo_=500,hi=5200): t=T(d); x=rng.standard_normal(len(t)); u=t/d; e=np.sin(np.pi*u**.8)**2; a=flt(x,[lo_,lo_*2.6],"band"); b=flt(x,[hi*.4,hi],"band"); return (a*(1-u)+b*u)*e*.9
def boom(d=1.3,f=44): t=T(d); return np.tanh(1.5*np.sin(2*np.pi*(f*t+(90/14)*(1-np.exp(-14*t)))))*np.exp(-t*3.2)+flt(rng.standard_normal(len(t)),420)*np.exp(-t*8)*.9
def thud(): t=T(.4); return np.sin(2*np.pi*(62*t+3*(1-np.exp(-30*t))))*np.exp(-t*13)+flt(rng.standard_normal(len(t)),900)*np.exp(-t*42)*.8
def pop(f=420,d=.12): t=T(d); return np.sin(2*np.pi*(f*t+f*3.2*t*t))*np.exp(-t*30)*.7
def ding(f=1568,d=1.1): t=T(d); return sum(np.sin(2*np.pi*f*r*t)*a*np.exp(-t*k) for r,a,k in[(1,1,4),(2.0,.45,6),(3.01,.25,9),(4.2,.12,14)])*.32
def coin(): f=rng.uniform(2300,3900); t=T(.3); return sum(np.sin(2*np.pi*f*r*t)*a for r,a in[(1,1),(1.52,.6),(2.31,.35)])*np.exp(-t*17)*.24
def reg():
    x=np.zeros(int(1.3*SR)); c=flt(rng.standard_normal(int(.05*SR)),2000,"high")*np.exp(-T(.05)*70); x[:len(c)]+=c*.8; i=int(.09*SR); d=ding(2093,1.1)+.7*ding(2637,1.1); x[i:i+len(d)]+=d; return x
def inflate(d): t=T(d); u=t/d; return flt(rng.standard_normal(len(t)),[700,2600],"band")*(.4+.6*np.abs(np.sin(2*np.pi*3.2*t)))*np.minimum(1,t/.1)*np.clip((d-t)/.1,0,1)*.35+np.sin(2*np.pi*(180*t+160*t*u))*.05*(.5+.5*np.sin(2*np.pi*6.4*t))
def squeak(up=True): t=T(.2); f=700+(900 if up else -350)*t/.2; return np.sin(2*np.pi*np.cumsum(f)/SR+2.5*np.sin(2*np.pi*31*t))*np.sin(np.pi*t/.2)*.3
def beep(): t=T(.13); return np.sign(np.sin(2*np.pi*1760*t))*.09+np.sin(2*np.pi*1760*t)*np.clip((.13-t)/.02,0,1)*.25
def riser(d): t=T(d); u=t/d; return flt(rng.standard_normal(len(t)),[900,7000],"band")*u**2.4*.55+np.sin(2*np.pi*(160*t+520*t*u))*u**3*.12
def glint(): t=T(.8); return sum(np.sin(2*np.pi*f*t)*np.exp(-t*6)*a for f,a in[(3136,.5),(4699,.4),(6272,.3),(7902,.2)])*np.minimum(1,t/.02)*.22
def tock(f=1900): t=T(.06); return np.sin(2*np.pi*f*t)*np.exp(-t*85)*.5+flt(rng.standard_normal(len(t)),3000,"high")*np.exp(-t*160)*.3
def boing(): t=T(.55); f=150+110*np.exp(-t*4)*np.sin(2*np.pi*13*t); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*6)*.5+np.sin(4*np.pi*np.cumsum(f)/SR)*np.exp(-t*8)*.2
def steam(): t=T(.6); return flt(rng.standard_normal(len(t)),3500,"high")*np.sin(np.pi*np.minimum(1,t/.6)**.4)*.28
def paper(): t=T(.35); return flt(rng.standard_normal(len(t)),2200,"high")*np.abs(np.sin(2*np.pi*9*t))**3*np.exp(-t*5)*.3
def scratch(): t=T(.26); f=900*np.sin(np.pi*t/.26)+200; return flt(rng.standard_normal(len(t)),[600,3000],"band")*np.abs(np.sin(2*np.pi*np.cumsum(f/60)/SR))*np.sin(np.pi*t/.26)*.9
c=lambda x,t,g=1.,p=0.: put(S,x,t,g,p)
c(squeak(),.22,.55,.4); c(riser(1.0),h2-1.02,.7); c(boom(),h2-.03,.75); c(thud(),W("hook2",2),.9); c(scratch(),h3-.2,.7); c(boing(),h3+.42,.8)
for i in("infl1","exec1","supp","cola","mem1","fees","trust","ren1"): c(whoosh(),A(i)-.24,.62,rng.choice([-.3,.3]))
c(boing(),A("combo1")-.05,.45); c(thud(),A("combo2")+.08,.7,.3); c(boom(.9,55),A("combo3")+.1,.6); c(reg(),A("combo3")+.12,.55)
yt=np.linspace(0,1,17)
for u in yt: c(tock(1500),A("since")+.12+u*(Z("since")-A("since")-.5)*(1-(1-u)**1.4*.35),.4)
c(ding(),Z("since")-.3,.5); c(inflate(Z("infl2")-A("infl1")-.6),A("infl1")+.1,.75); c(squeak(),A("infl2")+.5,.35); c(squeak(),A("infl2")+1.,.4)
c(paper(),A("exec1")+.1,.8,-.4); c(paper(),A("exec1")+.9,.6,.4); c(paper(),A("exec2")+.2,.6); c(boing(),W("exec2",5)+.15,.5)
c(riser(.8),A("found2")-.75,.55); c(boom(1.5),W("found2",2),.95); c(thud(),W("found2",2)+.01,.8); c(tock(900),A("found3")-.12,.7); c(squeak(False),Z("found3")+.02,.5,.4)
for i in range(8): c(pop(380+60*i),A("chg1")+.05+i*.2,.35,(-1)**i*.5)
c(boom(1.1,50),A("chg2")-.03,.85); c(glint(),A("chg2")+.12,.7)
c(thud(),W("supp",3)-.03,1.); c(whoosh(.5,300,3000),W("supp",3),.5,.5)
c(thud(),W("fact1",1)+.04,.9); c(steam(),W("fact1",1)+.3,.8,-.3); c(boom(1.1,48),A("fact2")+.17,.95); c(steam(),A("fact2")+.4,.7,.3)
c(whoosh(.3),W("cola",4)-.2,.6); c(pop(520),W("cola",4)+.05,.9); c(ding(1760,.6),W("cola",4)+.12,.3)
for i in range(46): c(pop(rng.uniform(260,520),.07),A("vol1")+.1+i*.052,.2,rng.uniform(-.7,.7))
c(riser(1.2),W("vol2",3)-1.05,.5); c(boom(1.2),W("vol2",3)+.15,.8); c(reg(),W("vol2",3)+.18,.45)
for i in range(14): c(pop(430+45*(i%7),.09),A("vol3")-.05+(i//7)+(i%7)*.053,.42,-.6+.2*(i%7))
for i in range(4): c(tock(),A("vol3")-.1+i*.5,.7)
c(thud(),A("why")-.08,.6); c(squeak(False),W("not",4),.35)
c(riser(.9),A("this")-.95,.9); c(boom(1.8,42),A("this")-.04,1.1); c(glint(),A("this")+.05,.9)
for i in range(22): c(coin(),A("this")+.05+rng.random()*.9,.5,rng.uniform(-.8,.8))
c(beep(),W("mem2",4)+.02,.9,.3); c(whoosh(.5,300,2200),W("mem2",4)+.2,.5); c(reg(),A("mem3")-.05,.7)
for i in range(70): c(coin(),A("fees")+.05+(rng.random()**.8)*(W("fees",8)-A("fees")+.35),.36,rng.uniform(-.7,.7))
c(boom(1,52),W("fees",9),.6); c(whoosh(.5,300,3000),A("half")-.05,.5,.3); c(thud(),A("half")+.35,.6,.3); c(ding(1046,.9),W("half",3)+.05,.6); c(thud(),W("half",3),.7)
c(pop(300,.2),A("trust")+.15,.6); c(whoosh(.35),A("job")-.12,.5,-.4); c(thud(),A("job")+.18,.7,-.3); c(glint(),W("job",5)+.06,.9)
c(ding(1318),W("see",5)-.05,.6); c(ding(1568,.8),A("side")+.05,.35); c(ding(1975,.8),A("side")+.2,.35)
for i in range(9): c(pop(400+50*i),A("ren2")-.04+i*.107,.6,-.6+.15*i); 
c(ding(1568),W("ren2",4),.45); c(thud(),A("prot")-.08,.5)
c(squeak(),A("never")+.25,.4,.6); c(squeak(),A("never")+.62,.4,.5); c(riser(.6),A("ever")-.66,.6); c(boom(1.5,46),A("ever")-.05,1.); c(boom(1.1,50),A("touch")-.02,.7); c(squeak(),A("touch")+.18,.6,.4); c(whoosh(.4),A("touch")+.62,.6,.6); c(glint(),A("touch")+.8,.6)
sfx=rev(S,.7,.12)
music=np.tanh(music/np.abs(music).max()*1.7)/1.0; sfx=np.tanh(sfx*.9)
e=np.ones(N); k=int(.12*SR); e[-k:]=np.linspace(1,0,k)
for n,x in(("music",music*.55),("sfx",sfx*.75)): wavfile.write(f"public/audio/v002/{n}.wav",SR,(np.clip(x*e[:,None],-1,1)*32767).astype(np.int16))
print("score",D)
