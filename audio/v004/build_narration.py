"""NowBit 004 (The Tape): cut raw takes into one dialogue track.
Reads public/audio/v004/raw/*.mp3 + whisper word json; writes voice.wav and src/v004/timeline.json.
Each EDL row is a phrase; edges are found automatically from the energy around the whisper times."""
import json, subprocess, numpy as np
from scipy.io import wavfile
RAW="public/audio/v004/raw/"; SR=48000; FPS=30; N=1.25
# id, source take, first/last whisper word index, tempo, pitch, silence BEFORE (s), speaker, caption
EDL=[
 ("watch1","l1",0,4,1.1,1,.10,"l","Watch what this man does"),
 ("watch2","l1",5,8,1.04,1,.10,"l","to this little girl."),
 ("twelve","n1",0,3,N,1,0.2,"n","Twelve people must decide."),
 ("isthief","n1",4,7,N,1,0.12,"n","Is he a thief?"),
 ("tape","n1",8,10,N,1,0.26,"n","On the tape,"),
 ("bed","n1",11,13,N,1,0.12,"n","the bed goes."),
 ("table","n1",14,16,N,1,0.3,"n","Then the table."),
 ("heater","n1",17,19,N,1,0.32,"n","Then the heater."),
 ("winter","n1",20,24,N,1,0.34,"n","In the middle of winter."),
 ("face","l1",9,12,1.05,1,0.26,"l","Look at her face."),
 ("last","n1",25,28,N,1,0.4,"n","And last of all..."),
 ("bear","n1",29,30,1.1,1,0.24,"n","her bear."),
 ("who","c1",0,4,1.14,1,0.45,"c","Who takes a child's BEAR?!"),
 ("people","n1",31,32,N,1,0.16,"n","Twelve people."),
 ("hands","n1",33,34,N,1,0.16,"n","Twelve hands."),
 ("guilty","n1",35,35,1.05,1,0.2,"n","GUILTY."),
 ("say","j2",0,2,1.08,1,0.5,"j","Anything to say?"),
 ("no","m1",0,2,1.0,1,0.85,"m","No, ma'am."),
 ("candle","g1",0,5,1.08,1.12,0.6,"g","Why is the candle getting TALLER?"),
 ("again","j2",3,5,1.08,1,1.35,"j","Play it again."),
 ("right","j2",6,8,1.08,1,0.14,"j","The RIGHT way."),
 ("first","n1",36,39,N,1,1.0,"n","The bear came FIRST."),
 ("heater2","n1",40,42,N,1,0.5,"n","Then the heater."),
 ("table2","n1",43,44,N,1,0.4,"n","The table."),
 ("bed2","n1",45,46,N,1,0.42,"n","The bed."),
 ("empty","n1",47,51,N,1,0.36,"n","He wasn't emptying the house."),
 ("fill","n1",52,55,1.14,1,0.16,"n","He was FILLING it."),
 ("where","l1",13,20,1.12,1,0.6,"l","Then ask him where he GOT it all!"),
 ("ware","m1",3,5,1.1,1,0.4,"m","From YOUR warehouse."),
 ("mom","m1",6,10,1.16,1,0.24,"m","Her mom missed one payment."),
 ("monday","m1",11,18,1.16,1,0.16,"m","On Monday, you sent me to take everything."),
 ("tues","m1",19,20,1.06,1,0.35,"m","On Tuesday..."),
 ("back","m1",21,24,1.0,1,0.3,"m","I took it back."),
 ("did","j2",9,13,1.14,1,0.5,"j","So you DID steal it."),
 ("yes","m1",25,27,1.0,1,0.34,"m","Yes, ma'am."),
 ("voted","n1",56,58,N,1,0.4,"n","They voted again."),
 ("six1","n1",59,61,N,1,0.16,"n","Six said thief."),
 ("six2","n1",62,64,N,1,0.18,"n","Six said NO."),
 ("home","n1",65,71,N,1,0.26,"n","So the judge let him go home."),
 ("with","g1",6,11,1.06,1.12,0.85,"g","He wants to go with YOU."),
 ("same1","n1",72,73,1.14,1,0.7,"n","Same man."),
 ("same2","n1",74,75,1.14,1,0.2,"n","Same bear."),
 ("way","n1",76,83,1.14,1,0.26,"n","It just depends which way you watch it."),
]
TAIL=1.3
LEVEL={"n":.13,"l":.14,"m":.135,"j":.135,"g":.125,"c":.12}
def dec(p):
    r=subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True); return np.frombuffer(r.stdout,np.float32).copy()
