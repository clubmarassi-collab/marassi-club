# ear: hears the name «جارفيز» inside the device

Used only on the owner's own devices (index.html, JVEAR1). Sound is checked on the device itself; nothing is sent, saved or written down until the name is heard.

- `kw.c` / `kw.wasm`: our own small engine (16 KB). Build: `clang --target=wasm32 -msimd128 -O3 -ffast-math -nostdlib -Wl,--no-entry -Wl,--export-memory -Wl,--initial-memory=16777216 -o kw.wasm kw.c`
- `jarvis.bin`: weights (16-bit). First part: Google's speech_embedding features (Apache License 2.0). Last part: our own small classifier.

The classifier was taught with computer-made voices saying the name, and with public recordings as «not the name»: FLEURS ar_eg, Multilingual Spoken Words Corpus and Speech Commands (all CC BY 4.0), LibriTTS-based Piper voice (CC BY 4.0). No recording of the owner, staff or clients was used.
