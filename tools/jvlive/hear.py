# a second listener (Whisper, runs on the test machine, not on the owner's key) writes down what was really said. Made-up amounts only.
import json,glob,sys,wave
import numpy as np
from faster_whisper import WhisperModel
K=int(sys.argv[1]);F=sorted(glob.glob('snd/*.json'))[K::3]
for f in F: print('TXT',json.dumps(json.load(open(f,encoding='utf-8')),ensure_ascii=False),flush=True)
def load(f):
    w=wave.open(f);x=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(np.float32)/32768
    u=np.zeros(len(x)*2,np.float32);u[::2]=x;n=np.arange(-48,49);h=np.sinc(n/3)*np.hamming(97);h=h/h.sum()*2
    return np.convolve(u,h,'same')[::3].astype(np.float32)
m=WhisperModel('large-v3',device='cpu',compute_type='int8',cpu_threads=4)
for f in F:
    d=json.load(open(f,encoding='utf-8'));a=load(f[:-4]+'wav')
    s,_=m.transcribe(a,language='ar',beam_size=5,condition_on_previous_text=False)
    print('AMT',json.dumps({'id':d['id'],'sec':round(len(a)/16000,1),'heard':' '.join(x.text.strip() for x in s)},ensure_ascii=False),flush=True)
