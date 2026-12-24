// the owner's own free Gemini key: read once, masked in the log, never printed or saved
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
export async function key() { initializeApp({ credential: applicationDefault() }); const d = await getFirestore().doc('costs/brk').get(); const j = JSON.parse((d.data() || {}).j || '{}'); if (!j.k) throw new Error('no key saved'); console.log('::add-mask::' + j.k); return j.k }
