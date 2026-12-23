// Ponte com o app nativo (Swift). No navegador não existe, e tudo segue pelo IndexedDB e pelo compartilhar do Safari.
const porta = globalThis.webkit?.messageHandlers?.folha;
export const nativo = !!porta;
export const pedir = (acao, extra = {}) => porta.postMessage({ acao, ...extra });
export async function emBase64(blob) {
  const b = new Uint8Array(await blob.arrayBuffer()); let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}
