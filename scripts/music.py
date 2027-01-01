# 배경 음악과 환승 신호음을 만든다. python3 scripts/music.py (numpy, scipy, soundfile) 뒤에 ffmpeg -ac 1 -b:a 64k로 public/sound에 넣는다
# 이 게임을 위해 새로 지은 곡. 국악 5음음계(솔라도레미)와 굿거리장단에 로파이 비트를 얹는다. 기존 곡의 음원과 선율은 쓰지 않는다
import numpy as np, soundfile as sf
from scipy.signal import butter,lfilter,fftconvolve
SR=44100; rng=np.random.default_rng(7); T=60/96/3  # 한 박을 셋으로 나눈 길이
hz=lambda m:440*2**((m-69)/12)
def lp(x,f): b,a=butter(2,f/(SR/2)); return lfilter(b,a,x)
def hp(x,f): b,a=butter(2,f/(SR/2),'high'); return lfilter(b,a,x)
def pluck(m,d,v=1,bend=0):
    # 가야금: 줄을 뜯는 소리(카플러스-스트롱). bend: 음을 밀어 올렸다 제자리로(반음)
    n=int(SR*max(d,1.1)); f=hz(m); p=SR/f-.42; N=int(p-.3); e=rng.uniform(-1,1,N); e=lp(np.tile(e,3),4200)[N:2*N]; k=int(N*.18); e=e-np.roll(e,k)
    fr=p-N; C=(1-fr)/(1+fr); y=np.zeros(n); buf=e.copy(); i=0; last=0; x1=y1=0; g=.9968 if m>70 else .9978
    for t in range(n):
        o=buf[i]; a=g*(.58*o+.42*last); last=o; ap=C*a+x1-C*y1; x1=a; y1=ap; buf[i]=ap; y[t]=o; i=(i+1)%N
    if bend:
        t=np.arange(n)/SR; c=2**(bend*np.clip((t-.12)/.1,0,1)*np.exp(-np.clip(t-.3,0,9)*5)*(1+.25*np.sin(2*np.pi*5.5*t))/12); y=np.interp(np.minimum(np.cumsum(c)-1,n-1),np.arange(n),y)
    y*=np.exp(-np.arange(n)/SR*1.5); y[-400:]*=np.linspace(1,0,400); return y/np.abs(y).max()*v
def flute(m,d,v=1):
    n=int(SR*d); t=np.arange(n)/SR; vib=.18*np.clip((t-.25)*3,0,1)*np.sin(2*np.pi*5.2*t); gl=-.6*np.exp(-t*22); ph=2*np.pi*np.cumsum(hz(m)*2**((vib+gl)/12))/SR
    y=np.sin(ph)+.28*np.sin(2*ph)+.14*np.sin(3*ph); nz=hp(lp(rng.normal(0,1,n),5200),1500)*.11; env=np.minimum(1,t/.06)*np.minimum(1,(d-t)/.1).clip(0); return (y*.6+nz)*env*v
def drum(kind):
    t=np.arange(int(SR*.5))/SR; nz=rng.normal(0,1,len(t))
    if kind=='kung': return np.sin(2*np.pi*(82*t+34*(1-np.exp(-t*28))/28))*np.exp(-t*9)*.9+lp(nz,500)*np.exp(-t*60)*.3
    if kind=='duk': return (np.sin(2*np.pi*410*t)*np.exp(-t*55)*.5+hp(nz,1800)*np.exp(-t*75)*.4)
    if kind=='kick': return np.sin(2*np.pi*(48*t+90*(1-np.exp(-t*40))/40))*np.exp(-t*11)
    if kind=='snare': return hp(lp(nz,6000),700)*np.exp(-t*24)*.5+np.sin(2*np.pi*190*t)*np.exp(-t*30)*.4
    if kind=='hat': return hp(nz,7000)*np.exp(-t*70)*.3
def pad(ms,d):
    n=int(SR*(d+.3)); t=np.arange(n)/SR; y=sum(np.sin(2*np.pi*hz(m)*t+.4*np.sin(2*np.pi*hz(m)*2*t)*np.exp(-t*2)) for m in ms); return lp(y,1400)*np.minimum(1,t/.03)*np.exp(-t*.9)*np.minimum(1,(d+.3-t)/.3)/len(ms)
