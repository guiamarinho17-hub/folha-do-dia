import { fmt, num, mesDe, nomeMes, diaSemana, somaMes, deISO, iso, segunda, somaDia, difDia, diaCurto, esc } from '../util.js';
import { resumoMes } from '../calc/financas.js'; import { sessao, TIPOS } from '../calc/treino.js'; import { diaKcal, registros } from '../calc/kcal.js';
import { ic } from '../ui.js';
const cap = t => t[0].toUpperCase() + t.slice(1);

function fala(p, s, dia, hoje, ok) {
  const quando = ok || s.horaMarcada ? ` às ${s.hora.replace(':00', 'h')}` : '', f = [!p.gasto && 'gasto', !p.refeicoes && 'refeições', !p.treino && 'treino'].filter(Boolean);
  if (dia > hoje) return s.tipo === 'D' ? 'Dia de descanso.' : `${s.titulo}${quando}.`;
  if (!f.length) return 'Todos os registros do dia estão feitos.';
  return `Falta registrar ${f.length > 1 ? f.slice(0, -1).join(', ') + ' e ' + f.at(-1) : f[0]}.`;
}
const quadro = q => `<span class="reg">${[q.gasto, q.refeicoes, q.treino].map(x => `<i class="${x ? 'on' : ''}"></i>`).join('')}</span>`;
export function tela({ e, ui, hoje }) {
  const dia = ui.dia, p = registros(e, dia), s = sessao(e, dia), k = diaKcal(e, dia), mes = [mesDe(dia), e.config.inicio].sort().pop(), r = resumoMes(e, mes), m = mesDe(dia);
  const feitoEm = t => `<span class="feito">${ic('ok')}${t}</span>`, d = deISO(dia), fimMes = iso(new Date(+mes.slice(0, 4), +mes.slice(5), 0, 12));
  const atraso = dia === hoje ? difDia(e.ultimoBackup || e.criado || hoje, hoje) : 0;
  const ini = segunda(m + '-01'), total = Math.ceil((difDia(ini, somaMes(m, 1) + '-01')) / 7) * 7;
  return `<section class="dia-topo"><h1>${cap(diaSemana(dia))}, ${d.getDate()} ${nomeMes(m).slice(0, 3)}</h1><p class="fala">${fala(p, s, dia, hoje, e.plano.horasOk)}</p><button class="aj" data-a="ir" data-v="ajustes" aria-label="Ajustes">${ic('aj')}</button></section>
${dia !== hoje ? `<button class="faixa" data-a="dia" data-v="${hoje}">Voltar para hoje</button>` : ''}
<section class="r dinheiro"><button class="info" data-a="ir" data-v="financas"><span class="n">Dinheiro</span><span class="v ${r.resta < 0 ? 'neg' : ''}" style="--n:${fmt(r.resta).length}">${fmt(r.resta)}</span><span class="s">${r.resta < 0 ? 'acima do limite de' : 'livres até'} ${r.resta < 0 ? nomeMes(mes) : `${fimMes.slice(8)} de ${nomeMes(mes)}`}</span></button>${p.gasto ? feitoEm('Registrado') : dia <= hoje ? `<button class="b" data-a="semGasto">Não gastei hoje</button>` : ''}</section>
<section class="r kcal"><button class="info" data-a="ir" data-v="kcal"><span class="n">Kcal</span>${k.meta === null ? '<span class="v">Sem meta</span><span class="s">informe peso, altura e idade</span>' : `<span class="v">${num(Math.abs(k.resta))}</span><span class="s">${k.resta >= 0 ? 'faltam, de' : 'acima de'} ${num(k.meta)}${k.refeicoes.length === 1 ? '<br>falta 1 refeição no registro' : ''}</span>`}</button>${k.meta === null ? '<button class="b" data-a="perfil">Preencher</button>' : `<div class="pilha">${p.refeicoes ? feitoEm('Registrado') : ''}<button class="b ${p.refeicoes ? 'claro' : ''}" data-a="refeicao">Lançar refeição</button></div>`}</section>
<section class="r treino"><button class="info" data-a="sessao" data-v="${dia}"><span class="n">Treino</span><span class="v">${s.titulo}</span><span class="s">${s.tipo === 'D' ? (dia < e.plano.inicio ? `o plano começa em ${diaCurto(e.plano.inicio)}` : 'recuperar também é treino') : esc(s.detalhe)}</span></button>${s.tipo === 'D' ? '' : s.feito ? `<button class="feito" data-a="feito" data-v="${dia}" aria-label="Desmarcar treino feito">${ic('ok')}Feito</button>` : dia <= hoje ? `<button class="b" data-a="feito" data-v="${dia}">Marcar feito</button>` : ''}</section>
${atraso >= 7 ? `<button class="faixa" data-a="backup">${e.ultimoBackup ? `Último backup há ${atraso} dias.` : 'Você ainda não fez backup.'} Fazer agora</button>` : ''}
<section class="mes"><header><h2>${cap(nomeMes(m))} de ${m.slice(0, 4)}</h2><div><button data-a="dia" data-v="${somaMes(m, -1)}-01" aria-label="Mês anterior">${ic('esq')}</button><button data-a="dia" data-v="${somaMes(m, 1)}-01" aria-label="Próximo mês">${ic('dir')}</button></div></header>
<div class="cal">${['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map(x => `<span>${x}</span>`).join('')}${Array.from({ length: total }, (_, i) => { const x = somaDia(ini, i); if (mesDe(x) !== m) return '<i></i>'; const q = registros(e, x), algo = x <= hoje && (q.gasto || q.refeicoes || sessao(e, x).feito); return `<button data-a="dia" data-v="${x}" class="${x === dia ? 'sel' : ''} ${x === hoje ? 'agora' : ''}" aria-label="${diaCurto(x)}, ${TIPOS[sessao(e, x).tipo]}${algo && q.gasto && q.refeicoes && q.treino ? ', completo' : ''}"><b>${+x.slice(8)}</b>${algo ? quadro(q) : ''}</button>`; }).join('')}</div><p class="s chave">Marcas de cada dia: gasto, refeições e treino.</p></section>`;
}
export const boasVindas = () => `<section class="dia-topo"><h1>Folha do Dia</h1><p class="fala">Finanças, treino e kcal no mesmo lugar.</p></section>
<section class="inicio"><p>Os dados ficam só neste aparelho.</p><button class="b" data-a="importar">Importar meus dados</button><button class="b claro" data-a="comecar">Começar do zero</button></section>`;
export const acoes = {
  dia: (d, c) => { c.ui.dia = d.v; c.render(); scrollTo({ top: 0 }); },
  semGasto: (d, c) => c.mudar(e => e.semGasto.push(c.ui.dia), 'Dia sem gasto registrado.'),
  feito: (d, c) => { const s = sessao(c.e, d.v), novo = !s.feito; if (c.rota === 'hoje') c.ui.dia = d.v; c.mudar(e => { e.treinos[d.v] = { ...e.treinos[d.v], tipo: s.tipo, ...(s.exercicios ? { exercicios: s.exercicios } : {}), ...(s.blocos ? { blocos: s.blocos, correr: s.correr, andar: s.andar } : {}), ...(s.ritmo ? { ritmo: s.ritmo } : {}), feito: novo }; }, novo ? `${s.titulo} feito.` : 'Treino desmarcado.'); }
};
