# Lebart-style late-reverb spectral suppression + smoothing. usage: in.wav out.wav T60 gmin
import sys, numpy as np, soundfile as sf, librosa
x, sr = sf.read(sys.argv[1]); T60=float(sys.argv[3]); gmin=float(sys.argv[4])
n_fft=1024; hop=256
X=librosa.stft(x,n_fft=n_fft,hop_length=hop); P=np.abs(X)**2
# smooth PSD over time
a=0.6; Ps=np.copy(P)
for t in range(1,P.shape[1]): Ps[:,t]=a*Ps[:,t-1]+(1-a)*P[:,t]
delta=3*np.log(10)/T60; Td=0.06; D=max(1,int(round(Td*sr/hop)))
R=np.zeros_like(Ps); R[:,D:]=np.exp(-2*delta*Td)*Ps[:,:-D]
G=np.maximum(1-R/(Ps+1e-12),gmin)
# smooth gain over time to avoid musical noise
b=0.5
for t in range(1,G.shape[1]): G[:,t]=np.maximum(G[:,t], b*G[:,t-1]+(1-b)*G[:,t]) if False else b*G[:,t-1]+(1-b)*G[:,t]
y=librosa.istft(X*G,hop_length=hop,length=len(x))
sf.write(sys.argv[2],y,sr)
