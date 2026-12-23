import { hojeISO, mesDe, segunda, esc } from './util.js';
import * as dados from './dados.js';
import { pintura } from './calc/kcal.js';
import { ic } from './ui.js';
import * as hojeT from './telas/hoje.js'; import * as fin from './telas/financas.js'; import * as tre from './telas/treino.js';
import * as kc from './telas/kcal.js'; import * as aj from './telas/ajustes.js'; import * as form from './telas/lancar.js';

const $ = s => document.querySelector(s), telas = { hoje: hojeT, financas: fin, treino: tre, kcal: kc, ajustes: aj };
let estado = null, falhou = false, vez = 0;
export const ctx = { get e() { return estado; }, get hoje() { return hojeISO(); }, ui: { dia: hojeISO(), mes: '', parte: 'resumo', quem: '', cat: '', orig: '', busca: '', todos: false, novas: [], pend: null }, mudar, folha, fechar, render, avisar, ir, trocar, rota: 'hoje' };
const acoes = { ...hojeT.acoes, ...fin.acoes, ...tre.acoes, ...kc.acoes, ...aj.acoes, ...form.acoes, ir: d => ir(d.v), fechar, tentar: () => location.reload() };

function abas() {
  const t = [['hoje', 'Hoje', 'hoje'], ['financas', 'Finanças', 'din'], null, ['treino', 'Treino', 'tre'], ['kcal', 'Kcal', 'kc']];
  $('#abas').innerHTML = t.map(x => x ? `<button data-a="ir" data-v="${x[0]}" ${ctx.rota === x[0] ? 'aria-current="page"' : ''}>${ic(x[2])}${x[1]}</button>` : `<button class="mais" data-a="lancar" aria-label="Lançar">${ic('mais')}</button>`).join('');
}
function render() {
  if (!estado) { $('#tela').innerHTML = falhou ? '<section class="inicio"><h1>Não consegui abrir seus dados</h1><p>Eles continuam guardados neste aparelho. Nada foi apagado.</p><button class="b" data-a="tentar">Tentar de novo</button></section>' : hojeT.boasVindas(); document.body.dataset.rota = 'inicio'; $('#abas').hidden = true; return; }
  $('#abas').hidden = false; document.body.dataset.rota = ctx.rota;
  const { pend, dia } = ctx.ui, p = pend && ctx.rota === 'hoje' ? pintura(estado, dia) : null; // a pintura nova espera a tela Hoje
  ctx.ui.novas = p && pend.dia === dia ? pend.partes.filter(k => p[k]) : [];
  $('#tela').innerHTML = telas[ctx.rota].tela(ctx); abas();
  if (p) { ctx.ui.pend = null; if (ctx.ui.novas.length) scrollTo({ top: 0 }); }
}
function ir(rota) { ctx.rota = rota; if (rota === 'hoje') ctx.ui.dia = ctx.hoje; render(); scrollTo(0, 0); }
function fechar() { $('#folha').close(); }
async function gravar() { try { await dados.salvar(estado); return true; } catch (e) { avisar('Não foi possível salvar no iPhone. Faça um backup em Ajustes e tente de novo.', null, 9000); return false; } }
function mudar(f, msg) {
  const minha = ++vez; $('#aviso').classList.remove('on'); // um Desfazer antigo não pode levar junto a mudança nova
  const antes = structuredClone(estado), dia = ['hoje', 'kcal'].includes(ctx.rota) ? ctx.ui.dia : ctx.hoje, pa = pintura(antes, dia);
  f(estado);
  const pd = pintura(estado, dia), partes = Object.keys(pd).filter(k => pd[k] && !pa[k]);
  if (partes.length) ctx.ui.pend = { dia, partes: [...new Set([...(ctx.ui.pend?.dia === dia ? ctx.ui.pend.partes : []), ...partes])] };
  render();
  gravar().then(ok => ok && msg && minha === vez && avisar(msg, ['Desfazer', () => { estado = antes; ctx.ui.pend = null; render(); gravar(); }]));
}
async function trocar(novo) {
  vez++; $('#aviso').classList.remove('on');
  const atual = estado || await dados.guardado(); if (atual) await dados.guardarCopia(atual, hojeISO(), 'Antes de importar');
  estado = novo; ctx.ui.sem = ''; ctx.ui.mes = ''; ir('hoje'); return gravar();
}

let relogio;
function avisar(texto, botao, ms = 6000) {
  const a = $('#aviso'); clearTimeout(relogio); a.innerHTML = `<span>${esc(texto)}</span>${botao ? `<button>${botao[0]}</button>` : ''}`; a.classList.add('on');
  if (botao) a.querySelector('button').onclick = () => { a.classList.remove('on'); botao[1](); };
  relogio = setTimeout(() => a.classList.remove('on'), ms);
}
// Folha de lançamento: "enviar" devolve um texto de erro ou nada quando deu certo.
function folha(titulo, html, enviar) {
  const d = $('#folha');
  d.innerHTML = `<form novalidate><header><h2 id="folha-t">${titulo}</h2><button type="button" class="fecha" data-a="fechar" aria-label="Fechar">${ic('x')}</button></header><div class="corpo">${html}</div><p class="erro" role="alert" hidden></p></form>`;
  const f = d.querySelector('form'); f.querySelector('.acoes')?.prepend(f.querySelector('.erro'));
  f.onsubmit = ev => {
    ev.preventDefault(); if (!enviar) return;
    const erro = enviar(Object.fromEntries(new FormData(f)), f), p = f.querySelector('.erro');
    if (erro) { p.textContent = erro; p.hidden = false; p.scrollIntoView({ block: 'nearest' }); } else d.close();
  };
  if (!d.open) d.showModal(); d.scrollTop = 0; return f;
}
$('#folha').addEventListener('click', ev => { if (ev.target.id === 'folha') fechar(); });
document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (b && acoes[b.dataset.a]) acoes[b.dataset.a](b.dataset, ctx, b); });
document.addEventListener('input', ev => { const b = ev.target.closest('[data-i]'); if (b) acoes[b.dataset.i](b.dataset, ctx, b); });
let diaVisto = hojeISO();
function virada() {
  if (document.hidden || diaVisto === hojeISO() || $('#folha').open) return;
  if (ctx.ui.dia === diaVisto) ctx.ui.dia = hojeISO();
  if (ctx.ui.mes === mesDe(diaVisto)) ctx.ui.mes = '';
  if (ctx.ui.sem === segunda(diaVisto)) ctx.ui.sem = '';
  diaVisto = hojeISO(); render();
}
document.addEventListener('visibilitychange', virada); $('#folha').addEventListener('close', virada); setInterval(virada, 60000);
try { estado = await dados.abrir(); } catch { falhou = true; }
render();
if ('serviceWorker' in navigator) {
  const tinha = !!navigator.serviceWorker.controller, r = await navigator.serviceWorker.register('sw.js').catch(() => null);
  r?.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => { if (w.state === 'activated' && tinha) avisar('Versão nova instalada.', ['Atualizar', () => location.reload()], 12000); }); });
}
