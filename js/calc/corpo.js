// Peso, água e os registros de cada dia. Água em ml.
import { somaDia } from '../util.js';
import { sessoes } from './treino.js';
export const porData = pesos => [...pesos].sort((a, b) => a.data.localeCompare(b.data));
const dif = (a, b) => Math.round((a.kg - b.kg) * 10) / 10;
// Compara com a pesagem mais antiga dos últimos 30 dias, ou com a anterior quando só há uma no período.
export function tendencia(pesos) {
  const p = porData(pesos), atual = p.at(-1), antes = p.at(-2); if (!atual) return null; if (!antes) return { atual };
  const lim = somaDia(atual.data, -30), no30 = p.find(x => x.data >= lim), base = no30 === atual ? antes : no30, mudou = dif(atual, base);
  return { atual, base, mudou, palavra: Math.abs(mudou) < .2 ? 'Estável' : mudou < 0 ? 'Descendo' : 'Subindo', ultima: dif(atual, antes), inicio: dif(atual, p[0]), primeiro: p[0] };
}
export function agua(e, data) {
  const ml = e.agua?.[data] || 0, meta = e.perfil.metaAgua || 3000;
  return { ml, meta, falta: Math.max(0, meta - ml), pct: Math.min(1, ml / meta), ok: ml >= meta };
}
export const registros = (e, data) => ({ gasto: e.semGasto.includes(data) || e.gastos.some(g => g.data === data) || e.faturas.some(f => f.data === data && f.compra),
  agua: agua(e, data).ok, treino: sessoes(e, data).every(s => s.tipo === 'D' || s.feito) });
