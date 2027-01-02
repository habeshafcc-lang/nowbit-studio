"""NowBit 004 score + sound design. 100% synthesised (no samples), timed from src/v004/timeline.json.
The idea: the 'crime' is scored with the family tune played BACKWARDS. When the tape runs the right way, so does the tune."""
import json, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
from scipy.io import wavfile
SR=48000; TL=json.load(open("src/v004/timeline.json")); D=TL["frames"]/30; N=int(D*SR); rng=np.random.default_rng(2)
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
def bass(m,d=.3): t=T(d+.1); f=hz(m); x=np.tanh(1.6*(np.sin(2*np.pi*f*t)+.45*flt(saw(f,t),700))); return x*ad(t,.004,d*.55)*np.clip((d+.1-t)/.05,0,1)*.5
def pizz(m,d=.7):
    f=hz(m); n=int(SR/f); b=rng.uniform(-1,1,n); b=np.convolve(b,np.ones(4)/4,"same"); x=np.zeros(int(d*SR)); x[:n]=b; a=np.zeros(n+2); a[0]=1; a[n]=-.497; a[n+1]=-.497; return lfilter([1],a,x)*ad(T(d),.003,.22)*.55
def mar(m,d=.8): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*18)+.12*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*40))*.4
def pad(ms,d): t=T(d); x=sum(saw(hz(m),t+rng.random(),q) for m in ms for q in(-.005,.004,.001)); x=flt(flt(x/len(ms)/3,1300),2200); e=np.minimum(1,t/.35)*np.clip((d-t)/.4,0,1); return x*e*.42
def kick(): t=T(.35); return np.sin(2*np.pi*(46*t+(110/28)*(1-np.exp(-28*t))))*np.exp(-t*9)+flt(rng.standard_normal(len(t)),3000)*np.exp(-t*150)*.25
def snare(): t=T(.24); return flt(rng.standard_normal(len(t)),1500,"high")*np.exp(-t*19)*.42+np.sin(2*np.pi*190*t)*np.exp(-t*26)*.5
def hat(o=False): t=T(.22 if o else .06); return flt(rng.standard_normal(len(t)),7500,"high")*np.exp(-t*(14 if o else 70))*.3
def rev(x,s=1.1,wet=.2): t=T(s); ir=np.stack([flt(rng.standard_normal(len(t)),5200)*np.exp(-t*(6/s)) for _ in "ab"],1); ir/=np.sqrt((ir**2).sum(0)); return x+wet*np.stack([fftconvolve(x[:,c],ir[:,c])[:N] for c in(0,1)],1)
def whoosh(d=.36,lo_=500,hi=5200): t=T(d); x=rng.standard_normal(len(t)); u=t/d; e=np.sin(np.pi*u**.8)**2; a=flt(x,[lo_,lo_*2.6],"band"); b=flt(x,[hi*.4,hi],"band"); return (a*(1-u)+b*u)*e*.9
def boom(d=1.3,f=44): t=T(d); return np.tanh(1.5*np.sin(2*np.pi*(f*t+(90/14)*(1-np.exp(-14*t)))))*np.exp(-t*3.2)+flt(rng.standard_normal(len(t)),420)*np.exp(-t*8)*.9
def thud(): t=T(.4); return np.sin(2*np.pi*(62*t+3*(1-np.exp(-30*t))))*np.exp(-t*13)+flt(rng.standard_normal(len(t)),900)*np.exp(-t*42)*.8
def pop(f=420,d=.12): t=T(d); return np.sin(2*np.pi*(f*t+f*3.2*t*t))*np.exp(-t*30)*.7
def ding(f=1568,d=1.1): t=T(d); return sum(np.sin(2*np.pi*f*r*t)*a*np.exp(-t*k) for r,a,k in[(1,1,4),(2.0,.45,6),(3.01,.25,9),(4.2,.12,14)])*.32
def squeak(up=True): t=T(.2); f=700+(900 if up else -350)*t/.2; return np.sin(2*np.pi*np.cumsum(f)/SR+2.5*np.sin(2*np.pi*31*t))*np.sin(np.pi*t/.2)*.3
def riser(d): t=T(d); u=t/d; return flt(rng.standard_normal(len(t)),[900,7000],"band")*u**2.4*.55+np.sin(2*np.pi*(160*t+520*t*u))*u**3*.12
def glint(): t=T(.8); return sum(np.sin(2*np.pi*f*t)*np.exp(-t*6)*a for f,a in[(3136,.5),(4699,.4),(6272,.3),(7902,.2)])*np.minimum(1,t/.02)*.22
def tock(f=1900): t=T(.06); return np.sin(2*np.pi*f*t)*np.exp(-t*85)*.5+flt(rng.standard_normal(len(t)),3000,"high")*np.exp(-t*160)*.3
def paper(): t=T(.35); return flt(rng.standard_normal(len(t)),2200,"high")*np.abs(np.sin(2*np.pi*9*t))**3*np.exp(-t*5)*.3
def crowd(d): 
    t=T(d); x=np.zeros(len(t))
    for _ in range(22): f=rng.uniform(260,620)*(1+.05*np.sin(2*np.pi*rng.uniform(3,6)*t+rng.random()*6)); x+=np.tanh(2*np.sin(2*np.pi*np.cumsum(f)/SR+rng.random()*6))
    return flt(x/22,[500,2800],"band")*np.minimum(1,t/.12)*np.clip((d-t)/.4,0,1)*1.1
