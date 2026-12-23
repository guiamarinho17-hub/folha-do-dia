import { sessao } from './treino.js';
export const pesoEm = (e, data) => [...e.pesos].filter(p => p.data <= data).sort((a, b) => a.data.localeCompare(b.data)).pop()?.kg ?? [...e.pesos].sort((a, b) => a.data.localeCompare(b.data))[0]?.kg ?? null;
export function metaKcal(e, data) {
  const p = e.perfil, kg = pesoEm(e, data);
  if (p.metaManual) return p.metaManual;
  if (!kg || !p.altura || !p.idade) return null;
  const repouso = 10 * kg + 6.25 * p.altura - 5 * p.idade + 5, meta = Math.round((repouso * p.fator - p.deficit) / 50) * 50;
  return Math.max(meta, Math.ceil(repouso / 50) * 50);
}
export function diaKcal(e, data) {
  const refeicoes = e.refeicoes.filter(r => r.data === data).sort((a, b) => (a.hora || '').localeCompare(b.hora || ''));
  const total = refeicoes.reduce((t, r) => t + r.kcal, 0), meta = metaKcal(e, data);
  return { refeicoes, total, meta, resta: meta === null ? null : meta - total };
}
export function registros(e, data) {
  const s = sessao(e, data);
  return { gasto: e.semGasto.includes(data) || e.gastos.some(g => g.data === data) || e.faturas.some(f => f.data === data && f.compra),
    refeicoes: e.refeicoes.filter(r => r.data === data).length >= 2, treino: s.tipo === 'D' || s.feito };
}
