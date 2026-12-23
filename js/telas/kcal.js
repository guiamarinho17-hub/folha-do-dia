import { num, somaDia, diaCurto, diaSemana, esc, lerNumero, uid } from '../util.js';
import { diaKcal, pesoEm } from '../calc/kcal.js'; import { ALIMENTOS } from '../alimentos.js';
import { topo } from './financas.js'; import { hora, diaPadrao } from './lancar.js'; import { ic, campo, marca, salvarBtn } from '../ui.js';
const kg = v => num(v, 1) + ' kg';
function grafico(pesos) {
  const p = [...pesos].sort((a, b) => a.data.localeCompare(b.data)).slice(-16); if (p.length < 2) return '<p class="vaziop">O gráfico aparece a partir da segunda pesagem.</p>';
  const t = p.map(x => Date.parse(x.data)), v = p.map(x => x.kg), a = Math.floor(Math.min(...v) - 1), b = Math.ceil(Math.max(...v) + 1), X = i => 14 + (t[i] - t[0]) / (t.at(-1) - t[0]) * 300, Y = k => 24 + (b - k) / (b - a) * 110;
  return `<svg class="linha" viewBox="0 0 350 160" role="img" aria-label="Peso de ${kg(v[0])} para ${kg(v.at(-1))}"><path d="M14 134H336" stroke="#d3daea"/><path d="${p.map((x, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(x.kg)).join('')}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>${p.map((x, i) => `<g class="pt" data-a="editarPeso" data-v="${x.data}"><circle cx="${X(i)}" cy="${Y(x.kg)}" r="18" fill="transparent"/><circle cx="${X(i)}" cy="${Y(x.kg)}" r="5" fill="currentColor" stroke="#fff" stroke-width="2"/></g>`).join('')}<text x="14" y="${Y(v[0]) - 12}">${num(v[0], 1)}</text><text x="${X(p.length - 1)}" y="${Y(v.at(-1)) - 12}" text-anchor="end">${num(v.at(-1), 1)}</text><text x="14" y="154" class="ex-t">${diaCurto(p[0].data)}</text><text x="314" y="154" class="ex-t" text-anchor="end">${diaCurto(p.at(-1).data)}</text></svg>`;
}
export function tela(c) {
  const { e, ui, hoje } = c, d = ui.dia, k = diaKcal(e, d), pesos = [...e.pesos].sort((a, b) => b.data.localeCompare(a.data));
  return topo('Kcal', `<div class="passo"><button data-a="dia" data-v="${somaDia(d, -1)}" aria-label="Dia anterior">${ic('esq')}</button><b>${d === hoje ? 'hoje' : diaSemana(d)}, ${diaCurto(d)}</b><button data-a="dia" data-v="${somaDia(d, 1)}" aria-label="Próximo dia">${ic('dir')}</button></div>`)
    + `<section class="destaque">${k.meta === null ? '<span class="n">Meta do dia</span><span class="v">Sem meta</span><span class="s">Informe peso, altura e idade para calcular.</span><button class="b" data-a="perfil">Preencher perfil</button>' : `<span class="n">${k.resta >= 0 ? 'Faltam' : 'Passou'}</span><span class="v">${num(Math.abs(k.resta))}</span><div class="barra ${k.resta < 0 ? 'cheia' : ''}"><i style="width:${Math.min(100, k.total / k.meta * 100)}%"></i></div><span class="s">${num(k.total)} consumidas, de ${num(k.meta)}</span>`}</section>
<section class="bloco"><h2>Refeições</h2>${k.refeicoes.map(r => `<button class="item" data-a="editarRefeicao" data-id="${r.id}"><span><b>${esc(r.nome)}</b><small>${r.hora || ''}</small></span><span>${num(r.kcal)}</span></button>`).join('') || '<p class="vaziop">Nenhuma refeição neste dia.</p>'}<button class="b" data-a="refeicao">Lançar refeição</button></section>
<section class="bloco"><h2>Peso</h2>${grafico(e.pesos)}${pesos.slice(0, 6).map(p => `<button class="item" data-a="editarPeso" data-v="${p.data}"><span>${diaCurto(p.data)}/${p.data.slice(2, 4)}</span><span>${kg(p.kg)}</span></button>`).join('')}<button class="b claro" data-a="peso">Registrar peso</button></section>
<section class="bloco"><p class="s">A meta é uma estimativa para adultos saudáveis e não substitui nutricionista. Muda quando você registra um peso novo.</p><button class="b claro" data-a="perfil">Ajustar meta e perfil</button></section>`;
}
const op = (a, i, tipo) => `<button type="button" data-a="escolher" data-t="${tipo}" data-v="${i}"><span><b>${esc(a.nome)}</b><small>${a.porcao ? esc(a.porcao) : 'favorito'}${a.estimativa ? ', estimativa' : ''}</small></span><span>${num(a.kcal)}</span></button>`;
const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const achados = (c, q) => {
  const n = norm(q.trim()), ok = a => norm(a.nome).includes(n), l = [...c.e.favoritos.map((a, i) => [a, i, 'f']), ...ALIMENTOS.map((a, i) => [a, i, 'a'])].filter(x => ok(x[0])), max = n ? 15 : 6;
  return l.slice(0, max).map(x => op(...x)).join('') + (l.length > max ? `<p class="vaziop">Mais ${l.length - max} na busca.</p>` : '') || '<p class="vaziop">Não achei. Escreva o nome e as kcal nos campos acima.</p>';
};
function refeicao(c, o) {
  c.folha(o ? 'Editar refeição' : 'Lançar refeição', campo('nome', 'O que você comeu', o?.nome || '', 'maxlength="120"') + `<div class="tres dois">${campo('kcal', 'Kcal', o?.kcal ?? '', 'inputmode="numeric"')}${campo('hora', 'Hora', o?.hora || hora(), 'type="time"')}</div>` + `<h3>Somar alimentos</h3><input type="search" class="busca" data-i="buscarAlimento" placeholder="Buscar alimento" aria-label="Buscar alimento"><div class="achados">${achados(c, '')}</div>` + campo('data', 'Data', o?.data || diaPadrao(c), 'type="date"') + marca('fav', 'Guardar nos favoritos', false)
    + salvarBtn('Salvar refeição', o ? `<button type="button" class="perigo" data-a="apagarRefeicao" data-id="${o.id}">Apagar refeição</button>` : ''), x => {
    const kcal = lerNumero(x.kcal), nome = x.nome.trim(); if (!nome) return 'Escreva o que você comeu ou escolha um alimento.'; if (!(kcal >= 0 && kcal <= 10000)) return 'Informe as kcal, de 0 a 10.000.'; if (!x.data) return 'Escolha a data.';
    c.mudar(e => { const n = { id: o?.id || uid(), data: x.data, hora: x.hora, nome, kcal: Math.round(kcal) }; o ? e.refeicoes[e.refeicoes.findIndex(r => r.id === o.id)] = n : e.refeicoes.push(n); if (x.fav) e.favoritos = [...e.favoritos.filter(v => v.nome !== nome), { nome, kcal: n.kcal }]; }, o ? 'Refeição alterada.' : 'Refeição lançada.');
  });
}
export const acoes = {
  refeicao: (d, c) => refeicao(c), editarRefeicao: (d, c) => refeicao(c, c.e.refeicoes.find(r => r.id === d.id)),
  apagarRefeicao: (d, c) => { c.fechar(); c.mudar(e => { e.refeicoes = e.refeicoes.filter(r => r.id !== d.id); }, 'Refeição apagada.'); },
  buscarAlimento: (d, c, el) => { el.parentElement.querySelector('.achados').innerHTML = achados(c, el.value); },
  escolher: (d, c, el) => { const a = d.t === 'f' ? c.e.favoritos[d.v] : ALIMENTOS[d.v], f = el.closest('form'); f.nome.value = [f.nome.value.trim(), a.nome].filter(Boolean).join(', '); f.kcal.value = (lerNumero(f.kcal.value) || 0) + a.kcal; el.classList.add('somado'); setTimeout(() => el.classList.remove('somado'), 700); }
};
export { pesoEm };
