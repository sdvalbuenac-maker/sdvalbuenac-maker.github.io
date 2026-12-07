/* Kit de Eventos VRF — conexión con Firebase (módulo ES).
   Requiere antes <script src="../js/firebase-config.js"> (window.VRF_FIREBASE). */
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {getAuth, onAuthStateChanged, signInAnonymously, signInWithPopup, GoogleAuthProvider, signOut}
  from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {getFirestore, doc, getDoc, setDoc, updateDoc, onSnapshot, collection, query, where, getDocs, serverTimestamp, writeBatch, getCountFromServer}
  from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';

export const app = initializeApp(window.VRF_FIREBASE);
export const auth = getAuth(app);
export const db = getFirestore(app);
export {doc, getDoc, setDoc, updateDoc, onSnapshot, collection, query, where, getDocs, serverTimestamp, writeBatch, signOut, getCountFromServer};

export const PAY_API = 'https://kit-eventos-pagos.sdvalbuenac.workers.dev';
export const FREE_LIMIT = 15;
export const SITE = location.origin.includes('visualrocketflyers.com') ? 'https://visualrocketflyers.com' : location.origin;
export const BASE = (location.pathname.match(/^(.*\/kit-eventos)\//) || ['', '/kit-eventos'])[1];
/* revelación usa e/ y sala/; el resto de eventos (motor de juegos) usa fiesta/ y tv/ */
const isReveal = type => !type || type === 'reveal';
export const inviteUrl = (id, type) => `${SITE}${BASE}/${isReveal(type) ? 'e' : 'fiesta'}/?id=${id}`;
export const roomUrl = (id, type) => `${SITE}${BASE}/${isReveal(type) ? 'sala' : 'tv'}/?id=${id}`;

/* usuario actual (espera a que Firebase lo sepa) */
export function currentUser() {
  return new Promise(res => { const off = onAuthStateChanged(auth, u => { off(); res(u); }); });
}
/* invitado: sesión anónima si no hay ninguna */
export async function ensureGuest() {
  const u = await currentUser();
  if (u) return u;
  return (await signInAnonymously(auth)).user;
}
export async function googleLogin() {
  const p = new GoogleAuthProvider(); p.setCustomParameters({prompt: 'select_account'});
  return (await signInWithPopup(auth, p)).user;
}
export const onUser = cb => onAuthStateChanged(auth, cb);

/* código de evento legible (sin 0/O/1/I) */
export function newEventId() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const r = crypto.getRandomValues(new Uint8Array(8));
  return [...r].map(x => A[x % A.length]).join('');
}
export const eventId = () => (new URLSearchParams(location.search).get('id') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
