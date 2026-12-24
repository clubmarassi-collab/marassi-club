import { key } from './key.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const K = await key(); mkdirSync('out', { recursive: true });
const clean = s => String(s || '').split(K).join('[key]').slice(0, 300);
const H = 'https://generativelanguage.googleapis.com/v1beta/';
const r = await fetch(H + 'models?pageSize=400', { headers: { 'x-goog-api-key': K } }); const L = ((await r.json()).models || []).filter(m => (m.supportedGenerationMethods || []).includes('bidiGenerateContent')).map(m => m.name);
console.log('LIVE MODELS', L.join(' '));
function wav(pcm, rate) { const b = Buffer.alloc(44); b.write('RIFF', 0); b.writeUInt32LE(36 + pcm.length, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(pcm.length, 40); return Buffer.concat([b, pcm]) }
async function session(name, setup, turns, onTool) {
  const ws = new WebSocket('wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=' + encodeURIComponent(K)); ws.binaryType = 'arraybuffer';
  let wake = () => {}, closed = null; const Q = []; const t0 = Date.now();
  ws.onmessage = e => { const s = typeof e.data == 'string' ? e.data : Buffer.from(e.data).toString(); Q.push(JSON.parse(s)); wake() }; ws.onclose = e => { closed = { c: e.code, r: clean(e.reason) }; wake() }; ws.onerror = () => {};
  const next = async ms => { const end = Date.now() + ms; while (!Q.length && !closed && Date.now() < end) await new Promise(r => { wake = r; setTimeout(r, Math.min(200, ms)) }); return Q.shift() };
  await new Promise(r => { ws.onopen = r; setTimeout(r, 10000) }); if (ws.readyState != 1) { console.log(name, 'NOT OPEN', closed); return }
  ws.send(JSON.stringify({ setup })); const m0 = await next(15000); console.log(name, 'setup', Date.now() - t0, 'ms', m0 ? Object.keys(m0).join() : 'none', closed || ''); if (!m0 || closed) return;
  let i = 0; for (const [tag, text] of turns) { const t = Date.now(); let first = 0, out = '', bytes = [], tools = [], usage = null, extra = new Set(); ws.send(JSON.stringify({ clientContent: { turns: [{ role: 'user', parts: [{ text }] }], turnComplete: true } }));
    for (;;) { const m = await next(30000); if (!m) break; const c = m.serverContent; if (m.usageMetadata) usage = m.usageMetadata; for (const k of Object.keys(m)) if (!['serverContent', 'usageMetadata', 'toolCall'].includes(k)) extra.add(k);
      if (m.toolCall) { for (const f of m.toolCall.functionCalls) { tools.push(f.name + ' ' + JSON.stringify(f.args) + ' @' + (Date.now() - t)); ws.send(JSON.stringify({ toolResponse: { functionResponses: [{ id: f.id, name: f.name, response: { result: onTool ? onTool(f) : 'ok' } }] } })) } }
      if (c) { for (const k of Object.keys(c)) extra.add('c.' + k); for (const p of (c.modelTurn || {}).parts || []) if (p.inlineData) { if (!first) first = Date.now() - t; bytes.push(Buffer.from(p.inlineData.data, 'base64')) } if (c.outputTranscription) out += c.outputTranscription.text || ''; if (c.turnComplete && (first || !tools.length)) break; } }
    const pcm = Buffer.concat(bytes); if (pcm.length) writeFileSync('out/' + name + '-' + tag + '.wav', wav(pcm, 24000));
    console.log(name, tag, 'first', first, 'ms total', Date.now() - t, 'audio', (pcm.length / 48000).toFixed(1), 's tools', tools.join(' ; '), '| said:', out, '| usage', usage && JSON.stringify({ p: usage.promptTokenCount, r: usage.responseTokenCount, t: usage.totalTokenCount }), [...extra].join(','), closed || ''); if (closed) break }
  ws.close() }
const S = (voice, sys, tools) => ({ model: 'models/gemini-3.8-live', generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } }, systemInstruction: { parts: [{ text: sys }] }, inputAudioTranscription: {}, outputAudioTranscription: {}, contextWindowCompression: { slidingWindow: {} }, sessionResumption: {}, ...(tools ? { tools } : {}) });
const JV = 'اسمك جارفيز، مساعد شخصي لصاحب قاعة أفراح في مصر. صوتك هادي وواثق ومهذب وفيه خفة دم بسيطة. اتكلم مصري عامي طبيعي زي ابن القاهرة، وقول «يا فندم». لو كلمك بالإنجليزي رد بإنجليزي بريطاني راقي وقول sir. ردود قصيرة.';

const FD = { functionDeclarations: [{ name: 'hall_numbers', description: 'أرقام القاعة الحقيقية: أفراح، فلوس، متأخرات', parameters: { type: 'OBJECT', properties: { about: { type: 'STRING' } } } }] };

const line = 'مساء الخير يا فندم. كل الأنظمة شغالة، وأنا جاهز لأي سؤال. Good evening, sir. All systems are online. How may I help?';
for (const v of ['Charon', 'Algieba', 'Orus', 'Algenib', 'Sadaltager', 'Iapetus', 'Rasalgethi', 'Alnilam']) await session('v-' + v, S(v, JV + ' اقرا الجملة اللي هتتبعتلك بالحرف.'), [['line', 'اقرا بالحرف: ' + line]]);
await session('own', S('Puck', 'You are a voice actor. Read exactly the sentence you are given, naturally, nothing else. Arabic sentences in Egyptian Cairo dialect.'), [['q1', 'Read: يا جارفيز، مين أكتر واحد عليه فلوس ليا؟'], ['q2', 'Read: Jarvis, how many weddings do I have this week?'], ['q3', 'Read: استنى استنى، قولي الأول في الخزنة كام؟'], ['q4', 'Read: احكيلي بالتفصيل عن تاريخ مدينة القاهرة'], ['q5', 'Read: خلاص شكرا يا جارفيز، اقفل المكالمة'], ['q6', 'Read: من فضلك كلمني إنجليزي من دلوقتي']]);
// synthetic clips only (made-up lines, stock voices): printed for pick-up
const fs = await import('node:fs'), zl = await import('node:zlib');
for (const f of fs.readdirSync('out')) { if (!/^(v-|own-)/.test(f)) continue; const z = zl.gzipSync(fs.readFileSync('out/' + f)).toString('base64'); for (let i = 0, n = 0; i < z.length; i += 60000, n++) { let b = Buffer.from('CLIP ' + f + ' ' + n + ' ' + z.slice(i, i + 60000) + '\n'); while (b.length) { try { b = b.subarray(fs.writeSync(1, b)) } catch (e) { if (e.code != 'EAGAIN') throw e } } } }
process.exit(0);