K={k:drum(k) for k in ['kung','duk','kick','snare','hat']}
A=[(72,4),(74,2),(76,3),(74,3),(72,2),(69,1),(67,6),(0,3),(69,3),(72,2),(74,1),(76,3),(79,3),(74,9),(0,3),(76,4),(79,2),(76,3),(74,3),(72,2),(74,1),(69,6),(0,3),(67,3),(69,2),(72,1),(74,2),(76,1),(74,3),(72,9),(0,3)]
B=[(79,9),(76,3),(74,3),(76,3),(72,6),(69,3),(72,3),(74,6),(76,12),(79,6),(81,3),(79,3),(76,3),(74,3),(72,6),(74,3),(76,2),(74,1),(72,3),(69,3),(72,12)]
CH={'C':(48,[60,64,67,74]),'Am':(45,[57,60,64,67]),'F':(41,[57,60,65,67]),'G':(43,[59,62,67,69]),'Dm':(50,[57,60,62,65])}
PA=['C','Am','F','G','C','Am','F','C']; PB=['Am','F','Dm','G','F','C','G','C']
def song(parts):
    bars=sum(len(c) for _,c in parts); L=np.zeros(int(SR*(bars*12*T+3))); R=L.copy(); W=L.copy()
    def put(y,at,g=1,pan=0,wet=.2):
        i=int(SR*at); y=y[:len(L)-i]; L[i:i+len(y)]+=y*g*(1-pan*.5); R[i:i+len(y)]+=y*g*(1+pan*.5); W[i:i+len(y)]+=y*g*wet
    def mel(notes,at,fn,g,pan,wet):
        for m,n in notes:
            if m: put(fn(m,n*T),at,g,pan,wet)
            at+=n*T
    b=0
    for kind,ch in parts:
        t0=b*12*T
        if 'a' in kind: mel(A,t0,lambda m,d:pluck(m,d,1,.9 if d>5*T else .25 if d>=3*T else 0),.6,-.15,.35)
        if 'j' in kind: mel(A[:8],t0,lambda m,d:pluck(m,d,1,.9 if d>5*T else .2),.5,0,.4)
        if 'f' in kind: mel(B,t0,flute,.26,.15,.5)
        if 'h' in kind: mel([(m+12 if m else 0,n) for m,n in A],t0,flute,.05,.3,.6)
        for k,c in enumerate(ch):
            t=t0+k*12*T; r,ms=CH[c]
            if 'p' in kind: put(pad(ms,12*T),t,.16,0,.25); put(lp(np.sin(2*np.pi*hz(r)*np.arange(int(SR*5*T))/SR),300)*np.linspace(1,0,int(SR*5*T)),t,.2); put(lp(np.sin(2*np.pi*hz(r)*np.arange(int(SR*3*T))/SR),300)*np.linspace(1,0,int(SR*3*T)),t+6*T,.15)
            if 'f' in kind:
                for q,m in enumerate([ms[0],ms[1],ms[2],ms[3],ms[2],ms[1]]): put(pluck(m,2*T),t+q*2*T,.13,-.35,.3)
            if 'd' in kind:
                # 굿거리: 덩 기덕 쿵 더러러
                for s,x,g in [(0,'kung',.4),(0,'duk',.3),(2.6,'duk',.12),(3,'duk',.3),(6,'kung',.38),(9,'duk',.24),(10,'duk',.15),(11,'duk',.2)]: put(K[x],t+s*T,g,.25 if x=='duk' else -.1,.15)
            if 'b' in kind:
                for s,x,g in [(0,'kick',.38),(5,'kick',.2),(6,'kick',.34),(3,'snare',.24),(9,'snare',.26)]+[(s,'hat',.32 if s%3==0 else .18) for s in (0,2,3,5,6,8,9,11)]: put(K[x],t+s*T,g,0 if x!='hat' else .2,.06)
        b+=len(ch)
    n=int(SR*1.3); ir=rng.normal(0,1,n)*np.exp(-np.arange(n)/SR*4.5); ir=lp(ir,4500); ir/=np.sqrt((ir**2).sum())
    w=fftconvolve(W,ir)[:len(L)]; w2=np.roll(w,380)
    x=np.stack([L+w*.5,R+w2*.5],1); x=np.tanh(x*1.3); return x/np.abs(x).max()*.89,bars*12*T
if __name__=='__main__':
    # 배경 음악: 꼬리의 울림을 앞머리에 겹치고, 앞 0.6초를 끝에 한 번 더 붙여 이음매 없이 되풀이한다
    s,d=song([('pd',['C','G']),('apdb',PA),('fpb',PB),('ahpdb',PA)]); n=int(round(d*SR)); x=s[:n].copy(); t=s[n:]; x[:len(t)]+=t
    x=np.concatenate([x,x[:int(.6*SR)]]).mean(1); sf.write('song.wav',x/np.abs(x).max()*.8,SR)
    s,d=song([('jd',['C','Am'])]); x=s[:int(SR*6.2)].mean(1); x[-SR//2:]*=np.linspace(1,0,SR//2); sf.write('swap.wav',x/np.abs(x).max()*.8,SR)
