"""Musique et sons du film, entierement calcules ici : aucun droit a payer.   python3 musique.py sons.json sortie.wav"""
import json, sys, wave, numpy as np
R=44100; d=json.load(open(sys.argv[1])); D=d["duree"]; N=int(D*R); rng=np.random.default_rng(7)
G=np.zeros(N+R*4); Dr=np.zeros(N+R*4)
f=lambda m:440*2**((m-69)/12)
def mettre(s,t,g=1,pan=0):
    i=int(t*R)
    if i<0 or i>=N: return
    s=s[:len(G)-i]; G[i:i+len(s)]+=s*g*np.cos((pan+1)*np.pi/4)*1.2; Dr[i:i+len(s)]+=s*g*np.sin((pan+1)*np.pi/4)*1.2
def passe_bas(x,fc):
    X=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/R); return np.fft.irfft(X/np.sqrt(1+(q/fc)**6),len(x))
def nappe(notes,L):
    t=np.arange(int((L+1.6)*R))/R; s=np.zeros(len(t))
    for m in notes:
        for de in(-.06,.05): 
            for h in range(1,7): s+=np.sin(2*np.pi*f(m+de)*h*t+rng.random()*6)/h**1.7
    e=np.minimum(1,t/.9)*np.clip((L+1.6-t)/1.6,0,1); return s*e/len(notes)
def corde(m,L=2.2,v=1):
    t=np.arange(int(L*R))/R; return v*np.exp(-t*2.6)*(np.sin(2*np.pi*f(m)*t)+.45*np.sin(4*np.pi*f(m)*t)*np.exp(-t*3)+.16*np.sin(6*np.pi*f(m)*t)*np.exp(-t*6))*np.minimum(1,t/.004)
def basse(m,L):
    t=np.arange(int(L*R))/R; return (np.sin(2*np.pi*f(m)*t)+.3*np.sin(4*np.pi*f(m)*t))*np.minimum(1,t/.02)*np.clip((L-t)/.12,0,1)
T=60/92; M=4*T   # 92 a la noire
ACC=[(50,[62,66,69,74]),(57,[61,64,69,73]),(47,[62,66,71,74]),(55,[62,67,71,74])]   # re, la, si mineur, sol
t=np.arange(int(.35*R))/R; grosse=np.sin(2*np.pi*(48*t+26*(1-np.exp(-t*28))/28*4))*np.exp(-t*11)
b=rng.standard_normal(int(.09*R)); grain=(b-passe_bas(b,6500))*np.exp(-np.arange(len(b))/R*55)
b=rng.standard_normal(int(.22*R)); clap=(passe_bas(b,3800)-passe_bas(b,900))*np.exp(-np.arange(len(b))/R*22)
mes=0
while mes*M<D-3:
    t0=mes*M; r,n=ACC[mes%4]; plein=t0>5 and not 20<t0<29 and t0<D-7.5
    mettre(nappe([r,*n[:3]],M),t0,.075 if plein else .1)
    if t0>2.4: mettre(basse(r-12,M*.96),t0,.17 if plein else .1)
    for k in range(8):
        if t0>1: mettre(corde(n[[0,2,1,3,2,1,3,2][k]]+(12 if k%4==3 else 0),v=1 if k%2==0 else .7),t0+k*T/2,.105,(-.45,.45)[k%2])
    if plein:
        for k in range(4):
            mettre(grosse,t0+k*T,.34 if k%2==0 else .2)
            if k%2: mettre(clap,t0+k*T,.13)
        for k in range(8): mettre(grain,t0+k*T/2+T/4,.05,.3)
    mes+=1
for m,p in((50,0),(57,-.2),(62,.2),(66,-.4),(69,.4),(74,0)): mettre(corde(m,5),D-3.4,.13,p)
G*=.8; Dr*=.8
def souffle():
    L=1.0; n=int(L*R); b=rng.standard_normal(n); t=np.arange(n)/n; return (passe_bas(b,2600)-passe_bas(b,300))*np.sin(np.pi*t)**2*.9
tc=np.arange(int(.05*R))/R; clic=np.sin(2*np.pi*1900*tc)*np.exp(-tc*190)+.6*np.sin(2*np.pi*820*tc)*np.exp(-tc*120); touche=rng.standard_normal(int(.02*R))*np.exp(-np.arange(int(.02*R))/R*330)
for genre,q in d["sons"]: mettre({"clic":clic,"touche":touche,"passage":souffle()}[genre],q-(.1 if genre=="passage" else 0),{"clic":.26,"touche":.1,"passage":.1}[genre])
x=np.stack([G[:N],Dr[:N]],1); q=np.arange(N)/R; x*=(np.minimum(1,q/.4)*np.clip((D-q)/1.4,0,1))[:,None]
x=np.tanh(x/np.max(np.abs(x))*1.25)*.86
with wave.open(sys.argv[2],"wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((x*32767).astype("<i2").tobytes())
