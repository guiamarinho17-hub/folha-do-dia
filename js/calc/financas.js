// Regras financeiras, as mesmas da planilha. Funções puras; valores em centavos, sem arredondar no meio.
import { somaMes, mesDe, difMes, uid } from '../util.js';

export const CATEGORIAS = ['Moto', 'Dívidas e parcelas', 'Alimentação', 'Transporte', 'Lazer e livros', 'Pix no crédito', 'Outros'];
export const FORMAS = ['Pix / débito', 'Dinheiro', 'Cartão Nubank', 'Cartão Caixa'];
const soma = (lista, f = x => x.valor) => lista.reduce((t, x) => t + f(x), 0);

export function mesQuePesa(data, forma, cfg) {
  const mes = mesDe(data), dia = Number(data.slice(8, 10));
  if (forma === 'Cartão Nubank') return somaMes(mes, dia >= cfg.fechaNubank ? 1 : 0);
  if (forma === 'Cartão Caixa') return somaMes(mes, dia >= cfg.fechaCaixa ? 2 : 1);
  return mes;
}
const herdado = (tabela, mes) => {
  const k = Object.keys(tabela).filter(m => m <= mes).sort().pop();
  return k ? tabela[k] : 0;
};
export const pctGuardar = (cfg, mes) => herdado(cfg.pctGuardar, mes);

// Só entra na conta o que já foi recebido; o previsto aparece como "a receber".
// Antes do início do controle, vale para o primeiro mês, que é o que a tela Hoje mostra.
export const mesDoRecebimento = (data, cfg) => [mesDe(data), cfg.inicio].sort().pop();
const recebidos = (e, destino, mes) => soma((e.recebimentos || []).filter(r => r.recebido && r.destino === destino && mesDoRecebimento(r.data, e.config) === mes));
function mesIsolado(e, mes) {
  const c = e.config, fat = e.faturas.filter(f => f.mes === mes), de = (o, q) => soma(fat.filter(f => (!o || f.origem === o) && (!q || f.quem === q)));
  const gastosMes = e.gastos.filter(g => mesQuePesa(g.data, g.forma, c) === mes);
  const salario = c.salario + c.transporte + (c.salarioExtra?.[mes] || 0), contas = de(null, 'Eu'), desconto = c.desconto?.[mes] || 0, sobra = salario - contas - desconto;
  const pct = pctGuardar(c, mes), guardar = Math.max(0, sobra) * pct, paraGastar = recebidos(e, 'limite', mes), limite = sobra - guardar + paraGastar, gasto = soma(gastosMes);
  const outros = c.pessoas.filter(q => q !== 'Eu').map(q => ({ quem: q, nubank: de('Nubank', q), caixa: de('Caixa', q), total: de(null, q) }));
  const categorias = Object.entries(c.pctCat).map(([nome, p]) => {
    const lim = limite * p, g = soma(gastosMes.filter(x => x.cat === nome));
    return { nome, pct: p, limite: lim, gasto: g, sobra: lim - g, usado: lim <= 0 ? (g > 0 ? 1 : 0) : g / lim };
  });
  return { mes, salario, outros, nubank: de('Nubank'), nubankMeu: de('Nubank', 'Eu'), caixa: de('Caixa'), caixaMeu: de('Caixa', 'Eu'), moto: de('Financiamento moto'),
    contas, desconto, sobra, pct, guardar, limite, gasto, resta: limite - gasto, extra: c.extra[mes] || 0, paraGastar, paraReserva: recebidos(e, 'reserva', mes), aReceber: soma((e.recebimentos || []).filter(r => !r.recebido && mesDoRecebimento(r.data, c) === mes)), categorias };
}
export function resumoMes(e, mes) {
  const c = e.config;
  let r = mesIsolado(e, mes);
  if (mes < c.inicio) return { ...r, reservaIni: 0, reservaFim: 0 };
  let ini = c.guardado + c.decimo;
  for (let m = c.inicio; ; m = somaMes(m, 1)) {
    r = mesIsolado(e, m);
    const fim = ini + r.guardar + r.extra + r.paraReserva + Math.min(0, r.resta);
    if (m === mes) return { ...r, reservaIni: ini, reservaFim: fim };
    ini = fim;
  }
}
export function cartao(e, nome, hoje) {
  const c = e.config, vence = c['vence' + nome], limite = c['limite' + nome];
  // Parte de outra pessoa marcada como recebida continua ocupando o limite até a fatura vencer.
  const corte = somaMes(mesDe(hoje), Number(hoje.slice(8, 10)) >= vence ? 1 : 0);
  const usado = soma(e.faturas.filter(f => f.origem === nome && f.mes >= corte && !(f.paga && f.quem === 'Eu')))
    + soma(e.gastos.filter(g => g.forma === 'Cartão ' + nome && mesQuePesa(g.data, g.forma, c) >= corte));
  return { nome, usado, limite, livre: limite - usado, pct: limite <= 0 ? 0 : usado / limite };
}
const casa = (r, f) => (!r.origem || f.origem === r.origem) && (!r.prefixo || f.desc.startsWith(r.prefixo)) && (!r.quem || f.quem === r.quem) && (!r.compra || f.compra === r.compra);
export function dividas(e, hoje) {
  const comDona = new Set(e.dividas.map(d => d.regra?.compra).filter(Boolean)); // parcela nova já tem a própria dívida
  return e.dividas.map(d => {
    if (d.tipo === 'faturas') {
      const l = e.faturas.filter(f => casa(d.regra, f) && (d.regra.compra || !comDona.has(f.compra)));
      return { ...d, pagas: Math.min(d.parcelas, d.pagas + l.filter(f => f.paga).length), falta: soma(l.filter(f => !f.paga)), termina: l.map(f => f.mes).sort().pop() || '' };
    }
    const pagas = d.tipo === 'automatica' ? Math.min(d.parcelas, Math.max(0, difMes(d.inicio, mesDe(hoje)) + 1)) : d.pagas;
    return { ...d, pagas, falta: Math.max(0, d.parcelas - pagas) * d.valor, termina: somaMes(d.inicio, d.parcelas - 1) };
  });
}
export const euDevo = (e, hoje) => soma(dividas(e, hoje).filter(d => d.quem === 'Eu'), d => d.falta);
export const deve = (e, quem, hoje) => soma(e.faturas.filter(f => f.quem === quem && !f.paga)) + soma(dividas(e, hoje).filter(d => d.quem === quem && d.tipo !== 'faturas'), d => d.falta);
export function tiposDeGasto(e, de, ate) {
  const dentro = m => m >= de && m <= ate;
  return CATEGORIAS.map(cat => ({ cat, valor: soma(e.faturas.filter(f => f.cat === cat && f.quem === 'Eu' && dentro(f.mes)))
    + soma(e.gastos.filter(g => g.cat === cat && dentro(mesQuePesa(g.data, g.forma, e.config)))) }));
}
export function criarParcelas({ parcelas = 1, mes, desc, ...resto }) {
  const compra = uid();
  return Array.from({ length: parcelas }, (_, i) => ({ ...resto, id: uid(), compra, mes: somaMes(mes, i), paga: false,
    tipo: parcelas > 1 ? 'Parcela' : 'Variável', desc: parcelas > 1 ? `${desc} - Parcela ${i + 1}/${parcelas}` : desc }));
}
export const bingo = b => {
  const guardado = soma(b.casas.filter(c => c.ok), c => c.v);
  return { meta: b.meta, guardado, falta: b.meta - guardado, pct: b.meta ? guardado / b.meta : 0, media: b.meta / 12 };
};
