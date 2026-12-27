"""NowBit 003 score + sound design. 100% synthesised (no samples), timed from src/v003/timeline.json."""
import json, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
from scipy.io import wavfile
SR=48000; TL=json.load(open("src/v003/timeline.json")); D=TL["frames"]/30; N=int(D*SR); rng=np.random.default_rng(2)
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
    f=hz(m); n=int(SR/f); b=rng.uniform(-1,1,n); b=np.convolve(b,np.ones(4)/4,"same"); x=np.zeros(int(d*SR)); x[:n]=b; a=np.zeros(n+2); a[0]=1; a[n]=-.497; a[n+1]=-.497; return lfilter([1],a,x)*ad(T(d),.003,.22)*.55
def mar(m,d=.8): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*18)+.12*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*40))*.4
def brass(ms,d=.35,g=1.): 
    t=T(d+.15); x=sum(saw(hz(m),t,q) for m in ms for q in(-.004,.003,.0)); x=x/len(ms)/3; e=ad(t,.018,d*.9)*np.clip((d+.15-t)/.12,0,1); return (flt(x,3200)*e*.7+flt(x,900)*.6*e)*g
def pad(ms,d): t=T(d); x=sum(saw(hz(m),t+rng.random(),q) for m in ms for q in(-.005,.004,.001)); x=flt(flt(x/len(ms)/3,1300),2200); e=np.minimum(1,t/.35)*np.clip((d-t)/.4,0,1); return x*e*.42
def kick(): t=T(.35); return np.sin(2*np.pi*(46*t+(110/28)*(1-np.exp(-28*t))))*np.exp(-t*9)+flt(rng.standard_normal(len(t)),3000)*np.exp(-t*150)*.25
def snare(): t=T(.24); return flt(rng.standard_normal(len(t)),1500,"high")*np.exp(-t*19)*.42+np.sin(2*np.pi*190*t)*np.exp(-t*26)*.5
def snap(): t=T(.16); x=flt(rng.standard_normal(len(t)),[1400,3600],"band"); return x*(np.exp(-t*70)+.7*np.exp(-np.abs(t-.012)*160))*.9
def hat(o=False): t=T(.22 if o else .06); return flt(rng.standard_normal(len(t)),7500,"high")*np.exp(-t*(14 if o else 70))*.3
def rev(x,s=1.1,wet=.2): t=T(s); ir=np.stack([flt(rng.standard_normal(len(t)),5200)*np.exp(-t*(6/s)) for _ in "ab"],1); ir/=np.sqrt((ir**2).sum(0)); return x+wet*np.stack([fftconvolve(x[:,c],ir[:,c])[:N] for c in(0,1)],1)
def pan(m,d=.7): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t+.6*np.sin(2*np.pi*f*2*t)*np.exp(-t*9))*np.exp(-t*5)+.4*np.sin(2*np.pi*2.01*f*t)*np.exp(-t*7)+.18*np.sin(2*np.pi*3.98*f*t)*np.exp(-t*14))*(1+.25*np.sin(2*np.pi*6*t))*np.minimum(1,t/.004)*.42
def conga(f=210): t=T(.22); return np.sin(2*np.pi*(f*t+5*(1-np.exp(-40*t))))*np.exp(-t*20)*.6+flt(rng.standard_normal(len(t)),2500)*np.exp(-t*120)*.2
# ---- score: island groove in C at 116 bpm; the bar grid restarts on every story beat
B=60/116; dr=np.zeros((N,2)); mu=np.zeros((N,2)); lo=np.zeros((N,2))
SUN=[(36,[64,67,72]),(41,[65,69,72]),(43,[62,67,71]),(36,[64,67,72])]          # C F G C
MIN=[(45,[60,64,69]),(41,[60,65,69]),(38,[62,65,69]),(40,[59,64,68])]          # Am F Dm E
POLKA=[(41,[65,69,72]),(36,[64,67,72]),(43,[62,67,71]),(36,[64,67,72])]
def groove(t0,t1,ch=SUN,drums=2,bas=True,comp="pan",lead=None,g=1.,up=0,con=True):
    for b in range(int(np.ceil((t1-t0)/(4*B)-.02))):
        r,c=ch[b%4]; r+=up; c=[m+up for m in c]
        for s in range(16):
            t=t0+b*4*B+s*B/4+(B/4*.12 if s%2 else 0)
            if t>=t1-.05: return
            if drums==3 and s%4==0: put(lo,kick(),t,.7*g)
            if drums==3 and s%4==2: put(dr,hat(True),t,.5*g,.2)
            if drums in(1,2) and s in((0,6,10) if drums>1 else (0,8)): put(lo,kick(),t,.6*g)
            if drums>1 and s in(4,12): put(dr,snare(),t,.46*g)
            if drums and s%2==0: put(dr,hat(s==14),t,(.5 if s%4==2 else .3)*g,.3)
            if drums==1 and s in(4,12): put(dr,snap(),t,.5*g,-.2)
            if con and drums and s in(3,6,7,11,14,15): put(dr,conga(210 if s in(3,7,14) else 290),t,.42*g,-.4 if s%2 else .4)
            if bas and s in(0,3,6,8,11,14): put(lo,bass(r+{0:0,3:0,6:7,8:12,11:7,14:4 if ch is SUN else 7}[s],.24),t,.6*g)
            if comp=="pan" and s in(0,3,6,8,11,13,14): put(mu,pan(c[(s*5+b)%3]+(12 if s in(6,13) else 0)),t,.40*g,-.35 if s%2 else .35)
            if comp=="mar" and s%2==0: put(mu,mar(c[(s//2)%3]+12*(s//2%2)),t,.36*g,.4*np.sin(s))
            if comp=="pizz" and s in(2,5,8,10,13): put(mu,pizz(c[(s*5+b)%3]+(12 if s==13 else 0)),t,.45*g,-.35 if s%4 else .35)
            if lead=="brass" and s in(0,3,6): put(mu,brass(c,.16 if s<6 else .5),t,.34*g)
            if lead=="polka" and s%4==2: put(mu,brass(c,.1),t,.42*g,.2)
def tick(t0,t1,m=57):
    k=0; t=t0
    while t<t1-.04: put(mu,pizz([m,m,m+1,m][k%4],.3),t,.5*min(1,.45+k*.03),(-1)**k*.3); put(dr,hat(),t,.24); t+=B/2; k+=1
drone=lambda t0,t1,m,g: put(lo,pad([m,m+7,m+12],t1-t0+.3),t0,g)
groove(.0,A("hook2")-.08,drums=2,lead="brass",g=1.05)
groove(A("hook2")-.08,A("what")-.08,drums=1,comp="pizz",g=.95)
tick(A("what")-.08,A("two")-.35,60); drone(A("what"),A("two")-.3,36,.45)
groove(A("every")-.12,A("crazy")-.12,drums=2,comp="pan",g=1.)
drone(A("crazy"),A("africa")-.05,33,.7); tick(A("first")-.05,A("africa")-.1,57)
drone(A("africa"),A("free"),36,.55)
groove(A("free")-.08,A("newl")-.1,drums=2,comp="mar",lead="brass",g=1.05,up=5)
groove(A("newl")-.07,A("home")-.1,ch=MIN,drums=3,comp=None,lead="brass",g=1.15,con=False)
for i,(r,c_) in enumerate([(33,[60,64,69]),(29,[60,65,69])]): put(mu,pad([m for m in c_]+[r+12],.95+.3),A("home")-.05+i*.95,1.)
for q,m in enumerate([76,72,69,71,69]): put(mu,mar(m,1.2),A("home")+.1+q*.36,.5)
groove(A("eight")-.08,A("notice")-.08,drums=1,comp="pan",g=.8)
t=A("notice")-.05; k=0
while t<A("gpt")-.2: put(dr,hat(),t,.3); put(mu,pizz([48,55,52,55][k%4],.5),t,.42,(-1)**k*.3); t+=B; k+=1
groove(A("m80a")-.1,A("m80")-.1,drums=3,comp="pan",lead="brass",g=1.05,up=2)
groove(A("m80")-.1,A("sept")-.15,drums=2,comp="pan",lead="brass",g=1.12,up=2)
drone(A("sept"),A("super")-.05,33,.8); tick(A("pres")-.1,W("pres",4)-.1,57)
groove(A("super")-.1,A("guess")-.1,ch=MIN,drums=2,comp=None,lead="brass",g=1.05,con=False)
tick(A("guess")-.08,A("slo")-.15,62); drone(A("guess"),A("slo")-.1,38,.5)
groove(A("slo")-.1,A("over")-.15,ch=POLKA,drums=2,comp="mar",lead="polka",g=1.1)
drone(A("over"),A("no")-.05,33,.85); put(mu,mar(69,1.4),A("over")+.3,.5); put(mu,mar(64,1.4),A("over")+.8,.5)
groove(A("crash")-.1,A("down")-.05,ch=MIN,drums=2,comp="pizz",g=.95)
for i,(r,c_) in enumerate([(41,[60,65,69]),(43,[62,67,71])]): put(mu,pad(c_+[r],.85+.3),A("lost")-.08+i*.8,.95)
k=0; t=A("lost")-.05
while t<A("lucky")-.1: put(mu,pan([72,76,79,76,74,79,83,79][k%8]),t,.34,(-1)**k*.4); t+=B/2; k+=1
SLAM=W("loop",7)-W("hook1",4)+7/30   # the opening coin slam comes back
groove(A("lucky")-.08,SLAM-.05,drums=2,comp="pan",lead="brass",g=1.08)
groove(SLAM,A("end1")-.1,drums=2,lead="brass",g=1.08)
groove(A("end1")-.1,A("end2")-.1,drums=1,comp="pizz",g=.95)
tick(A("end2")-.1,W("end2",2)-.1,60)
# final chord: rings out fully before the video ends
END=W("end2",3)-.04
for m in(36,48): put(lo,bass(m,1.5),END,.8)
put(mu,brass([48,55,60,64,67,72,76],1.5),END,1.0); put(mu,pad([60,64,67,72],1.7),END,.7); put(lo,kick(),END,1.)
for q,m in enumerate([72,76,79,84,88,91,96]): put(mu,pan(m,1.2),END+.12+q*.085,.42,(-1)**q*.4)
put(dr,hat(True),END,.7,.2)
for t,ms,g in [(.2,[36,48,55,64,67],1.),(A("two")-.04,[41,53,60,65,69],1.05),(W("two",1)-.04,[48,55,64,67,72,76],1.25),(A("crazy")-.05,[33,45,51,57],1.),(A("africa")-.05,[41,53,60,65],.7),(W("free",12),[46,58,65,70,74],1.),(W("gpt",2)-.02,[43,55,62,67,71,74],1.2),(W("m80",4),[50,62,66,69,74],1.),(W("pres",4)+.2,[33,45,51,57],1.1),(A("slo")-.04,[41,53,60,65,69,72],1.2),(A("no")-.03,[48,55,60,64,67,72],1.2),(W("down",1),[33,45,51,57],1.1),(W("lucky",4),[48,60,64,67,72,76],1.1),(SLAM,[36,48,55,64,67],1.),(W("end2",2)-.04,[41,53,60,65,69],1.05)]: put(mu,brass(ms,.7),t,.78*g); put(lo,kick(),t,.9*g)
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
def splash(d=.7): t=T(d); return flt(rng.standard_normal(len(t)),[500,5200],"band")*np.minimum(1,t/.01)*np.exp(-t*7)*.8
def robo(n=4,b=600): 
    o=[]; 
    for _ in range(n): t=T(.055); f=b*2**(rng.integers(0,9)/6); o.append(np.sin(2*np.pi*f*t+1.6*np.sin(2*np.pi*f*.5*t))*np.sin(np.pi*t/.055)*.32); o.append(np.zeros(int(.012*SR)))
    return np.concatenate(o)
def baa(f0=360,d=.42): t=T(d); f=f0*(1+.07*np.sin(2*np.pi*11*t))*(1.08-.25*t/d); p=np.cumsum(f)/SR; x=sum(np.sin(2*np.pi*k*p)/k**.7 for k in range(1,12)); return flt(x,[500,2600],"band")*np.sin(np.pi*np.minimum(1,t/d))**.5*(.65+.35*np.sin(2*np.pi*11*t))*.35
def zap(): t=T(.3); return np.sign(np.sin(2*np.pi*(90*t)))*flt(rng.standard_normal(len(t)),2500,"high")*np.exp(-t*9)*.5
def fall(d): t=T(d); f=1500*np.exp(-t/d*1.9); return np.sin(2*np.pi*np.cumsum(f)/SR+.5*np.sin(2*np.pi*7*t))*np.clip((d-t)/.05,0,1)*.2
def scr(): return scratch()
def rain(d): t=T(d); return flt(rng.standard_normal(len(t)),[1500,8000],"band")*np.minimum(1,t/.1)*np.clip((d-t)/.1,0,1)*.16
def wave(d): t=T(d); return flt(rng.standard_normal(len(t)),900)*(.4+.6*np.sin(2*np.pi*t/3.)**2)*np.minimum(1,t/.05)*np.clip((d-t)/.2,0,1)*.13
def crowd(d): 
    t=T(d); x=np.zeros(len(t))
    for _ in range(22): f=rng.uniform(260,620)*(1+.05*np.sin(2*np.pi*rng.uniform(3,6)*t+rng.random()*6)); x+=np.tanh(2*np.sin(2*np.pi*np.cumsum(f)/SR+rng.random()*6))
    return flt(x/22,[500,2800],"band")*np.minimum(1,t/.12)*np.clip((d-t)/.4,0,1)*1.1
c=lambda x,t,g=1.,p=0.: put(S,x,t,g,p)
H=7/30
c(wave(A("two")),0,1); c(boom(1.3,42),H,1.15); c(thud(),H,1.); c(splash(),H,.7); c(ding(1046,1.2),H+.02,.7); c(baa(),H+.16,.8,.3); c(squeak(),H+.05,.5,-.4); c(robo(5,500),.62,.5)
m=W("hook1",4)
for i in range(40): c(coin(),m+rng.random()*1.1,.42,rng.uniform(-.8,.8))
c(reg(),m,.5); c(whoosh(.5,300,3000),m-.1,.6)
for i in("hook2","what","dot","africa","gpt","m80a","per","guess","ran","jump","crash","lost"): c(whoosh(),A(i)-.24,.62,rng.choice([-.3,.3]))
for q in range(4): c(paper(),A("hook2")+.1+q*.17,.4,-.3)
c(zap(),W("hook2",4)-.03,.8,.3); c(beep(),W("hook2",4)+.05,.6,.3); c(baa(330),W("hook2",4)+.16,.7,-.2)
k=W("hook3",3)+.1; c(thud(),k+.18,.8,.3); c(tock(900),k+.25,.8,.4); c(tock(1300),k+.33,.7,.2); c(tock(700),k+.45,.6,.5); c(boing(),k+.02,.5)
for q in range(7): c(robo(2,520+60*q),A("what")+q*.2,.35,(-1)**q*.6); c(splash(.25),A("what")+q*.2+.08,.2)
c(riser(1.1),A("two")-1.12,.85); c(boom(1.5,46),A("two")-.03,.9); c(splash(),A("two"),.6,-.3); c(boom(1.6,42),W("two",1)-.04,1.05); c(glint(),W("two",1)+.05,.9)
for q in range(14): c(pop(360+36*q,.09),A("every")-.02+q*.1,.4,np.sin(q)*.6)
c(boing(),A("jp")+.03,.5); c(ding(1318,.6),W("jp",2)-.03,.45); c(whoosh(.7,250,2500),A("ang")-.05,.6); c(glint(),W("ang",3),.6); c(thud(),W("ang",5)+.02,.9); c(ding(1568),W("ang",5)+.05,.5)
for q in range(8): c(tock(1700+rng.uniform(-200,200)),A("dot")+.12+q*(W("dot",9)-A("dot")-.4)/8,.5)
t=W("dot",9); c(thud(),t+.03,1.); c(boom(.9,56),t+.03,.6); c(ding(1760,.8),t+.05,.5); t=W("dot",13); c(whoosh(.45,600,4200),t-.45,.7); c(reg(),t-.03,.9)
for i in range(18): c(coin(),t+rng.random()*.6,.45,rng.uniform(0,.8))
c(scratch(),A("crazy")-.2,.9); c(boom(1.4,38),A("crazy")-.04,.8); c(squeak(False),W("first",3)+.05,.4); c(thud(),W("first",3)+.02,.8); c(riser(.7),A("africa")-.75,.6); c(thud(),A("africa")+.2,.6)
c(crowd(Z("free")-W("free",5)+.3),W("free",5),.8); 
for q in range(9): c(tock(700+60*q),A("free")+.4+q*.09,.25)
c(whoosh(.3),W("free",10)-.02,.6); c(thud(),W("free",10)+.22,.9); c(ding(1318),W("free",12)+.02,.5)
c(scr(),A("newl")-.02,1.); c(scr(),A("newl")+.28,.8); c(boom(1.1,50),W("newl",2)-.03,.8); c(scr(),W("newl",3),.7)
c(rain(Z("home")-A("home")+.1),A("home")-.05,1.3); c(squeak(False),W("home",5),.35)
for q in range(5): c(thud(),A("home")+.1+q*.35,.25)
c(wave(Z("eight")-A("eight")+.2),A("eight")-.1,1.8); c(splash(.5),A("eight")+.2,.35,-.4); c(thud(),W("eight",7)-.05,.6); c(ding(1568,.8),W("eight",7),.45); c(baa(380),W("eight",7)+.2,.55,.5)
q=0
while A("notice")+q*.25<A("gpt")-.25: c(tock(1500 if q%2 else 1200),A("notice")+q*.25,.45); q+=1
c(baa(300,.5),W("notice",4),.5,.5)
t=W("gpt",2)-.03; c(fall(.42)*1.6,t-.45,.8); c(boom(2.,38),t,1.25); c(splash(1.),t,.9); c(thud(),t,1.); 
for q in range(3): c(pop(600+120*q,.12),t+.2+q*.12,.7)
for q in range(16): c(thud(),A("m80a")-.05+q*.1,.4,(-1)**q*.4); 
for q in range(8): c(robo(3,500+70*q),A("m80a")+q*.2,.4,(-1)**q*.6)
t=A("m80"); c(riser(1.),W("m80",4)-1.,.5)
for i in range(80): c(coin(),t+rng.random()*(W("m80",5)-t+.6),.36,rng.uniform(-.8,.8))
c(boom(1.2),W("m80",4)+.03,.95); c(reg(),W("m80",4)+.06,.7)
for q in range(7): t=W("per",2)-.02+q*.1; c(thud(),t+.1,.55,-.6+.2*q); c(coin(),t+.1,.6,-.6+.2*q); c(pop(420+50*q),t+.1,.35,-.6+.2*q)
c(boom(1.6,36),A("sept")-.04,.9); 
for q in range(5): c(tock(2600),A("sept")+.2+q*.13,.25,rng.uniform(-.6,.6))
t=W("pres",4); c(whoosh(.4,400,4500),t-.12,1.,-.4); c(squeak(False),t+.1,.7,-.6); c(boom(1.3,44),t+.33,1.); c(ding(2093,.6),t+.36,.4)
c(boom(1.2,48),A("super")-.03,.8); c(glint(),W("super",2),1.); c(ding(1568,.7),W("super",2),.4)
c(whoosh(.8,250,2600),A("guess")+.1,.7); c(riser(.8),A("slo")-.85,.8)
c(boom(1.4,44),A("slo")-.02,1.05); c(thud(),A("slo")+.1,.9,-.5); c(thud(),A("slo")+.24,.9,.5); c(squeak(),A("slo")+.05,.6)
for q in range(11): c(thud(),A("ran")-.05+q*.09,.4,-.6+q*.12); c(splash(.2),A("ran")+q*.09,.22,-.6+q*.12)
for q in range(4): c(robo(3,700-60*q),A("ran")+q*.22,.4,q*.3-.4)
a,b=W("jump",4),W("jump",7)+.2
for q in range(20): c(tock(900+70*q),a+(b-a)*q/20,.35)
c(boom(1.1,50),b,.8); c(reg(),b+.02,.55)
c(rain(A("no")-A("over")),A("over")-.05,1.4); c(boom(1.2,36),A("over")-.03,.6); c(baa(280,.5),W("over",4)-.02,.4,.5)
c(boom(1.5,50),A("no")-.03,1.1); c(ding(1046),A("no"),.6); c(glint(),A("no")+.03,.6)
c(fall(A("down")-A("crash")+.65),A("crash")+.35,.9); c(crowd(1.0)*.6,W("crash",3)+.1,.5); c(boom(1.4,40),W("down",1)-.02,1.); c(thud(),A("down")+.55,.8)
for q in range(4): c(tock(700+100*q),A("down")+.6+q*.08,.5,.3)
c(squeak(),W("lost",2),.35,-.5); c(glint(),A("lucky")-.05,.5)
for i in range(26): c(coin(),W("lucky",4)-.05+rng.random()*1.,.42,rng.uniform(-.8,.8))
c(reg(),W("lucky",4),.6); c(baa(390),W("lucky",4)+.3,.5); c(whoosh(.7,250,3200),A("loop")-.15,.8); c(riser(.75),SLAM-.78,.6)
# the ending: slam, money, bucket robot falls apart, letters burst out
c(boom(1.3,42),SLAM,1.); c(thud(),SLAM,.9); c(splash(),SLAM,.6); c(ding(1046,1.2),SLAM+.02,.6); c(baa(),SLAM+.16,.7,.3)
m=W("loop",7)
for i in range(40): c(coin(),m+rng.random()*1.1,.40,rng.uniform(-.8,.8))
c(reg(),m,.45); c(whoosh(),A("end1")-.24,.62,-.3); c(robo(3,420),A("end1")+.05,.4,-.4)
k=W("end1",3)+4/30; c(thud(),k+.18,.8,.3); c(tock(900),k+.25,.8,.4); c(tock(1300),k+.33,.7,.2); c(tock(700),k+.45,.6,.5); c(boing(),k+.02,.5)
c(riser(.5),W("end2",2)-.52,.6)
for q in range(4): c(splash(.25),A("end2")+q*.13,.25,(-1)**q*.4)
c(boom(1.2,46),W("end2",2)-.03,.8); c(splash(),W("end2",2)-.03,.5,-.3); c(boom(1.6,42),END,1.05); c(splash(),END,.6,.3); c(glint(),END+.08,.9); c(reg(),END+.05,.55)
for i in range(34): c(coin(),END+.1+rng.random()**1.4*1.1,.38*(1-i/60),rng.uniform(-.8,.8))
sfx=rev(S,.7,.12)
music=np.tanh(music/np.abs(music).max()*1.7)/1.0; sfx=np.tanh(sfx*.9)
e=np.ones(N); k=int(.35*SR); e[-k:]=np.linspace(1,0,k)**1.5
for n,x in(("music",music*.55),("sfx",sfx*.75)): wavfile.write(f"public/audio/v003/{n}.wav",SR,(np.clip(x*e[:,None],-1,1)*32767).astype(np.int16))
print("score",D)
