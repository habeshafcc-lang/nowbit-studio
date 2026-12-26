"""NowBit 003: cut the raw take into a tight narration track.
Reads public/audio/v003/raw/*.mp3 + whisper word json; writes public/audio/v003/voice.wav
and src/v003/timeline.json (word timings, line ids, per-frame mouth openness).
To swap in a new narration: replace raw/n1.mp3, re-run whisper, edit EDL times, re-run."""
import json, subprocess, numpy as np
from scipy.io import wavfile
RAW = "public/audio/v003/raw/"; SR = 48000; FPS = 30
N = 1.25   # tempo
# id, source, start, end (s in raw), tempo, gap after (s), speaker, caption text (None = from whisper)
EDL = [
 ("hook1","n1",0.00,3.40,N,.07,"n","AI companies keep paying MILLIONS to this tiny island."),
 ("hook2","n1",3.79,5.17,N,.02,"n","But it doesn't make AI."),
 ("hook3","n1",5.32,6.36,N,.05,"n","It doesn't make robots."),
 ("what","n1",6.72,8.56,N,.06,"n","So what are they paying for?"),
 ("two","n1",9.12,10.12,1.06,.14,"n","Two letters."),
 ("every","n1",10.52,13.45,N,.06,"n","On the internet, every country gets its own two letters."),
 ("jp","n1",13.70,15.05,N,.07,"n","Japan has JP."),
 ("ang","n1",16.86,19.90,N,.09,"n","And this little island, Anguilla, got AI."),
 ("dot","n1",20.21,24.22,N,.16,"n","So when you buy a name that ends in .ai, the island gets PAID."),
 ("crazy","n1",24.52,25.88,N,.07,"n","But here's the crazy part."),
 ("first","n1",26.16,28.42,N,.05,"n","Those letters first belonged to someone else."),
 ("africa","n1",28.50,29.72,N,.12,"n","A place in Africa."),
 ("free","n1",30.07,34.42,N,.09,"n","In 1977, it became a free country, and took a new name: Djibouti."),
 ("newl","n1",34.77,36.20,N,.12,"n","New name, new letters."),
 ("home","n1",36.50,38.65,N,.10,"n","So AI was left with no home."),
 ("eight","n1",38.98,41.08,N,.10,"n","Eight years later, it was given to Anguilla."),
 ("notice","n1",41.43,44.30,N,.12,"n","And for years, hardly anyone noticed."),
 ("gpt","n1",44.61,46.48,N,.08,"n","Then came ChatGPT."),
 ("m80a","n1",46.77,48.62,N,.03,"n","This year, in just seven months,"),
 ("m80","n1",48.68,51.40,N,.22,"n","those two letters made 80 MILLION dollars."),
 ("per","n1",51.44,54.66,N,.13,"n","That's about $5,000 for every person on the island."),
 ("sept","n1",56.75,58.06,N,.04,"n","Then, in September,"),
 ("pres","n1",58.28,60.63,N,.07,"n","the US president gave AI a new name."),
 ("super","n1",60.91,63.28,N,.10,"n","Super intelligence. SI."),
 ("guess","n1",63.59,65.32,N,.12,"n","And guess who owns SI?"),
 ("slo","n1",65.58,66.50,1.06,.10,"n","SLOVENIA."),
 ("ran","n1",66.69,67.86,N,.05,"n","Everyone ran there."),
 ("jump","n1",67.98,71.56,N,.16,"n","Its names jumped from 200,000 to almost 500,000."),
 ("over","n1",71.84,73.68,N,.14,"n","So is the island finished?"),
 ("no","n1",73.99,74.40,1.04,.12,"n","No."),
 ("crash","n1",74.64,76.46,N,.08,"n","The SI rush already crashed."),
 ("down","n1",76.61,78.27,N,.16,"n","Down 97 PERCENT."),
 ("lost","n1",78.49,80.30,N,.09,"n","One country lost two letters."),
 ("lucky","n1",80.55,82.07,N,.14,"n","One tiny island got LUCKY."),
 ("loop","e2",13.15,17.50,N,.16,"n","And that's why AI companies keep paying MILLIONS to this tiny island."),
 ("end1","e2",17.89,19.24,N,.18,"n","They're not buying ROBOTS."),
 ("end2","e2",19.70,21.44,1.1,.0,"n","They're buying two letters."),
]
def load(p, a, b, tempo):
    af = f"atrim={a}:{b},asetpts=PTS-STARTPTS" + (f",rubberband=tempo={tempo}:pitchq=quality:formant=preserved" if tempo != 1 else "")
    r = subprocess.run(["ffmpeg","-v","error","-i",p,"-af",af,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True)
    if r.returncode: raise SystemExit(r.stderr.decode())
    return np.frombuffer(r.stdout, np.float32).copy()
def voiced_rms(x):
    w = x[:len(x)//480*480].reshape(-1,480); e = np.sqrt((w**2).mean(1)); return np.sqrt((e[e>e.max()*.12]**2).mean())
parts=[]; words=[]; lines=[]; t=0.03; parts.append(np.zeros(int(t*SR),np.float32))
def fix(ws):  # whisper splits '$5 ,000' into two tokens
    o=[]
    for w in ws:
        if o and w['t'][0] in ',.' and len(w['t'])>2 and w['t'][1].isalnum() and w['t']!='.ai,': o[-1]=dict(t=o[-1]['t']+w['t'],s=o[-1]['s'],e=w['e'])
        else: o.append(w)
    return o
raw={k:fix(json.load(open(RAW+k+".json"))) for k in ("n1","e2")}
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
tail=1.5;  # room for the last chord to ring out
y=np.concatenate(parts+[np.zeros(int(tail*SR),np.float32)])
nf=int(np.ceil(len(y)/SR*FPS)); y=np.pad(y,(0,nf*SR//FPS-len(y)))
hop=SR//FPS; e=np.sqrt((y.reshape(nf,hop)**2).mean(1)); e=np.clip(e/.2,0,1)**.7
wavfile.write("public/audio/v003/voice_raw.wav",SR,(np.clip(y,-1,1)*32767).astype(np.int16))
subprocess.run(["ffmpeg","-v","error","-y","-i","public/audio/v003/voice_raw.wav","-af","highpass=f=75,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3800:t=q:w=1.2:g=2,deesser=i=0.25,acompressor=threshold=-20dB:ratio=3:attack=6:release=90:makeup=2","-ar",str(SR),"public/audio/v003/voice.wav"],check=True)
json.dump(dict(fps=FPS,frames=nf,lines=lines,words=words,mouth=[round(float(v),2) for v in e]),open("src/v003/timeline.json","w"))
print("duration",nf/FPS); print("\n".join(f"{l['id']:7}{l['s']:7.2f}{l['e']:7.2f}  f{int(l['s']*30)}" for l in lines))
