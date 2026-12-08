/* Kit de Eventos VRF — conexión con Firebase (módulo ES).
   Requiere antes <script src="../js/firebase-config.js"> (window.VRF_FIREBASE). */
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {getAuth, onAuthStateChanged, signInAnonymously, signInWithPopup, signInWithRedirect, getRedirectResult, GoogleAuthProvider, signOut}
  from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {getFirestore, doc, getDoc, setDoc, updateDoc, onSnapshot, collection, query, where, getDocs, serverTimestamp, writeBatch, getCountFromServer}
  from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';

/* En el sitio publicado el ayudante de login vive en el MISMO dominio (/__/auth/handler):
   así el inicio de sesión con Google en el celular vuelve al sitio sin errores
   (los navegadores móviles bloquean el almacenamiento de terceros de firebaseapp.com). */
/* SELF_AUTH: encender SOLO después de agregar https://visualrocketflyers.com/__/auth/handler en
   Google Cloud → APIs y servicios → Credenciales → cliente web OAuth → "URI de redireccionamiento autorizados". */
const SELF_AUTH = false;
const CFG = {...window.VRF_FIREBASE};
if (SELF_AUTH && location.hostname === 'visualrocketflyers.com') CFG.authDomain = 'visualrocketflyers.com';
export const app = initializeApp(CFG);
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
/* Navegadores dentro de apps (WhatsApp, Instagram, Facebook, TikTok…): Google no deja iniciar sesión ahí */
export const inAppBrowser = () => /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|TikTok|musical_ly|Snapchat|Twitter|; ?wv\)/i.test(navigator.userAgent);
const isMobile = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
/* Celular: redirección en la misma pestaña (no abre otra pestaña que se pierde).
   Computador: ventana emergente; si el navegador la bloquea, pasa a redirección. */
export async function googleLogin() {
  const p = new GoogleAuthProvider(); p.setCustomParameters({prompt: 'select_account'});
  if (SELF_AUTH && isMobile()) { sessionStorage.setItem('vrf_login', '1'); await signInWithRedirect(auth, p); return null; }
  try { return (await signInWithPopup(auth, p)).user; }
  catch (e) {
    if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') {
      sessionStorage.setItem('vrf_login', '1'); await signInWithRedirect(auth, p); return null; }
    throw e;
  }
}
/* al volver de Google: devuelve el error (si lo hubo) para mostrarlo con un mensaje claro */
export async function loginReturn() {
  const was = sessionStorage.getItem('vrf_login'); sessionStorage.removeItem('vrf_login');
  if (!was) return null;                     // nadie fue a Google desde esta pestaña: no cargar nada extra
  try { await getRedirectResult(auth); return null; } catch (e) { return e; }
}
/* mensaje claro para cada error de inicio de sesión (null = no mostrar nada) */
export function loginError(e) {
  const c = (e && e.code) || '';
  if (/popup-closed-by-user|cancelled-popup-request|user-cancelled/.test(c)) return null;
  const L0 = (typeof L !== 'undefined' && L) || 'es', M = {
    es: {net: 'No hay conexión. Revisa tu internet e inténtalo de nuevo.', store: 'Tu navegador bloqueó el inicio de sesión. Ábrelo en Chrome o Safari e inténtalo de nuevo.', gen: 'No pudimos iniciar sesión con Google. Inténtalo de nuevo; tu evento no se pierde.'},
    pt: {net: 'Sem conexão. Verifique sua internet e tente de novo.', store: 'Seu navegador bloqueou o login. Abra no Chrome ou Safari e tente de novo.', gen: 'Não conseguimos entrar com o Google. Tente de novo; seu evento não se perde.'},
    en: {net: 'No connection. Check your internet and try again.', store: 'Your browser blocked the sign-in. Open it in Chrome or Safari and try again.', gen: "We couldn't sign you in with Google. Please try again; your event is not lost."},
  }[L0] || {};
  if (/network-request-failed|timeout/.test(c)) return M.net;
  if (/web-storage-unsupported|operation-not-supported|missing-initial-state|internal-error|disallowed/.test(c) || inAppBrowser()) return M.store;
  return M.gen;
}
export const onUser = cb => onAuthStateChanged(auth, cb);

/* código de evento legible (sin 0/O/1/I) */
export function newEventId() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const r = crypto.getRandomValues(new Uint8Array(8));
  return [...r].map(x => A[x % A.length]).join('');
}
export const eventId = () => (new URLSearchParams(location.search).get('id') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
