// One-time (owner 22/12 «غير اسم العريس لاسمه الي في البطاقه»): set MC-0056's groom name (gn) to the name on the card photo.
// Public repo → the name is never in the repo in clear text: run 1 makes a one-time key pair (private half kept in Firestore diag/nmkey22, public half printed);
// the name is then committed as enc.txt encrypted to that public key; run 2 decrypts it, backs up the booking (diag/bk_nm22), changes gn only, deletes the key.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { existsSync, readFileSync } from 'node:fs';
import crypto from 'node:crypto';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const kref = db.doc('diag/nmkey22');
if (!existsSync('enc.txt')) {
  const k = await kref.get();
  if (k.exists) { console.log('PUB ' + Buffer.from(k.data().pub).toString('base64')); process.exit(0); }
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048, publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' } });
  await kref.set({ pub: publicKey, priv: privateKey, at: new Date().toISOString() });
  console.log('PUB ' + Buffer.from(publicKey).toString('base64'));
} else {
  const k = await kref.get(); if (!k.exists) { console.log('no key — nothing done'); process.exit(0); }
  const name = crypto.privateDecrypt({ key: k.data().priv, oaepHash: 'sha256' }, Buffer.from(readFileSync('enc.txt', 'utf8').trim(), 'base64')).toString('utf8').trim();
  if (!name || name.length < 6 || /\d/.test(name)) { console.log('bad name — nothing done'); process.exit(0); }
  const q = await db.collection('bookings').where('no', '==', 'MC-0056').get();
  if (q.size != 1) { console.log('booking count', q.size, '— nothing done'); process.exit(0); }
  const d = q.docs[0], b = d.data();
  await db.doc('diag/bk_nm22').set({ j: JSON.stringify({ id: d.id, gn: b.gn }), at: new Date().toISOString() });
  await d.ref.update({ gn: name });
  await kref.delete();
  console.log('done gn changed', b.gn !== name, 'len', name.length);
}