def fx(x,tempo,pitch):
    if tempo==1 and pitch==1: return x
    f="formant=shifted" if pitch!=1 else "formant=preserved"
    r=subprocess.run(["ffmpeg","-v","error","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-af",f"rubberband=tempo={tempo}:pitch={pitch}:pitchq=quality:{f}","-f","f32le","-"],input=x.tobytes(),capture_output=True)
    if r.returncode: raise SystemExit(r.stderr.decode())
    return np.frombuffer(r.stdout,np.float32).copy()
def rms(x):
    w=x[:len(x)//480*480].reshape(-1,480); e=np.sqrt((w**2).mean(1)); return np.sqrt((e[e>e.max()*.12]**2).mean())
A={}; J={}
for s in {r[1] for r in EDL}: A[s]=dec(RAW+s+".mp3"); J[s]=json.load(open(RAW+s+".json"))
def envl(x): h=SR//200; n=len(x)//h; return np.sqrt((x[:n*h].reshape(n,h)**2).mean(1))
def edges(src,i,j):
    """Cut in the quietest point between neighbouring words, then trim to sound."""
    x,w=A[src],J[src]; e=envl(x); q=lambda t:int(t*200)
    def valley(a,b):
        a,b=max(0,q(a)),min(len(e),max(q(a)+2,q(b))); k=np.convolve(e,np.ones(7)/7,"same")[a:b]; return (a+int(k.argmin()))/200
    lo=0 if i==0 else valley((w[i-1]["s"]+w[i-1]["e"])/2,(w[i]["s"]*.4+w[i]["e"]*.6))
    hi=len(x)/SR if j==len(w)-1 else valley((w[j]["s"]*.4+w[j]["e"]*.6),(w[j+1]["s"]*.5+w[j+1]["e"]*.5))
    k=np.where(e[q(lo):q(hi)]>.006)[0]; return max(lo,lo+k[0]/200-.03),min(hi,lo+k[-1]/200+.07)
parts=[]; words=[]; lines=[]; t=0.
for id_,src,i,j,tp,pt,gap,spk,cap in EDL:
    a,b=edges(src,i,j); x=fx(A[src][int(a*SR):int(b*SR)],tp,pt); x=x*LEVEL[spk]/rms(x)
    k=int(.006*SR); x[:k]*=np.linspace(0,1,k); k=int(.02*SR); x[-k:]*=np.linspace(1,0,k)
    parts+=[np.zeros(int(gap*SR),np.float32),x.astype(np.float32)]; t+=int(gap*SR)/SR; d=len(x)/SR
    toks=cap.split(); W=J[src][i:j+1]; 
    # merge whisper splits such as ma + 'am
    M=[]
    for w in W:
        if M and w["t"].startswith("'"): M[-1]["e"]=w["e"]
        else: M.append(dict(w))
    if len(M)==len(toks): tm=[(max(0,(w["s"]-a)/tp),min(d,(w["e"]-a)/tp)) for w in M]
    else: L=np.array([len(z)+1.5 for z in toks]); c=np.concatenate([[0],np.cumsum(L)/L.sum()])*d*.95; tm=list(zip(c[:-1],c[1:])); print("spread",id_,len(M),len(toks))
    lines.append(dict(id=id_,spk=spk,s=round(t,3),e=round(t+d,3)))
    for z,(s,e) in zip(toks,tm): words.append(dict(t=z,s=round(t+s,3),e=round(t+e,3),spk=spk,line=id_))
    print(f"{id_:8}{src} {a:6.2f}-{b:6.2f}  at {t:6.2f}-{t+d:6.2f} f{int(t*30)}"); t+=d
y=np.concatenate(parts+[np.zeros(int(TAIL*SR),np.float32)]); nf=int(np.ceil(len(y)/SR*FPS)); y=np.pad(y,(0,nf*SR//FPS-len(y)))
e=np.clip(np.sqrt((y.reshape(nf,-1)**2).mean(1))/.2,0,1)**.7
wavfile.write("public/audio/v004/voice_raw.wav",SR,(np.clip(y,-1,1)*32767).astype(np.int16))
subprocess.run(["ffmpeg","-v","error","-y","-i","public/audio/v004/voice_raw.wav","-af","highpass=f=70,equalizer=f=220:t=q:w=1:g=-1.2,equalizer=f=3800:t=q:w=1.2:g=1.8,deesser=i=0.25,acompressor=threshold=-20dB:ratio=3:attack=6:release=90:makeup=2","-ar",str(SR),"public/audio/v004/voice.wav"],check=True)
json.dump(dict(fps=FPS,frames=nf,lines=lines,words=words,mouth=[round(float(v),2) for v in e]),open("src/v004/timeline.json","w"))
print("duration",nf/FPS,nf)
