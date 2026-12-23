import { num, somaDia, diaCurto, diaSemana, lerNumero } from '../util.js';
import { porData, tendencia, agua } from '../calc/corpo.js';
import { topo } from './financas.js'; import { lin, campo, salvarBtn } from '../ui.js';
const kg = v => num(v, 1) + ' kg', sinal = v => (v > 0 ? '+' : v < 0 ? '−' : '') + kg(Math.abs(v));
export const litros = ml => num(ml / 1000, 2) + ' L';
const DOSES = [200, 250, 500, 750, 1000];
function grafico(pesos) {
  const p = porData(pesos).slice(-30); if (p.length < 2) return '<p class="vaziop">O gráfico aparece a partir da segunda pesagem.</p>';
  const t = p.map(x => Date.parse(x.data)), v = p.map(x => x.kg), a = Math.floor(Math.min(...v) - 1), b = Math.ceil(Math.max(...v) + 1), X = i => 14 + (t[i] - t[0]) / (t.at(-1) - t[0]) * 300, Y = k => 24 + (b - k) / (b - a) * 110, r = p.length > 16 ? 3.5 : 5;
  return `<svg class="linha" viewBox="0 0 350 160" role="img" aria-label="Peso de ${kg(v[0])} para ${kg(v.at(-1))}"><path d="M14 134H336" stroke="#d3daea"/><path d="${p.map((x, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(x.kg)).join('')}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>${p.map((x, i) => `<g class="pt" data-a="editarPeso" data-v="${x.data}"><circle cx="${X(i)}" cy="${Y(x.kg)}" r="${p.length > 16 ? 9 : 18}" fill="transparent"/><circle cx="${X(i)}" cy="${Y(x.kg)}" r="${r}" fill="currentColor" stroke="#fff" stroke-width="2"/></g>`).join('')}<text x="14" y="${Y(v[0]) - 12}">${num(v[0], 1)}</text><text x="${X(p.length - 1)}" y="${Y(v.at(-1)) - 12}" text-anchor="end">${num(v.at(-1), 1)}</text><text x="14" y="154" class="ex-t">${diaCurto(p[0].data)}</text><text x="314" y="154" class="ex-t" text-anchor="end">${diaCurto(p.at(-1).data)}</text></svg>`;
}
function semana(e, hoje) {
  const d = Array.from({ length: 7 }, (_, i) => somaDia(hoje, i - 6)), a = d.map(x => agua(e, x)), meta = a[0].meta, max = Math.max(meta, ...a.map(x => x.ml));
  return `<div class="copos" style="--meta:${meta / max}">${d.map((x, i) => `<button data-a="agua" data-v="${x}" aria-label="${diaCurto(x)}: ${litros(a[i].ml)}"><b>${a[i].ml ? num(a[i].ml / 1000, 2) : ''}</b><span><i class="${a[i].ok ? 'on' : ''}" style="height:${a[i].ml / max * 100}%"></i></span>${diaSemana(x).slice(0, 3)}</button>`).join('')}</div><p class="s">Litros por dia. A linha marca a meta de ${litros(meta)}. Toque em um dia para corrigir.</p>`;
}
const linhaPeso = p => `<button class="item" data-a="editarPeso" data-v="${p.data}"><span>${diaCurto(p.data)}/${p.data.slice(2, 4)}</span><span>${kg(p.kg)}</span></button>`;
export function tela(c) {
  const { e, hoje } = c, t = tendencia(e.pesos), l = porData(e.pesos).reverse(), a = agua(e, hoje);
  return topo('Corpo') + `<section class="destaque"><span class="n">Peso atual</span><span class="v">${t ? kg(t.atual.kg) : 'Sem peso'}</span><span class="s">${!t ? 'Registre a primeira pesagem.' : !t.base ? `Registrado em ${diaCurto(t.atual.data)}. Falta mais uma pesagem para comparar.` : t.palavra === 'Estável' ? `<b>Estável</b> desde ${diaCurto(t.base.data)}.` : `<b>${t.palavra}:</b> ${kg(Math.abs(t.mudou))} a ${t.mudou < 0 ? 'menos' : 'mais'} que em ${diaCurto(t.base.data)}.`}</span><button class="b" data-a="peso">Registrar peso</button></section>
<section class="bloco"><h2>Evolução do peso</h2>${grafico(e.pesos)}${t?.base ? lin('Desde a pesagem anterior', sinal(t.ultima)) + lin(`Desde o começo (${diaCurto(t.primeiro.data)}/${t.primeiro.data.slice(2, 4)})`, sinal(t.inicio)) : ''}</section>
<section class="bloco"><h2>Água hoje<span>${litros(a.ml)} de ${litros(a.meta)}</span></h2><div class="barra"><i style="width:${a.pct * 100}%"></i></div><div class="tres doses">${[250, 500].map(v => `<button class="b" data-a="beber" data-v="${v}" data-d="${hoje}">+${v} ml</button>`).join('')}<button class="b claro" data-a="agua" data-v="${hoje}">Outro</button></div>${semana(e, hoje)}</section>
${l.length ? `<section class="bloco"><h2>Pesagens</h2>${l.slice(0, 6).map(linhaPeso).join('')}${l.length > 6 ? `<details><summary>Ver as outras ${l.length - 6}</summary>${l.slice(6).map(linhaPeso).join('')}</details>` : ''}</section>` : ''}`;
}
export const acoes = {
  beber: (d, c) => {
    const antes = agua(c.e, d.d), ml = Math.min(10000, antes.ml + +d.v); if (document.querySelector('#folha').open) c.fechar();
    c.mudar(e => { e.agua[d.d] = ml; }, ml >= antes.meta && !antes.ok ? `Meta de ${litros(antes.meta)} batida.` : `+${d.v} ml. Total: ${litros(ml)}.`);
  },
  agua: (d, c) => {
    const dia = d.v && d.v <= c.hoje ? d.v : c.rota === 'hoje' && c.ui.dia <= c.hoje ? c.ui.dia : c.hoje, a = agua(c.e, dia);
    c.folha(dia === c.hoje ? 'Água de hoje' : `Água de ${diaCurto(dia)}`, `<p class="s">${litros(a.ml)} de ${litros(a.meta)}${a.ok ? ', meta batida' : `, faltam ${litros(a.falta)}`}</p><div class="tres doses">${DOSES.map(v => `<button type="button" class="b claro" data-a="beber" data-v="${v}" data-d="${dia}">+${v} ml</button>`).join('')}</div>` + campo('ml', 'Total do dia em ml', a.ml || '', 'inputmode="numeric" placeholder="0"', 'Use para corrigir. Os botões acima somam na hora.') + salvarBtn('Salvar total'), x => {
      const v = x.ml.trim() ? lerNumero(x.ml) : 0; if (!Number.isInteger(v) || v < 0 || v > 10000) return 'Informe o total em ml, de 0 a 10.000.';
      c.mudar(e => { if (v) e.agua[dia] = v; else delete e.agua[dia]; }, 'Total de água salvo.');
    });
  },
  metaAgua: (d, c) => c.folha('Meta de água', campo('l', 'Litros por dia', num(agua(c.e, c.hoje).meta / 1000, 2), 'inputmode="decimal"') + salvarBtn(), x => { const v = lerNumero(x.l); if (!(v >= .5 && v <= 8)) return 'A meta vai de 0,5 a 8 litros.'; c.mudar(e => { e.perfil.metaAgua = Math.round(v * 1000); }, 'Meta salva.'); })
};
