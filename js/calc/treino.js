import { segunda, somaDia, difDia, deISO, num } from '../util.js';

export const TIPOS = { J: 'Jiu-jitsu', C: 'Corrida', A: 'Musculação A', B: 'Musculação B', W: 'Caminhada', D: 'Descanso' };
export const CORRIDA = [[8, 1, 2], [10, 1, 1.5], [8, 2, 1.5], [7, 3, 1], [6, 4, 1], [5, 5, 1]];
export const SERIES = [[2, '12'], [2, '12'], [3, '10'], [3, '10'], [3, '8 a 10'], [3, '8 a 10']];
export const LUTA = ['técnica, sem luta forte', 'técnica, sem luta forte', '2 rounds leves', '2 rounds leves', 'ritmo normal', 'ritmo normal'];
export const EX_A = ['Agachamento com halter até o banco', 'Supino com halteres', 'Remada baixa', 'Terra romeno com halteres', 'Desenvolvimento', 'Prancha'];
export const EX_B = ['Leg press', 'Puxada frontal', 'Supino inclinado', 'Mesa flexora', 'Elevação pélvica', 'Prancha lateral'];
export const planoPadrao = inicio => ({ inicio, semana: { 0: 'D', 1: 'A', 2: 'J', 3: 'C', 4: 'J', 5: 'B', 6: 'C' }, semana2: {},
  horas: { J: '19:00', C: '16:00', A: '16:00', B: '16:00', W: '16:00' }, repeticoes: [], exA: EX_A, exB: EX_B });

export function semanaDoPlano(p, data) {
  if (data < p.inicio) return 0;
  const seg = segunda(data), ini = segunda(p.inicio), n = difDia(ini, seg) / 7 + 1 - p.repeticoes.filter(r => r > ini && r <= seg).length;
  return Math.max(1, Math.min(6, n));
}
export function ultimaCarga(e, nome, antes) {
  for (const d of Object.keys(e.treinos).filter(k => k < antes).sort().reverse()) for (const t of [...Object.values(e.treinos[d].extras || {}), e.treinos[d]]) {
    const x = t.feito && t.exercicios?.find(y => y.nome === nome && y.carga); if (x) return x.carga;
  }
  return '';
}
// Um dia tem o treino principal (chave 'p'), o segundo do plano ('q') e os acrescentados à mão (uid), guardados em "extras".
export function bruto(e, data, chave = 'p') {
  const { extras, ...principal } = e.treinos[data] || {}; return chave === 'p' ? principal : extras?.[chave] || {};
}
export function guardarSessao(e, data, chave, n) {
  const dia = e.treinos[data] || {};
  e.treinos[data] = chave === 'p' ? { ...n, ...(dia.extras ? { extras: dia.extras } : {}) } : { ...dia, extras: { ...dia.extras, [chave]: n } };
}
export function tirarSessao(e, data, chave) {
  if (chave === 'p' || chave === 'q') return guardarSessao(e, data, chave, { tipo: 'D', feito: false });
  const { [chave]: _, ...resto } = e.treinos[data].extras; e.treinos[data] = { ...e.treinos[data], extras: resto };
}
export function sessao(e, data, chave = 'p') {
  const p = e.plano, s = semanaDoPlano(p, data), ov = bruto(e, data, chave), plano = chave === 'p' ? p.semana : chave === 'q' ? p.semana2 : null;
  const tipo = ov.tipo || (s && plan(plano, data)) || 'D', i = Math.max(0, s - 1);
  const b = { data, chave, tipo, titulo: TIPOS[tipo], semana: s, hora: p.horas[tipo] || '', feito: false, nota: '' };
  if (tipo === 'C') { const [blocos, correr, andar] = CORRIDA[i]; Object.assign(b, { blocos, correr, andar, dist: '', tempo: '' }); }
  if (tipo === 'W') Object.assign(b, { minutos: 30, dist: '', tempo: '' });
  if (tipo === 'J') Object.assign(b, { minutos: 60, ritmo: LUTA[i] });
  if (tipo === 'A' || tipo === 'B') {
    const [series, reps] = SERIES[i];
    b.exercicios = p['ex' + tipo].map(nome => ({ nome, series, reps: /prancha/i.test(nome) ? '20 a 30 s' : reps, carga: ultimaCarga(e, nome, data) }));
  }
  const r = { ...b, ...ov, data, chave, tipo, horaMarcada: !!ov.hora };
  r.detalhe = tipo === 'C' ? `${num(r.blocos * (r.correr + r.andar), 1)} min: ${num(r.correr, 1)} correndo, ${num(r.andar, 1)} andando`
    : tipo === 'J' ? `${r.minutos} min, ${r.ritmo}` : tipo === 'W' ? `${r.minutos} min, passo firme`
    : r.exercicios ? `${r.exercicios.length} exercícios${r.exercicios[0] ? `, ${r.exercicios[0].series} séries` : ''}` : '';
  return r;
}
const plan = (plano, data) => plano?.[deISO(data).getDay()];
// Os treinos do dia. Sem nenhum, devolve só o descanso.
export function sessoes(e, data) {
  const l = ['p', 'q', ...Object.keys(e.treinos[data]?.extras || {}).filter(k => k !== 'q')].map(k => sessao(e, data, k)).filter(x => x.tipo !== 'D');
  return l.length ? l : [{ ...sessao(e, data), feito: false }];
}
export const titulos = l => l.map(x => x.titulo).join(' e ');
export const feitos = e => Object.keys(e.treinos).sort().flatMap(d => sessoes(e, d).filter(x => x.feito));
export const semanaDe = (e, data) => Array.from({ length: 7 }, (_, i) => { const d = somaDia(segunda(data), i); return { data: d, sessoes: sessoes(e, d) }; });
export function acrescentar(e, data, tipo, id) {
  guardarSessao(e, data, sessoes(e, data)[0].tipo === 'D' ? 'p' : id, { tipo, feito: false, nota: '' });
}
// Troca todos os treinos dos dois dias.
export function trocarDia(e, a, b) {
  const q = [a, b].map(d => sessao(e, d, 'q').tipo), usa = q.some(t => t !== 'D');
  const foto = (d, i) => ({ ...e.treinos[d], tipo: sessao(e, d).tipo, ...(usa ? { extras: { ...e.treinos[d]?.extras, q: { ...bruto(e, d, 'q'), tipo: q[i] } } } : {}) });
  const oa = foto(a, 0), ob = foto(b, 1); e.treinos[a] = ob; e.treinos[b] = oa;
}
export function repetirSemana(e, data) {
  const prox = somaDia(segunda(data), 7), r = e.plano.repeticoes;
  e.plano.repeticoes = r.includes(prox) ? r.filter(x => x !== prox) : [...r, prox];
}
