// Guarda tudo no aparelho (IndexedDB), com até 10 cópias diárias.
import { hojeISO } from './util.js';
import { planoPadrao } from './calc/treino.js';
import { nativo, pedir } from './nativo.js';
let bd;
const abrirBD = () => bd ??= new Promise((ok, erro) => {
  const r = indexedDB.open('folha-do-dia', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => { r.result.onclose = () => { bd = null; }; ok(r.result); }; r.onerror = () => { bd = null; erro(r.error); };
});
// O iOS pode derrubar a conexão com o app em segundo plano: nesse caso abre de novo e tenta mais uma vez.
const tx = async (modo, f) => {
  let t; try { t = (await abrirBD()).transaction('kv', modo); } catch { bd = null; t = (await abrirBD()).transaction('kv', modo); }
  return new Promise((ok, erro) => { const r = f(t.objectStore('kv')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => erro(t.error); });
};
const ler = nativo ? async k => JSON.parse(await pedir('ler', { chave: k }) ?? 'null') : k => tx('readonly', s => s.get(k));
const gravar = nativo ? (k, v) => pedir('gravar', { chave: k, texto: JSON.stringify(v) }) : (k, v) => tx('readwrite', s => s.put(v, k));

export const vazio = () => ({ v: 1, criado: hojeISO(), config: { pessoas: ['Eu'], inicio: hojeISO().slice(0, 7), salario: 0, transporte: 0, guardado: 0, decimo: 0, limiteNubank: 0, limiteCaixa: 0, fechaNubank: 1, venceNubank: 8, fechaCaixa: 20, venceCaixa: 1,
  pctGuardar: {}, extra: {}, pctCat: { 'Alimentação': .35, Transporte: .25, 'Lazer e livros': .2, Outros: .2, 'Pix no crédito': 0 } }, gastos: [], recebimentos: [], faturas: [], dividas: [],
  bingo: { meta: 0, casas: [] }, perfil: { altura: null, idade: null, fator: 1.4, deficit: 500, metaManual: null }, pesos: [], refeicoes: [], favoritos: [], treinos: {}, plano: planoPadrao(hojeISO()), semGasto: [], ultimoBackup: null });

const DATA = /^\d{4}-\d{2}-\d{2}$/, MES = /^\d{4}-\d{2}$/, n = Number.isFinite;
export function validar(o) { try { return conferir(o); } catch { return 'O arquivo tem um item vazio ou fora do formato.'; } }
const objeto = x => !!x && typeof x === 'object' && !Array.isArray(x);
function conferir(o) {
  if (!o || typeof o !== 'object' || o.v !== 1 || !o.config) return 'Este arquivo não é um backup do Folha do Dia.';
  for (const k of ['gastos', 'faturas', 'dividas', 'pesos', 'refeicoes', 'favoritos', 'semGasto']) if (!Array.isArray(o[k])) return `O arquivo está incompleto: falta a lista "${k}".`;
  if (!MES.test(o.config.inicio) || !n(o.config.salario) || !o.config.pctGuardar || !o.config.pctCat || !o.config.extra) return 'As configurações de finanças do arquivo estão incompletas.';
  if (!Array.isArray(o.bingo?.casas) || !o.perfil || !DATA.test(o.plano?.inicio) || !objeto(o.treinos) || !Object.entries(o.treinos).every(([k, t]) => DATA.test(k) && objeto(t))) return 'O arquivo está incompleto: faltam bingo, perfil ou treinos.';
  const ruim = o.gastos.findIndex(g => !DATA.test(g.data) || !n(g.valor)), rf = o.faturas.findIndex(f => !MES.test(f.mes) || !n(f.valor) || typeof f.desc !== 'string');
  if (ruim >= 0) return `O gasto ${ruim + 1} do arquivo tem data ou valor inválido.`;
  if (rf >= 0) return `A fatura ${rf + 1} do arquivo tem mês, descrição ou valor inválido.`;
  if (o.refeicoes.some(r => !DATA.test(r.data) || !n(r.kcal)) || o.pesos.some(p => !DATA.test(p.data) || !n(p.kg))) return 'Há refeição ou peso com data ou número inválido no arquivo.';
  if (o.dividas.some(d => typeof d.nome !== 'string' || !n(d.parcelas) || (d.tipo === 'faturas' ? !objeto(d.regra) : !MES.test(d.inicio) || !n(d.valor)))) return 'Há uma dívida incompleta no arquivo.';
  if (o.bingo.casas.some(x => !n(x.v)) || o.favoritos.some(x => typeof x.nome !== 'string' || !n(x.kcal))) return 'Há casa do bingo ou favorito inválido no arquivo.';
  if (o.recebimentos !== undefined && (!Array.isArray(o.recebimentos) || o.recebimentos.some(r => !DATA.test(r.data) || !n(r.valor) || typeof r.desc !== 'string'))) return 'Há recebimento com data, descrição ou valor inválido no arquivo.';
  return null;
}
export function completar(o) {
  const b = vazio();
  return { ...b, ...o, config: { ...b.config, ...o.config }, perfil: { ...b.perfil, ...o.perfil }, plano: { ...planoPadrao(o.plano.inicio), ...o.plano } };
}
export const guardado = () => ler('estado');
export async function abrir() { const e = await ler('estado'); navigator.storage?.persist?.().catch(() => {}); return e ? completar(e) : null; }
let fila = Promise.resolve(), ultimo = null;
export function salvar(e) {
  const copia = structuredClone(e);
  return fila = fila.catch(() => {}).then(async () => {
    const hoje = hojeISO(), antes = await ler('estado');
    if (antes && ultimo !== hoje) { const c = await copias(); if (c[0]?.dia !== hoje) await guardarCopia(antes, hoje); ultimo = hoje; }
    await gravar('estado', copia);
  });
}
export const copias = async () => await ler('copias') || [];
export async function guardarCopia(estado, dia = hojeISO(), motivo = 'Início do dia') { await gravar('copias', [{ dia, motivo, quando: Date.now(), estado }, ...await copias()].slice(0, 10)); }
