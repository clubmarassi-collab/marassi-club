# a second listener (Whisper, runs on the test machine, not on the owner's key) writes down what was really said. Made-up amounts only.
import json,glob,sys
from faster_whisper import WhisperModel
m=WhisperModel('large-v3',device='cpu',compute_type='int8',cpu_threads=4)
for f in sorted(glob.glob('snd/*.json')):
    d=json.load(open(f,encoding='utf-8'))
    s,_=m.transcribe(f[:-4]+'wav',language='ar',beam_size=5,condition_on_previous_text=False)
    d['heard']=' '.join(x.text.strip() for x in s); json.dump(d,open(f,'w',encoding='utf-8'),ensure_ascii=False)
    print('AMT',json.dumps(d,ensure_ascii=False),flush=True)