F=1/30; VO=lambda i,n: W(i,n)
def piano(m,d=1.6,v=1.):
    t=T(d); f=hz(m); x=sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*t+k)*(.9**k/k**1.15)*np.exp(-t*(1.6+.55*k)*(f/260)**.35) for k in range(1,9)); return (x*np.minimum(1,t/.004)+flt(rng.standard_normal(len(t)),900)*np.exp(-t*90)*.12)*np.clip((d-t)/.15,0,1)*.34*v
def box(m,d=1.4): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t*3.6)+.3*np.sin(2*np.pi*3*f*t)*np.exp(-t*9)+.14*np.sin(2*np.pi*5.4*f*t)*np.exp(-t*18))*np.minimum(1,t/.002)*np.clip((d-t)/.1,0,1)*.34
def strings(ms,d,at=.25,rl=.5,br=1700):
    t=T(d+rl); vib=.0032*np.sin(2*np.pi*5.2*t)*np.minimum(1,t/.6); x=0
    for m in ms:
        for q in(-.004,.0,.0045): p=np.cumsum(hz(m)*(1+q+vib))/SR+rng.random(); x=x+2*(p%1)-1
    return flt(flt(x/len(ms)/3,br),br*1.7)*np.minimum(1,t/at)*np.clip((d+rl-t)/rl,0,1)*.5
