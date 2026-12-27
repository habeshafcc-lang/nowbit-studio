"""NowBit 002: cut raw takes into a tight dialogue track.
Reads public/audio/v002/raw/*.mp3 + whisper word json; writes public/audio/v002/voice.wav
and src/v002/timeline.json (word timings, line ids, per-frame mouth openness).
To swap in a new narration: replace raw/n1.mp3, re-run whisper, edit EDL times, re-run."""
import json, subprocess, numpy as np
from scipy.io import wavfile
RAW = "public/audio/v002/raw/"; SR = 48000; FPS = 30
N, F = 1.15, 1.06   # tempo: narrator, characters
# id, source, start, end (s in raw), tempo, gap after (s), speaker, caption text (None = from whisper)
EDL = [
 ("hook1","n1",0.00,2.52,N,.06,"n","Costco's founder once told an executive,"),
 ("hook2","f1",2.52,3.90,F,.10,"f","\"I will KILL you.\""),
 ("hook3","n1",4.36,5.73,N,.20,"n","Over a hot dog."),
 ("combo1","n1",6.16,7.00,N,.03,"n","One hot dog,"),
 ("combo2","n1",7.05,7.80,N,.05,"n","one soda,"),
 ("combo3","n1",7.86,8.78,N,.12,"n","a dollar fifty."),
 ("since","n1",9.11,11.23,N,.14,"n","The same price since the 1980s."),
 ("infl1","n1",11.69,13.10,N,.06,"n","If it had followed other prices,"),
 ("infl2","n1",13.14,15.40,N,.20,"n","it would cost more than $4.50 today."),
 ("exec1","exec1",0.00,2.30,1.10,.06,"e","\"We can't sell this hot dog for a buck fifty!"),
 ("exec2","exec1",2.50,4.40,1.10,.26,"e","We are losing our REAR ENDS!\""),
 ("found1","f2",0.00,2.22,F,.20,"f","\"If you raise the effing hot dog,"),
 ("found2","f2",2.62,3.98,F,.24,"f","I will KILL you."),
 ("found3","f2",4.36,5.30,F,.24,"f","Figure it out.\""),
 ("chg1","n1",18.58,20.37,N,.08,"n","So Costco changed everything"),
 ("chg2","n1",20.67,21.53,N,.16,"n","except the price."),
 ("supp","n1",21.83,22.98,N,.02,"n","It dropped its supplier"),
 ("fact1","n1",22.98,25.03,N,.10,"n","and built its own hot dog factory."),
 ("fact2","n1",25.33,26.37,N,.10,"n","Then a second one."),
 ("cola","n1",26.67,28.71,N,.16,"n","It even swapped Coke for Pepsi."),
 ("vol1","n1",28.99,29.80,N,.03,"n","In one year,"),
 ("vol2","n1",29.98,32.75,N,.12,"n","it sold 245 MILLION of them."),
 ("vol3","n1",33.04,35.18,N,.24,"n","That's more than 7 every second."),
 ("why","n1",35.61,38.32,N,.20,"n","But why fight this hard for a cheap hot dog?"),
 ("not","n1",38.76,41.18,N,.18,"n","Because the hot dog isn't the real product."),
 ("this","n1",41.59,42.41,N,.24,"n","THIS is."),
 ("mem1","n1",42.77,43.72,N,.03,"n","To shop at Costco,"),
 ("mem2","n1",43.80,45.05,N,.10,"n","you pay for a membership."),
 ("mem3","n1",45.25,46.71,N,.14,"n","$65 a year."),
 ("fees","n1",47.13,50.47,N,.12,"n","All those fees add up to almost $6 BILLION a year."),
 ("half","n1",50.80,53.41,N,.18,"n","That's equal to HALF of Costco's operating profit."),
 ("trust","n1",53.81,56.17,N,.14,"n","But people only pay again if they trust you."),
 ("job","n1",56.55,58.67,N,.14,"n","And that is the hot dog's real job."),
 ("see","n1",59.03,60.33,N,.05,"n","Every time you see that price,"),
 ("side","n1",60.42,62.36,N,.14,"n","you think: this store is on my side."),
 ("ren1","n1",62.67,63.95,N,.06,"n","And in the US and Canada,"),
 ("ren2","n1",64.10,66.25,N,.20,"n","more than 9 in 10 members renew."),
 ("prot","n1",66.58,70.12,N,.16,"n","So the cheapest thing in the store protects the most valuable one."),
 ("never","n1",70.54,71.95,N,.08,"n","Which is why you never,"),
 ("ever","n1",72.26,72.76,N,.16,"n","EVER"),
 ("touch","n1",72.99,74.16,N,.35,"n","touch the hot dog."),
]
def load(p, a, b, tempo):
    af = f"atrim={a}:{b},asetpts=PTS-STARTPTS" + (f",rubberband=tempo={tempo}:pitchq=quality:formant=preserved" if tempo != 1 else "")
    r = subprocess.run(["ffmpeg","-v","error","-i",p,"-af",af,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True)
    if r.returncode: raise SystemExit(r.stderr.decode())
    return np.frombuffer(r.stdout, np.float32).copy()
def voiced_rms(x):
    w = x[:len(x)//480*480].reshape(-1,480); e = np.sqrt((w**2).mean(1)); return np.sqrt((e[e>e.max()*.12]**2).mean())
parts=[]; words=[]; lines=[]; t=0.10; parts.append(np.zeros(int(t*SR),np.float32))
raw={k:json.load(open(RAW+k+".json")) for k in ("n1","exec1","f1","f2")}
for id_,src,a,b,tp,gap,spk,cap in EDL:
    x=load(RAW+src+".mp3",a,b,tp)
    x*= {"n":.13,"f":.155,"e":.12}[spk]/voiced_rms(x)
    k=int(.008*SR); x[:k]*=np.linspace(0,1,k); k=int(.02*SR); x[-k:]*=np.linspace(1,0,k)
    toks=cap.split(); W=[w for w in raw[src] if w["s"]>=a-.25 and w["e"]<=b+.35 and (w["s"]+w["e"])/2>a and (w["s"]+w["e"])/2<b]
    d=len(x)/SR
    if len(W)==len(toks): tm=[(max(0,(w["s"]-a)/tp),min(d,(w["e"]-a)/tp)) for w in W]
    else: # spread by length
        L=np.array([len(q)+1.5 for q in toks]); c=np.concatenate([[0],np.cumsum(L)/L.sum()])*d*.96; tm=list(zip(c[:-1],c[1:])); print("spread",id_,len(W),len(toks))
    lines.append(dict(id=id_,spk=spk,s=round(t,3),e=round(t+d,3)))
    for q,(s,e) in zip(toks,tm): words.append(dict(t=q,s=round(t+s,3),e=round(t+e,3),spk=spk,line=id_))
    g=np.zeros(int(gap*SR),np.float32); parts+=[x,g]; t+=d+len(g)/SR
tail=.0; y=np.concatenate(parts+[np.zeros(int(tail*SR),np.float32)])
nf=int(np.ceil(len(y)/SR*FPS)); y=np.pad(y,(0,nf*SR//FPS-len(y)))
hop=SR//FPS; e=np.sqrt((y.reshape(nf,hop)**2).mean(1)); e=np.clip(e/.2,0,1)**.7
wavfile.write("public/audio/v002/voice_raw.wav",SR,(np.clip(y,-1,1)*32767).astype(np.int16))
subprocess.run(["ffmpeg","-v","error","-y","-i","public/audio/v002/voice_raw.wav","-af","highpass=f=75,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3800:t=q:w=1.2:g=2,deesser=i=0.25,acompressor=threshold=-20dB:ratio=3:attack=6:release=90:makeup=2","-ar",str(SR),"public/audio/v002/voice.wav"],check=True)
json.dump(dict(fps=FPS,frames=nf,lines=lines,words=words,mouth=[round(float(v),2) for v in e]),open("src/v002/timeline.json","w"))
print("duration",nf/FPS); print("\n".join(f"{l['id']:7}{l['s']:7.2f}{l['e']:7.2f}  f{int(l['s']*30)}" for l in lines))
