import { segunda, somaDia, difDia, deISO, num } from '../util.js';

export const TIPOS = { J: 'Jiu-jitsu', C: 'Corrida', A: 'Musculação A', B: 'Musculação B', W: 'Caminhada', D: 'Descanso' };
export const CORRIDA = [[8, 1, 2], [10, 1, 1.5], [8, 2, 1.5], [7, 3, 1], [6, 4, 1], [5, 5, 1]];
export const SERIES = [[2, '12'], [2, '12'], [3, '10'], [3, '10'], [3, '8 a 10'], [3, '8 a 10']];
export const LUTA = ['técnica, sem luta forte', 'técnica, sem luta forte', '2 rounds leves', '2 rounds leves', 'ritmo normal', 'ritmo normal'];
export const EX_A = ['Agachamento com halter até o banco', 'Supino com halteres', 'Remada baixa', 'Terra romeno com halteres', 'Desenvolvimento', 'Prancha'];
export const EX_B = ['Leg press', 'Puxada frontal', 'Supino inclinado', 'Mesa flexora', 'Elevação pélvica', 'Prancha lateral'];
export const planoPadrao = inicio => ({ inicio, semana: { 0: 'D', 1: 'A', 2: 'J', 3: 'C', 4: 'J', 5: 'B', 6: 'C' },
  horas: { J: '19:00', C: '16:00', A: '16:00', B: '16:00', W: '16:00' }, repeticoes: [], exA: EX_A, exB: EX_B });

export function semanaDoPlano(p, data) {
  if (data < p.inicio) return 0;
  const seg = segunda(data), ini = segunda(p.inicio), n = difDia(ini, seg) / 7 + 1 - p.repeticoes.filter(r => r > ini && r <= seg).length;
  return Math.max(1, Math.min(6, n));
}
export function ultimaCarga(e, nome, antes) {
  const d = Object.keys(e.treinos).filter(k => k < antes && e.treinos[k].feito && e.treinos[k].exercicios?.some(x => x.nome === nome && x.carga)).sort().pop();
  return d ? e.treinos[d].exercicios.find(x => x.nome === nome).carga : '';
}
export function sessao(e, data) {
  const p = e.plano, s = semanaDoPlano(p, data), ov = e.treinos[data] || {};
  const tipo = ov.tipo || (s ? p.semana[deISO(data).getDay()] : 'D'), i = Math.max(0, s - 1);
  const b = { data, tipo, titulo: TIPOS[tipo], semana: s, hora: p.horas[tipo] || '', feito: false, nota: '' };
  if (tipo === 'C') { const [blocos, correr, andar] = CORRIDA[i]; Object.assign(b, { blocos, correr, andar, dist: '', tempo: '' }); }
  if (tipo === 'W') Object.assign(b, { minutos: 30, dist: '', tempo: '' });
  if (tipo === 'J') Object.assign(b, { minutos: 60, ritmo: LUTA[i] });
  if (tipo === 'A' || tipo === 'B') {
    const [series, reps] = SERIES[i];
    b.exercicios = p['ex' + tipo].map(nome => ({ nome, series, reps: /prancha/i.test(nome) ? '20 a 30 s' : reps, carga: ultimaCarga(e, nome, data) }));
  }
  const r = { ...b, ...ov, tipo, horaMarcada: !!ov.hora };
  r.detalhe = tipo === 'C' ? `${num(r.blocos * (r.correr + r.andar), 1)} min: ${num(r.correr, 1)} correndo, ${num(r.andar, 1)} andando`
    : tipo === 'J' ? `${r.minutos} min, ${r.ritmo}` : tipo === 'W' ? `${r.minutos} min, passo firme`
    : r.exercicios ? `${r.exercicios.length} exercícios${r.exercicios[0] ? `, ${r.exercicios[0].series} séries` : ''}` : '';
  return r;
}
export const semanaDe = (e, data) => Array.from({ length: 7 }, (_, i) => sessao(e, somaDia(segunda(data), i)));
export function trocarDia(e, a, b) {
  const ta = sessao(e, a).tipo, tb = sessao(e, b).tipo, oa = e.treinos[a], ob = e.treinos[b];
  e.treinos[a] = { ...ob, tipo: tb }; e.treinos[b] = { ...oa, tipo: ta };
}
export function repetirSemana(e, data) {
  const prox = somaDia(segunda(data), 7), r = e.plano.repeticoes;
  e.plano.repeticoes = r.includes(prox) ? r.filter(x => x !== prox) : [...r, prox];
}