# ---------- the family tune (D major). n = number of beats before the last chord
MEL=[(0,78,1),(1,81,.5),(1.5,83,.5),(2,86,1.5),(3.5,81,.5),(4,79,1),(5,83,.5),(5.5,81,.5),(6,78,2),(8,76,.5),(8.5,78,.5),(9,79,1),(10,74,1),(11,81,1),(12,79,.5),(12.5,78,.5),(13,76,1),(14,76,.5),(14.5,73,.5),(15,76,1)]
CH=[(38,[62,66,69]),(43,[62,67,71]),(35,[62,66,71]),(33,[61,64,69])]
def tune(B,n,warm=1.,tail=2.2,start=0):
    M=int((n*B+tail+1)*SR); b=np.zeros((M,2))
    def p(x,t,g=1.,pan=0.):
        i=int(t*SR); j=min(M,i+len(x)); a=(pan+1)*np.pi/4; b[i:j,0]+=x[:j-i]*g*np.cos(a)*1.414; b[i:j,1]+=x[:j-i]*g*np.sin(a)*1.414
    for bt,m,d in MEL:
        if start<=bt<start+n: p(piano(m,1.9),(bt-start)*B,.95,.12); p(box(m+12,1.3),(bt-start)*B,.32*warm,-.35)
    for k in range(int(n//4)):
        r,c=CH[int(start//4)+k]; t0=k*4*B
        for q in range(8): p(piano([r+12,c[0],c[1],c[2],c[1],c[2],c[0],c[2]][q],1.),t0+q*B/2,.42,-.3+.08*q)
        p(strings(c,4*B-.2),t0,.55*warm); p(strings([r+12,r],4*B-.2,br=700),t0,.6*warm)
    p(piano(38,tail),n*B,1.); p(piano(50,tail),n*B,.8)
    for q,m in enumerate([62,66,69,74,78,86]): p(piano(m,tail),n*B+q*.035,.7,(-1)**q*.3)
    p(strings([50,62,66,69,74],tail-.9,at=.12,rl=.8),n*B,.9*warm); p(box(98,1.6),n*B+.25,.3); return b
def puts(b,x,t,g=1.): put(b,x[:,0],t,0); i=int(t*SR); x=x[max(0,-i):]; i=max(0,i); j=min(N,i+len(x)); b[i:j]+=x[:j-i]*g
mu=np.zeros((N,2)); lo=np.zeros((N,2)); dr=np.zeros((N,2)); S=np.zeros((N,2)); c=lambda x,t,g=1.,p=0.: put(S,x,t,g,p)
CUT=Z("candle")+F; BR=A("first")-12*F; AG=A("again")
def low(t0,t1,m,g=.5): put(lo,strings([m,m+12],t1-t0,at=.1,rl=.25,br=420),t0,g)
def pulse(t0,t1,m,step=.3,g=.5,hats=True):
    k=0; t=t0
    while t<t1-.05: put(lo,bass(m+(0,0,1,0,0,3,1,0)[k%8],step*.8),t,g*(1. if k%4==0 else .7)); hats and put(dr,hat(),t+step/2,.2,.3); k+=1; t+=step
# 1 hook + court: reversed swell into a hit, nervous low pulse
put(lo,boom(1.6,40),0,.9); put(mu,strings([50,53,56,62],1.6,at=.03,rl=.25,br=2300),0,.75); pulse(0,A("isthief")-.1,38,.28,.55)
put(mu,strings([62,63],A("isthief")-A("twelve"),at=.5,br=1300),A("twelve"),.4); put(mu,piano(50,2),A("isthief")-.05,.9); put(mu,piano(56,2),A("isthief")-.05,.5)
# 2 the tape: the family tune, reversed
t0,t1=A("tape")-4*F,A("who")-3*F; d=t1-t0; tn=tune((d-1.1)/16,16,.8,1.4); tn=tn[:int(d*SR)][::-1]; k=np.minimum(1,np.arange(len(tn))/SR/.15); tn=np.stack([flt(tn[:,q],2100) for q in(0,1)],1)*k[:,None]; puts(mu,tn,t0,.95); low(t0,t1,38,.6)
# 3 outrage -> GUILTY
pulse(A("who")-.1,A("guilty")-.15,38,.2,.7); put(mu,strings([62,65,68],A("guilty")-A("people"),at=1.3,rl=.05,br=2400),A("people"),.85)
for q in range(12): put(dr,snare(),A("people")+.2+q*(A("guilty")-A("people")-.35)/12,.16+.03*q)
put(lo,boom(2.2,36),A("guilty"),1.15); put(mu,strings([38,50,53,56,62],.9,at=.01,rl=.5,br=2500),A("guilty"),1.)
# 4 "Anything to say?" -> almost nothing left
for q,(t,m) in enumerate([(A("say")+.1,62),(Z("say")+.12,65),(A("no")-.15,57),(A("no")+.5,53)]): put(mu,piano(m,2),t,.7)
low(A("say"),A("candle")-.2,38,.35)
for q,m in enumerate([86,88,90,93,95]): put(mu,box(m,1.),A("candle")+.15+q*.42,.5,.3)
# 5 CUT..again = true silence. then heartbeat and a riser
for t in np.arange(AG+.05,BR-.3,.62): put(lo,kick(),t,.7); put(lo,kick(),t+.17,.45)
put(mu,strings([57,61,64,69],BR-A("right")-.1,at=1.3,rl=.06,br=2300),A("right"),.8)
# 6 the right way round: the same tune, forwards, warm
n1=A("where")-3*F-BR; fw=tune((n1-.75)/16,16,1.15,1.); puts(mu,fw[:int(n1*SR)]*np.minimum(1,np.arange(int(n1*SR))[::-1]/SR/.06)[:,None],BR,1.25); put(lo,boom(1.2,50),BR,.5)
# 7 lawyer / warehouse / monday / tuesday
pulse(A("where")-.1,A("ware")-.15,38,.2,.65); put(mu,strings([56,62,65],Z("where")-A("where"),at=.02,rl=.1,br=2300),A("where")-.08,.6)
put(lo,boom(1.6,40),A("ware")-.05,.7); low(A("ware"),A("monday"),35,.55)
for t,m in [(A("ware"),59),(A("ware")+.7,62),(A("mom"),66),(A("mom")+.55,64),(A("mom")+1.05,62)]: put(mu,piano(m,1.8),t,.75)
put(mu,strings([47,54,59,62],A("tues")-A("monday")-.1,at=.3,br=1300),A("monday"),.85)
for q,m in enumerate([66,64,62,61,59]): put(mu,piano(m,1.5),A("monday")+q*.45,.7)
put(mu,strings([43,55,59,62],A("back")-A("tues")-.05,at=.25,br=1500),A("tues"),.8); put(mu,strings([45,57,61,64,69],A("did")-A("back")-.3,at=.35,rl=.3,br=1900),A("back"),1.)
for q,m in enumerate([67,69,71,73]): put(mu,piano(m,1.5),A("tues")+.1+q*.42,.7)
# 8 steal it / yes / the vote
for t,m in [(A("did")+.05,54),(A("did")+.9,57),(A("yes")-.1,62),(A("yes")+.05,66)]: put(mu,piano(m,2.2),t,.75)
pulse(A("voted")-.05,A("six1")-.1,40,.24,.55); put(lo,boom(1.1,44),A("six1")-.03,.8); put(mu,strings([52,55,58],.7,at=.02,br=2200),A("six1")-.03,.7); put(lo,boom(1.1,52),A("six2")-.03,.7); put(mu,strings([57,61,64,69],.95,at=.02,br=2400),A("six2")-.03,.85)
for q,m in enumerate([55,59,62,66,69]): put(mu,piano(m,2),A("home")-.02+q*.24,.75,.1*q)
put(mu,strings([43,55,59,62],A("with")-A("home")-.25,at=.3,br=1700),A("home"),.7)
# 9 ending: tune again, last chord lands on the last word and rings out
s0=A("with")-.13; END=W("way",len([w for w in TL["words"] if w["line"]=="way"])-1)+.12; e9=tune((END-s0)/12,12,1.1,D-END+.3,start=4); puts(mu,e9,s0,1.25)
for q,m in enumerate([86,90,93,98]): put(mu,box(m,1.3),END+.2+q*.09,.35,(-1)**q*.4)
music=rev(mu,1.5,.26)+rev(dr,.5,.1)+lo
# hard silence on the candle
g=np.ones(N); i,j=int((CUT-.02)*SR),int((AG-4*F)*SR); g[i:j]=0; g[i-400:i]=np.linspace(1,0,400); music*=g[:,None]
# ---------- sound effects
def wind(d,f=500): t=T(d); return flt(rng.standard_normal(len(t)),[f*.6,f*1.7],"band")*(.6+.4*np.sin(2*np.pi*.37*t+1))*np.minimum(1,t/.15)*np.clip((d-t)/.15,0,1)*.5
def scrape(d): t=T(d); x=flt(rng.standard_normal(len(t)),[180,1300],"band")*(.55+.45*np.sign(np.sin(2*np.pi*17*t+2*np.sin(2*np.pi*3*t)))); return x*np.minimum(1,t/.08)*np.clip((d-t)/.1,0,1)*.9
def step(): t=T(.22); return flt(rng.standard_normal(len(t)),[300,2600],"band")*np.exp(-t*26)*.7+np.sin(2*np.pi*70*t)*np.exp(-t*25)*.8
def glitch(): t=T(.16); return flt(rng.standard_normal(len(t)),[1500,7000],"band")*(np.sin(2*np.pi*43*t)>-.2)*np.exp(-t*10)*.55
def hum(d): t=T(d); return (np.sin(2*np.pi*60*t)*.12+np.sin(2*np.pi*120*t)*.05+flt(rng.standard_normal(len(t)),5000,"high")*.035)*np.minimum(1,t/.03)*np.clip((d-t)/.03,0,1)
def gavel(): t=T(.5); return (np.sin(2*np.pi*310*t)*np.exp(-t*26)+.6*np.sin(2*np.pi*820*t)*np.exp(-t*45)+np.sin(2*np.pi*95*t)*np.exp(-t*12))*.8+flt(rng.standard_normal(len(t)),3500)*np.exp(-t*90)
def click(): return np.concatenate([tock(2600)*.8,np.zeros(int(.05*SR)),tock(1500)])
def creak(d=.6): t=T(d); f=240+90*np.sin(np.pi*t/d); return flt(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*(np.sin(2*np.pi*np.cumsum(f/9)/SR)>.3),[500,2600],"band")*np.sin(np.pi*t/d)*.35
def sob(f0=430,d=.5): t=T(d); f=f0*(1.1-.25*t/d)*(1+.03*np.sin(2*np.pi*9*t)); p=np.cumsum(f)/SR; return flt(sum(np.sin(2*np.pi*k*p)/k for k in range(1,8)),[400,2400],"band")*np.sin(np.pi*t/d)**.7*.3
R=lambda x:x[::-1]
E1=A("watch2")-3*F
c(R(boom(.8,46)),0,.35); c(hum(E1),0,1.1); c(wind(E1,620),0,1.1)
for q in range(4): c(R(step()),.12+q*.4,.7,.2)
c(glitch(),E1,1.); c(hum(A("tape")-.2-E1),E1,.35); c(click(),E1+.08,.5,-.3); c(whoosh(.4,300,3000),A("twelve")-.28,.6); c(crowd(1.2)*.5,A("twelve"),.35); c(boom(1.4,40),A("isthief")-.08,.8)
for i,nx,(r0,rd) in (("tape","table",(.15,1.7)),("table","heater",(.05,1.)),("heater","winter",(.05,1.))):
    a=A(i)-(4 if i=="tape" else 3)*F; c(glitch(),a,.9); c(hum(A(nx)-a),a,.9); c(R(thud()),a+.02,.9); c(R(scrape(rd)),a+r0,.75,.2); [c(R(step()),a+.2+q*.3,.5,.3) for q in range(int(rd/.3))]
a=A("winter")-3*F; c(glitch(),a,.8); c(wind(A("who")-a-.1,520),a,1.2); c(hum(A("who")-a-.1),a,.9)
c(R(sob(420,.45)),A("face")+.55,.7,-.2); c(R(sob(470,.5)),A("last")+.1,.6,-.2); c(glitch(),A("last")-3*F,.7); c(R(whoosh(.5,250,2500)),A("bear")-.35,.7)
c(boom(1.1,48),A("who")-.1,.8); c(thud(),W("who",4)-.03,.9); c(crowd(1.5),A("who")+1.,.4)
c(whoosh(.35,400,3600),A("people")-.27,.6)
for q in range(12): c(whoosh(.16,500,4200),A("hands")-.03+q*.033,.4,-.7+q*.12)
c(crowd(1.1),A("hands")-.1,.45); c(whoosh(.2,300,2600),A("guilty")-.2,.9); c(gavel(),A("guilty"),1.5); c(thud(),A("guilty"),1.2); c(gavel(),A("guilty")+.33,.5)
c(paper(),Z("say")+.15,.35,-.2); c(squeak(),Z("say")+.3,.18)
c(whoosh(.35,400,3600),A("candle")-.55,.5); c(hum(CUT-A("candle")+.28),A("candle")-.3,.5); c(squeak(),W("candle",3)-.3,.2,-.3)
# the candle: only the room tone of a stopped world, one soft tick
c(hum(AG-4*F-CUT)*.35,CUT,.5); c(tock(2300),CUT+.5,.22); c(tock(2000),CUT+1.0,.22)
c(boom(1.4,42),AG-4*F,1.); c(crowd(1.1),AG+.1,.4); c(squeak(False),A("right")+.25,.45,.4); c(glitch(),A("right")+.3,.5); c(click(),BR-.42,1.3); c(riser(.5),BR-.5,.5)
c(glint(),BR,.9); c(ding(1174,1.4),BR,.4); [c(step(),BR+.05+q*.3,.5,.3) for q in range(4)]; c(glint(),A("first")+.75,.6)
for i,rd in(("heater2",.75),("table2",.65),("bed2",.55)):
    a=A(i)-3*F; c(whoosh(.3,400,3600),a-.16,.5); c(scrape(rd),a,.6,.2); c(thud(),a+rd,1.1); c(ding({"heater2":880,"table2":988,"bed2":1174}[i],1.),a+rd,.45)
c(glint(),A("fill")-.1,.8); c(whoosh(.7,200,1800),A("fill")-.2,.5)
c(boom(1.1,44),A("where")-.1,.9); c(thud(),W("where",5)-.03,.9); c(crowd(1.3),A("where")+.1,.35)
c(thud(),W("ware",1)-.05,.8); c(boom(.9,50),W("ware",1)-.05,.6); c(paper(),A("mom")-.05,.7)
a=A("monday")-3*F; c(wind(A("tues")-a,480),a,.9); c(creak(),a+.1,.5,.4); c(sob(430,.5),a+.75,.6,-.1); [c(step(),W("monday",4)-.05+q*.33,.6,.4) for q in range(3)]
c(whoosh(.5,200,1600),A("tues")-.25,.5); c(glint(),A("back")+.1,.5); c(pop(900,.1),A("back")+.45,.25)
c(creak(.4),A("did")-.1,.3); c(whoosh(.35,400,3600),A("voted")-.28,.5)
for q in range(6): c(whoosh(.16,500,4200),A("six1")-.05+q*.035,.45,-.6); c(whoosh(.16,500,4200),A("six2")-.05+q*.035,.45,.6)
c(crowd(1.2),A("six1"),.35); c(gavel(),A("home")+.75,.55); c(glint(),A("with")-.15,.7); c(squeak(),W("with",2),.2,-.3); c(squeak(),W("with",5)+.1,.16)
c(wind(D-A("same1"),420),A("same1")-.1,.35); [c(step(),A("same1")+.9+q*.42,.3,.3) for q in range(6)]; c(glint(),END,.5)
sfx=rev(S,.7,.12); music=np.tanh(music/np.percentile(np.abs(music),99.95)*1.3); sfx=np.tanh(sfx*.9)
e=np.ones(N); k=int(.25*SR); e[-k:]=np.linspace(1,0,k)
for n,x in(("music",music*.6),("sfx",sfx*.75)): wavfile.write(f"public/audio/v004/{n}.wav",SR,(np.clip(x*e[:,None],-1,1)*32767).astype(np.int16))
