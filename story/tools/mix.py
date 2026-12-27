"""python3 mix.py <project> <voice dir> <out.wav>  Narration + original music and effects made in code (no licence issues)."""
import sys,json,wave,numpy as np
SR=48000;P=json.load(open(sys.argv[1]));D=sys.argv[2];TL=json.load(open(D+'/timeline.json'));N=int(TL['total']*SR);rng=np.random.default_rng(4)
voice=np.zeros(N+SR);fx=np.zeros((N+SR*3,2));mus=np.zeros((N+SR*4,2))
def put(b,x,t,g=1,p=0):
    i=int(t*SR);n=min(len(x),len(b)-i)
    if n<=0:return
    if b.ndim==2:b[i:i+n]+=x[:n,None]*g*np.array([1-max(p,0),1+min(p,0)])
    else:b[i:i+n]+=x[:n]*g
T=lambda d:np.arange(int(d*SR))/SR
def lp(x,f):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/np.sqrt(1+(q/f)**6),len(x))
def tick(h=1):t=T(.09);return (np.sin(6.28*2300*h*t)+.5*np.sin(6.28*4100*h*t)+.4*rng.normal(size=len(t)))*np.exp(-t*85)
def freeze():
    t=T(1.6);f=900*np.exp(-t*2.6)+45;x=np.sin(np.cumsum(f)/SR*6.28)*np.exp(-t*2.4)
    return x+.35*sum(np.sin(6.28*k*t+k)*np.exp(-t*3.5) for k in(1760,2637,3520,4186))/2+.5*lp(rng.normal(size=len(t)),700)*np.exp(-t*6)*3
def whoosh():t=T(.5);return lp(rng.normal(size=len(t)),1800)*np.sin(np.pi*t/.5)**2*2
def horn():t=T(1.2);return np.tanh(sum(np.sin(6.28*f*t)+.4*np.sin(12.56*f*t) for f in(311,370)))*np.minimum(1,t*30)*np.minimum(1,(1.2-t)*8)
def hit():t=T(2.6);return np.sin(np.cumsum(38+70*np.exp(-t*12))/SR*6.28)*np.exp(-t*1.9)+.5*lp(rng.normal(size=len(t)),400)*np.exp(-t*5)*3
def pluck(f,d=1.1):t=T(d);return (np.sin(6.28*f*t)+.35*np.sin(12.57*f*t)*np.exp(-t*4)+.12*np.sin(18.85*f*t)*np.exp(-t*8))*np.exp(-t*3.6)*np.minimum(1,t*400)
def pad(f,d):t=T(d);return lp(sum(np.sin(6.28*f*k*t+k) for k in(1,1.004,2,2.006))/4,1500)*np.minimum(1,t*1.4)*np.minimum(1,(d-t)*1.4)
hz=lambda m:440*2**((m-69)/12)
chords=[(45,57,60,64),(41,53,57,60),(48,55,60,64),(43,55,59,62)];bar=60/92*4;k=0;t=0;froz=[]
for d,s in zip(P['scenes'],TL['scenes']):
    L=s['end']-s['start']
    a=s['start'] if d.get('frozen') else s['start']+d['freezeAt']*L if d.get('freezeAt') is not None else None
    if a is not None:froz.append((a,s['end']))
cold=lambda x:any(a<=x<b for a,b in froz)
while t<TL['total']:
    c=chords[k%4]
    for n in c[1:]:put(mus,pad(hz(n),bar+.6),t,.16)
    put(mus,pad(hz(c[0]-12),bar+.4),t,.3)
    for j in range(8):
        n=c[1+[0,1,2,1,0,2,1,2][j]]+12;tt=t+j*bar/8
        if not cold(tt):put(mus,pluck(hz(n)),tt,.2,.3 if j%2 else -.3)
        elif j%4==0:put(mus,pluck(hz(n+12),2),tt,.1)
    t+=bar;k+=1
for i,(d,s) in enumerate(zip(P['scenes'],TL['scenes'])):
    w=wave.open(f'{D}/{i}.wav');v=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;x=np.interp(np.arange(len(v)*2)/2,np.arange(len(v)),v);put(voice,x,s['voiceAt'])
    L=s['end']-s['start'];fa=d.get('freezeAt')
    if i:put(fx,whoosh(),s['start']-.25,.1)
    if fa is not None:put(fx,freeze(),s['start']+fa*L,.34)
    if 'tick' in d.get('sfx',[]):
        for q in np.arange(0,fa*L,.5):put(fx,tick(1 if int(q*2)%2 else .8),s['start']+q,.22)
    if 'horn' in d.get('sfx',[]):put(fx,horn(),s['start']+L*.58,.09)
    if 'hit' in d.get('sfx',[]):put(fx,hit(),s['start'],.5)
    if d.get('count'):
        for q in np.arange(fa*L+.5,L,.5):put(fx,tick(.7),s['start']+q,.2)
voice=voice[:N];e=np.convolve(np.abs(voice),np.ones(9600)/9600,'same');duck=1-.55*np.clip(e/.05,0,1)
m=voice[:,None]*.9+fx[:N]+mus[:N]*.5*duck[:,None];f=np.ones(N);n=int(.8*SR);f[-n:]=np.linspace(1,0,n);m=np.tanh(m*1.05)*f[:,None];m*=.93/np.abs(m).max()
o=wave.open(sys.argv[3],'wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((m*32767).astype('<i2').tobytes());o.close()
