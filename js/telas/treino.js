import { somaDia, segunda, diaCurto, diaSemana, esc, lerNumero, num } from '../util.js';
import { semanaDe, sessao, semanaDoPlano, trocarDia, repetirSemana, TIPOS } from '../calc/treino.js';
import { topo } from './financas.js'; import { ic, campo, lista, marca, salvarBtn } from '../ui.js';

export function tela(c) {
  const { e, hoje } = c, ref = c.ui.sem ||= [segunda(hoje), segunda(e.plano.inicio)].sort().pop(), s = semanaDe(e, ref), n = semanaDoPlano(e.plano, somaDia(ref, 6)), tr = s.filter(x => x.tipo !== 'D'), ok = tr.filter(x => x.feito).length, rep = e.plano.repeticoes.includes(somaDia(ref, 7));
  const feitos = Object.keys(e.treinos).filter(d => e.treinos[d].feito).map(d => sessao(e, d)), km = feitos.reduce((t, x) => t + (lerNumero(x.dist) || 0), 0);
  return topo('Treino', `<div class="passo"><button data-a="semana" data-v="${somaDia(ref, -7)}" aria-label="Semana anterior">${ic('esq')}</button><b>${diaCurto(ref)} a ${diaCurto(somaDia(ref, 6))}</b><button data-a="semana" data-v="${somaDia(ref, 7)}" aria-label="Próxima semana">${ic('dir')}</button></div>`)
    + `<section class="destaque"><span class="n">${n ? `Semana ${n} de 6` : 'Antes do plano'}</span><span class="v">${ok} de ${tr.length} feitos</span></section>
<section class="semana">${s.map(x => `<div class="dia ${x.data === hoje ? 'hoje' : ''}"><button class="corpo-i" data-a="sessao" data-v="${x.data}"><span class="d"><b>${+x.data.slice(8)}</b>${diaSemana(x.data).slice(0, 3)}</span><span><b>${x.titulo}</b><small>${x.tipo === 'D' ? 'recuperação' : `${e.plano.horasOk || x.horaMarcada ? x.hora + ', ' : ''}${esc(x.detalhe)}`}</small></span></button>${x.tipo === 'D' ? '' : `<button class="check" data-a="feito" data-v="${x.data}" aria-pressed="${x.feito}" aria-label="${x.titulo} feito" ${x.data > hoje ? 'disabled' : ''}>${x.feito ? ic('ok') : ''}</button>`}</div>`).join('')}</section>
<section class="bloco">${e.plano.horasOk ? '' : '<button class="b" data-a="modelo">Definir os horários dos treinos</button>'}${n && n < 6 ? `<button class="b claro" data-a="repetir">${rep ? 'Voltar a progredir na próxima semana' : 'Repetir esta semana na próxima'}</button>` : ''}<p class="s">Com dor nas articulações, pare e procure um profissional. Toda corrida pode virar caminhada: toque no treino e troque o tipo.</p></section>
<section class="bloco"><h2>Até agora</h2>${lin2('Treinos feitos', feitos.length)}${lin2('Distância em corrida e caminhada', num(km, 1) + ' km')}<button class="b claro" data-a="modelo">Editar semana e exercícios</button></section>`;
}
const lin2 = (a, b) => `<div class="lin"><span>${a}</span><span>${b}</span></div>`;
const linhaEx = (x = { nome: '', series: 3, reps: '10', carga: '' }) => `<fieldset class="ex"><label class="campo"><span>Exercício</span><input name="nome" value="${esc(x.nome)}" autocomplete="off"></label><div><label class="campo"><span>Séries</span><input name="series" inputmode="numeric" value="${esc(x.series)}"></label><label class="campo"><span>Repetições</span><input name="reps" value="${esc(x.reps)}"></label><label class="campo"><span>Carga (kg)</span><input name="carga" inputmode="decimal" value="${esc(x.carga)}"></label><button type="button" class="tira" data-a="tirarEx" aria-label="Tirar exercício">${ic('x')}</button></div></fieldset>`;
export const acoes = {
  semana: (d, c) => { c.ui.sem = d.v; c.render(); },
  repetir: (d, c) => c.mudar(e => repetirSemana(e, c.ui.sem), 'Progressão ajustada.'),
  treinoHoje: (d, c) => acoes.sessao({ v: c.rota === 'hoje' ? c.ui.dia : c.hoje }, c),
  tirarEx: (d, c, el) => el.closest('fieldset').remove(),
  maisEx: (d, c, el) => el.insertAdjacentHTML('beforebegin', linhaEx()),
  mudaTipo: (d, c, el) => acoes.sessao({ v: d.d, t: el.value }, c),
  sessao: (d, c) => {
    const e = d.t ? structuredClone(c.e) : c.e; if (d.t) e.treinos[d.v] = { ...(e.treinos[d.v]?.tipo === d.t ? e.treinos[d.v] : {}), tipo: d.t };
    const s = sessao(e, d.v), semana = semanaDe(c.e, d.v).filter(x => x.data !== d.v);
    c.folha(`${diaSemana(d.v)}, ${diaCurto(d.v)}`.replace(/^./, x => x.toUpperCase()), `<label class="campo"><span>Treino</span><select name="tipo" data-i="mudaTipo" data-d="${d.v}">${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}" ${k === s.tipo ? 'selected' : ''}>${t}</option>`).join('')}</select></label>${s.tipo === 'D' ? '' : campo('hora', 'Horário', s.hora, 'type="time"')}
${s.tipo === 'C' ? `<div class="tres">${campo('blocos', 'Repetições', s.blocos, 'inputmode="numeric"')}${campo('correr', 'Correr (min)', num(s.correr, 1), 'inputmode="decimal"')}${campo('andar', 'Andar (min)', num(s.andar, 1), 'inputmode="decimal"')}</div>` : ''}
${s.tipo === 'J' || s.tipo === 'W' ? campo('minutos', 'Duração (min)', s.minutos, 'inputmode="numeric"') : ''}${s.tipo === 'J' ? campo('ritmo', 'Ritmo', s.ritmo) : ''}
${s.tipo === 'C' || s.tipo === 'W' ? `<div class="tres dois">${campo('dist', 'Distância (km)', s.dist, 'inputmode="decimal"')}${campo('tempo', 'Tempo (min)', s.tempo, 'inputmode="decimal"')}</div>` : ''}
${s.exercicios ? `<p class="s">Termine cada série com 2 a 3 repetições sobrando.</p>${s.exercicios.map(linhaEx).join('')}<button type="button" class="b claro" data-a="maisEx">Acrescentar exercício</button>` : ''}
${s.tipo === 'D' ? '' : campo('nota', 'Anotação', s.nota) + (d.v <= c.hoje ? marca('feito', 'Treino feito', s.feito) : '')}
${lista('troca', 'Trocar de dia com', [['', 'Não trocar'], ...semana.map(x => [x.data, `${diaSemana(x.data)}, ${x.titulo}`])], '')}${salvarBtn('Salvar treino')}`, (x, f) => {
      if (x.troca && ((x.troca > c.hoje && x.feito) || (d.v > c.hoje && sessao(c.e, x.troca).feito))) return 'Um treino feito não pode ir para um dia futuro.';
      const n = { tipo: x.tipo, feito: !!x.feito, nota: x.nota || '' }, p = k => lerNumero(x[k]); if (x.hora && (x.hora !== s.hora || s.horaMarcada)) n.hora = x.hora;
      if (x.tipo === 'C') { if (!(p('blocos') > 0 && p('correr') > 0 && p('andar') >= 0)) return 'Informe repetições, minutos correndo e andando.'; Object.assign(n, { blocos: p('blocos'), correr: p('correr'), andar: p('andar') }); }
      if (x.minutos !== undefined) { if (!(p('minutos') > 0)) return 'Informe a duração em minutos.'; n.minutos = p('minutos'); } if (x.ritmo !== undefined) n.ritmo = x.ritmo;
      for (const k of ['dist', 'tempo']) if (x[k]) { if (!(p(k) >= 0)) return 'Distância e tempo aceitam só números.'; n[k] = x[k]; }
      if (s.exercicios) { n.exercicios = [...f.querySelectorAll('.ex')].map(q => Object.fromEntries(['nome', 'series', 'reps', 'carga'].map(k => [k, q.querySelector(`[name=${k}]`).value.trim()]))).filter(q => q.nome); if (!n.exercicios.length) return 'Deixe pelo menos um exercício.'; }
      c.mudar(m => { m.treinos[d.v] = n; if (x.troca) trocarDia(m, d.v, x.troca); }, x.troca ? 'Dias trocados.' : 'Treino salvo.');
    });
  },
  modelo: (d, c) => { const p = c.e.plano, ord = [1, 2, 3, 4, 5, 6, 0], nomes = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    c.folha('Semana e exercícios', campo('inicio', 'Início do plano', p.inicio, 'type="date"') + ord.map(i => lista('d' + i, nomes[i], Object.entries(TIPOS), p.semana[i])).join('') + '<h3>Horários</h3>' + Object.entries(TIPOS).filter(([k]) => k !== 'D').map(([k, t]) => campo('h' + k, t, p.horas[k], 'type="time"')).join('') + ['A', 'B'].map(k => `<label class="campo"><span>Musculação ${k}, um exercício por linha</span><textarea name="ex${k}" rows="7">${esc(p['ex' + k].join('\n'))}</textarea></label>`).join('') + salvarBtn(), x => {
      const ex = k => x['ex' + k].split('\n').map(t => t.trim()).filter(Boolean); if (!x.inicio) return 'Escolha o início do plano.'; if (!ex('A').length || !ex('B').length) return 'Deixe pelo menos um exercício em cada musculação.';
      c.mudar(e => Object.assign(e.plano, { horasOk: true, inicio: x.inicio, semana: Object.fromEntries(ord.map(i => [i, x['d' + i]])), horas: Object.fromEntries(Object.keys(TIPOS).filter(k => k !== 'D').map(k => [k, x['h' + k]])), exA: ex('A'), exB: ex('B') }), 'Plano atualizado.'); }); }
};
