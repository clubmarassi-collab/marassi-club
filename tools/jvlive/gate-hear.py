# which free models can turn his words into text ON the device: right words, and how long on a slow processor. Made-up lines only.
import sys, os, json, time, subprocess, urllib.request, tarfile, glob, numpy as np
import sherpa_onnx as so
def assets():
    out = []
    for pg in range(1, 12):
        r = urllib.request.Request('https://api.github.com/repos/k2-fsa/sherpa-onnx/releases/tags/asr-models', headers={'Authorization': 'Bearer ' + os.environ['GH']}); break
    d = json.load(urllib.request.urlopen(r)); u = d['assets_url']
    for pg in range(1, 12):
        q = urllib.request.Request(u + f'?per_page=100&page={pg}', headers={'Authorization': 'Bearer ' + os.environ['GH']}); L = json.load(urllib.request.urlopen(q)); out += [(a['name'], a['size'], a['browser_download_url']) for a in L]
        if len(L) < 100: break
    return out
A = assets(); print('ASSETS', len(A)); [print('ASSET', n, round(s / 1e6)) for n, s, _ in A if any(k in n.lower() for k in ('-ar', 'arab', 'whisper-tiny', 'whisper-base', 'whisper-small', 'whisper-turbo', 'moonshine', 'omni', 'cohere', 'multi', 'canary', 'nemo-streaming'))]
idx = json.load(open('gate/index.json'))
def load(i):
    a = np.fromfile(f'gate/{i}.raw', np.int16).astype(np.float32) / 32768; a = a / max(.05, abs(a).max()) * .5; k = np.where(abs(a) > .02)[0]; a = a[max(0, k[0] - 2400):k[-1] + 4800]; return np.interp(np.arange(0, len(a), 1.5), np.arange(len(a)), a).astype(np.float32)
idx = [x for x in idx if os.path.getsize('gate/' + x['id'] + '.raw') > 9000]; print('CLIPS', len(idx)); W = {x['id']: load(x['id']) for x in idx}
def get(name):
    u = [x for x in A if x[0] == name + '.tar.bz2']
    if not u: print('NOFILE', name); return None
    urllib.request.urlretrieve(u[0][2], 'm.tar.bz2'); tarfile.open('m.tar.bz2').extractall('.', filter='data'); os.remove('m.tar.bz2'); return name
def find(d, *k):
    L = [f for f in glob.glob(d + '/*') if all(x in os.path.basename(f) for x in k)]; return sorted(L, key=len)[0] if L else ''
def build(name, th):
    d = name
    if 'whisper' in name: return so.OfflineRecognizer.from_whisper(encoder=find(d, 'encoder', 'int8'), decoder=find(d, 'decoder', 'int8'), tokens=find(d, 'tokens'), language='ar', task='transcribe', num_threads=th)
    if 'moonshine' in name:
        try: return so.OfflineRecognizer.from_moonshine_v2(encoder=find(d, 'encoder'), decoder=find(d, 'decoder'), tokens=find(d, 'tokens'), num_threads=th)
        except AttributeError: return so.OfflineRecognizer.from_moonshine(preprocessor=find(d, 'preprocess'), encoder=find(d, 'encode'), uncached_decoder=find(d, 'uncached'), cached_decoder=find(d, 'cached_decode'), tokens=find(d, 'tokens'), num_threads=th)
    if 'omnilingual' in name: return so.OfflineRecognizer.from_omnilingual_asr_ctc(model=find(d, 'model'), tokens=find(d, 'tokens'), num_threads=th)
    if 'cohere' in name: return so.OfflineRecognizer.from_cohere_transcribe(encoder=find(d, 'encoder', 'int8'), decoder=find(d, 'decoder', 'int8'), tokens=find(d, 'tokens'), language='ar', num_threads=th)
    if 'streaming' in name: return 'S', so.OnlineRecognizer.from_transducer(tokens=find(d, 'tokens'), encoder=find(d, 'encoder', 'int8'), decoder=find(d, 'decoder'), joiner=find(d, 'joiner', 'int8'), num_threads=th)
    if 'crctc' in name: return so.OfflineRecognizer.from_zipformer_ctc(model=find(d, 'model'), tokens=find(d, 'tokens'), num_threads=th)
    raise ValueError('type')
names = sys.argv[1].split(',')
if names == ['auto']: names = sorted({x[0][:-8] for x in A if 'moonshine' in x[0] and '-ar' in x[0]}) + ['sherpa-onnx-whisper-base', 'sherpa-onnx-whisper-small', 'sherpa-onnx-streaming-zipformer-ar_en_id_ja_ru_th_vi_zh-2025-02-10', 'sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-v2-int8-2026-02-05', 'sherpa-onnx-zipa-small-crctc-multi-lang-int8-2026-02-12', 'sherpa-onnx-cohere-transcribe-2.0-nano-int8']
print('CPU', subprocess.getoutput("lscpu | grep 'Model name'"))
for n in names:
    if not get(n): continue
    try:
        r = build(n, 2); mb = sum(os.path.getsize(f) for f in glob.glob(n + '/*') if ('int8' in f or 'moonshine' in n) and f.endswith(('.onnx', '.ort'))) / 1e6; T = []
        for x in idx:
            if isinstance(r, tuple):
                q = r[1]; s = q.create_stream(); t = time.time(); s.accept_waveform(16000, W[x['id']]); s.accept_waveform(16000, np.zeros(10000, np.float32)); s.input_finished()
                while q.is_ready(s): q.decode_stream(s)
                dt = time.time() - t; tx = q.get_result(s); tx = tx if isinstance(tx, str) else tx.text
            else: s = r.create_stream(); s.accept_waveform(16000, W[x['id']]); t = time.time(); r.decode_stream(s); dt = time.time() - t; tx = s.result.text

            T.append((dt, len(W[x['id']]) / 16000)); print('HEAR', json.dumps(dict(m=n, id=x['id'], k=x['k'], t=x['t'], h=tx, ms=round(dt * 1000)), ensure_ascii=False).replace('{', '(').replace('}', ')'))
        print('MODEL', n, 'MB', round(mb), 'median ms', round(np.median([a for a, _ in T]) * 1000), 'worst', round(max(a for a, _ in T) * 1000), 'speech s', round(np.median([b for _, b in T]), 1))
    except Exception as e: print('FAIL', n, type(e).__name__, str(e)[:300], os.listdir(n)[:20])
