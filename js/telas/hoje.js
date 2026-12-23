import { fmt, mesDe, nomeMes, diaSemana, somaMes, deISO, iso, segunda, somaDia, difDia, diaCurto, esc } from '../util.js';
import { resumoMes } from '../calc/financas.js'; import { sessao, sessoes, titulos, bruto, guardarSessao } from '../calc/treino.js'; import { agua, registros } from '../calc/corpo.js'; import { litros } from './corpo.js';
import { ic } from '../ui.js';
const cap = t => t[0].toUpperCase() + t.slice(1);

function fala(p, l, a, dia, hoje, ok) {
  const quando = s => s.titulo + (ok || s.horaMarcada ? ` às ${s.hora.replace(':00', 'h')}` : ''), f = [!p.gasto && 'gasto', !p.agua && `${litros(a.falta)} de água`, !p.treino && 'treino'].filter(Boolean);
  if (dia > hoje) return l[0].tipo === 'D' ? 'Dia de descanso.' : `${l.map(quando).join(' e ')}.`;
  if (!f.length) return 'Todos os registros do dia estão feitos.';
  return `Falta: ${f.length > 1 ? f.slice(0, -1).join(', ') + ' e ' + f.at(-1) : f[0]}.`;
}
const quadro = q => `<span class="reg">${[q.gasto, q.agua, q.treino].map(x => `<i class="${x ? 'on' : ''}"></i>`).join('')}</span>`;
export function tela({ e, ui, hoje }) {
  const dia = ui.dia, p = registros(e, dia), l = sessoes(e, dia), a = agua(e, dia), mes = [mesDe(dia), e.config.inicio].sort().pop(), r = resumoMes(e, mes), m = mesDe(dia);
  const feitoEm = t => `<span class="feito">${ic('ok')}${t}</span>`, d = deISO(dia), fimMes = iso(new Date(+mes.slice(0, 4), +mes.slice(5), 0, 12));
  const atraso = dia === hoje ? difDia(e.ultimoBackup || e.criado || hoje, hoje) : 0;
  const ini = segunda(m + '-01'), total = Math.ceil((difDia(ini, somaMes(m, 1) + '-01')) / 7) * 7;
  return `<section class="dia-topo"><h1>${cap(diaSemana(dia))}, ${d.getDate()} ${nomeMes(m).slice(0, 3)}</h1><p class="fala">${fala(p, l, a, dia, hoje, e.plano.horasOk)}</p><button class="aj" data-a="ir" data-v="ajustes" aria-label="Ajustes">${ic('aj')}</button></section>
${dia !== hoje ? `<button class="faixa" data-a="dia" data-v="${hoje}">Voltar para hoje</button>` : ''}
<section class="r dinheiro"><button class="info" data-a="ir" data-v="financas"><span class="n">Dinheiro</span><span class="v ${r.resta < 0 ? 'neg' : ''}" style="--n:${fmt(r.resta).length}">${fmt(r.resta)}</span><span class="s">${r.resta < 0 ? 'acima do limite de' : 'livres até'} ${r.resta < 0 ? nomeMes(mes) : `${fimMes.slice(8)} de ${nomeMes(mes)}`}</span></button>${p.gasto ? feitoEm('Registrado') : dia <= hoje ? `<button class="b" data-a="semGasto">Não gastei hoje</button>` : ''}</section>
<section class="r agua"><button class="info" data-a="${dia <= hoje ? 'agua' : 'ir'}" data-v="${dia <= hoje ? dia : 'corpo'}"><span class="n">Água</span><span class="v">${litros(a.ml)}</span><span class="barra"><i style="width:${a.pct * 100}%"></i></span><span class="s">${a.ok ? `meta de ${litros(a.meta)} batida` : `de ${litros(a.meta)}`}</span></button>${dia <= hoje ? `<div class="pilha">${[250, 500].map(v => `<button class="b ${v === 250 ? '' : 'claro'}" data-a="beber" data-v="${v}" data-d="${dia}">+${v} ml</button>`).join('')}</div>` : ''}</section>
${l.map((s, i) => `<section class="r treino"><button class="info" data-a="sessao" data-v="${dia}" data-k="${s.chave}"><span class="n">${l.length > 1 ? `Treino ${i + 1} de ${l.length}` : 'Treino'}</span><span class="v">${s.titulo}</span><span class="s">${s.tipo === 'D' ? (dia < e.plano.inicio ? `o plano começa em ${diaCurto(e.plano.inicio)}` : 'recuperar também é treino') : esc(s.detalhe)}</span></button>${s.tipo === 'D' ? '' : s.feito ? `<button class="feito" data-a="feito" data-v="${dia}" data-k="${s.chave}" aria-label="Desmarcar ${s.titulo}">${ic('ok')}Feito</button>` : dia <= hoje ? `<button class="b" data-a="feito" data-v="${dia}" data-k="${s.chave}">Marcar feito</button>` : ''}</section>`).join('')}
${atraso >= 7 ? `<button class="faixa" data-a="backup">${e.ultimoBackup ? `Último backup há ${atraso} dias.` : 'Você ainda não fez backup.'} Fazer agora</button>` : ''}
<section class="mes"><header><h2>${cap(nomeMes(m))} de ${m.slice(0, 4)}</h2><div><button data-a="dia" data-v="${somaMes(m, -1)}-01" aria-label="Mês anterior">${ic('esq')}</button><button data-a="dia" data-v="${somaMes(m, 1)}-01" aria-label="Próximo mês">${ic('dir')}</button></div></header>
<div class="cal">${['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map(x => `<span>${x}</span>`).join('')}${Array.from({ length: total }, (_, i) => { const x = somaDia(ini, i); if (mesDe(x) !== m) return '<i></i>'; const q = registros(e, x), ss = sessoes(e, x), algo = x <= hoje && (q.gasto || agua(e, x).ml > 0 || ss.some(y => y.feito)); return `<button data-a="dia" data-v="${x}" class="${x === dia ? 'sel' : ''} ${x === hoje ? 'agora' : ''}" aria-label="${diaCurto(x)}, ${titulos(ss)}${algo && q.gasto && q.agua && q.treino ? ', completo' : ''}"><b>${+x.slice(8)}</b>${algo ? quadro(q) : ''}</button>`; }).join('')}</div><p class="s chave">Marcas de cada dia: gasto, meta de água e treino.</p></section>`;
}
export const boasVindas = () => `<section class="dia-topo"><h1>Folha do Dia</h1><p class="fala">Finanças, treino, peso e água no mesmo lugar.</p></section>
<section class="inicio"><p>Os dados ficam só neste aparelho.</p><button class="b" data-a="importar">Importar meus dados</button><button class="b claro" data-a="comecar">Começar do zero</button></section>`;
export const acoes = {
  dia: (d, c) => { c.ui.dia = d.v; c.render(); scrollTo({ top: 0 }); },
  semGasto: (d, c) => c.mudar(e => e.semGasto.push(c.ui.dia), 'Dia sem gasto registrado.'),
  feito: (d, c) => { const k = d.k || 'p', s = sessao(c.e, d.v, k), novo = !s.feito; if (c.rota === 'hoje') c.ui.dia = d.v; c.mudar(e => { guardarSessao(e, d.v, k, { ...bruto(e, d.v, k), tipo: s.tipo, ...(s.exercicios ? { exercicios: s.exercicios } : {}), ...(s.blocos ? { blocos: s.blocos, correr: s.correr, andar: s.andar } : {}), ...(s.ritmo ? { ritmo: s.ritmo } : {}), feito: novo }); }, novo ? `${s.titulo} feito.` : 'Treino desmarcado.'); }
};
