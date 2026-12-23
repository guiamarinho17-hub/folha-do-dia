// Datas, valores e texto. Meses "AAAA-MM", datas "AAAA-MM-DD", dinheiro em centavos.
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function lerNumero(txt) {
  let t = String(txt ?? '').replace(/^\s*R\$/, '').replace(/\s/g, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}
export function lerValor(txt) {
  const n = lerNumero(txt);
  return n === null ? null : Math.round(Number((n * 100).toFixed(4)));
}
const nf = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export function fmt(centavos) {
  const r = Math.round(Number(centavos.toFixed(4)));
  return (r < 0 ? '−' : '') + 'R$ ' + nf.format(Math.abs(r) / 100);
}
export const paraCampo = centavos => (centavos / 100).toFixed(2).replace('.', ',');
export const num = (n, casas = 0) => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: casas }).format(n);

const p2 = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const hojeISO = () => iso(new Date());
export const deISO = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d || 1, 12); };
export const mesDe = data => data.slice(0, 7);
export function somaMes(mes, n) {
  const [a, m] = mes.split('-').map(Number), t = a * 12 + m - 1 + n;
  return `${Math.floor(t / 12)}-${p2(t % 12 + 1)}`;
}
export const difMes = (a, b) => { const [x, y] = [a, b].map(s => s.split('-').map(Number)); return (y[0] - x[0]) * 12 + y[1] - x[1]; };
export const somaDia = (data, n) => { const d = deISO(data); d.setDate(d.getDate() + n); return iso(d); };
export const segunda = data => somaDia(data, -((deISO(data).getDay() + 6) % 7));
export const difDia = (a, b) => Math.round((deISO(b) - deISO(a)) / 864e5);

export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export const nomeMes = mes => MESES[Number(mes.slice(5, 7)) - 1];
export const mesCurto = mes => `${nomeMes(mes).slice(0, 3)}/${mes.slice(2, 4)}`;
export const diaCurto = data => `${data.slice(8, 10)}/${data.slice(5, 7)}`;
export const diaSemana = data => DIAS[deISO(data).getDay()];
