// Backup, importação e Excel (.xlsx escrito aqui mesmo, sem biblioteca).
import { hojeISO, somaMes, mesCurto } from './util.js';
import { resumoMes, dividas, mesQuePesa } from './calc/financas.js';
import { sessoes } from './calc/treino.js';
import { nativo, pedir, emBase64 } from './nativo.js';

export async function entregar(blob, nome) {
  if (nativo) return pedir('compartilhar', { nome, dados: await emBase64(blob) });
  const arq = new File([blob], nome, { type: blob.type });
  if (navigator.canShare?.({ files: [arq] }) && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ files: [arq] }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
  return true;
}
export const backup = e => entregar(new Blob([JSON.stringify(e)], { type: 'application/json' }), `folha-do-dia-${hojeISO()}.json`);

const x = t => String(t ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const col = i => i < 26 ? String.fromCharCode(65 + i) : col(Math.floor(i / 26) - 1) + col(i % 26);
const R = v => ({ s: 2, v: v / 100 }), P = v => ({ s: 3, v }), D = v => v ? { s: 4, v: Math.round((Date.UTC(+v.slice(0, 4), +v.slice(5, 7) - 1, +(v.slice(8, 10) || 1)) - Date.UTC(1899, 11, 30)) / 864e5) } : '';
const cel = (v, r, c, cab) => { const ref = col(c) + r; if (cab) return `<c r="${ref}" s="1" t="inlineStr"><is><t>${x(v)}</t></is></c>`; if (v && typeof v === 'object') return `<c r="${ref}" s="${v.s}"><v>${v.v}</v></c>`; if (typeof v === 'number') return `<c r="${ref}"><v>${v}</v></c>`; return v === '' || v == null ? '' : `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`; };
export function planilhas(e) {
  const c = e.config, ultimo = [somaMes(c.inicio, 5), ...e.faturas.filter(f => f.origem !== 'Financiamento moto').map(f => f.mes), ...e.gastos.map(g => mesQuePesa(g.data, g.forma, c)), ...(e.recebimentos || []).map(r => r.data.slice(0, 7))].sort().pop(), ms = [];
  for (let m = c.inicio; m <= ultimo; m = somaMes(m, 1)) ms.push(resumoMes(e, m));
  const L = (t, k, f = R) => [t, ...ms.map(r => f(r[k]))];
  return [
    ['Mês a mês', ['Por mês', ...ms.map(r => mesCurto(r.mes))], [L('Salário', 'salario'), L('Fatura Nubank (total)', 'nubank'), L('Nubank (sua parte)', 'nubankMeu'), L('Fatura Caixa (total)', 'caixa'), L('Caixa (sua parte)', 'caixaMeu'), L('Financiamento da moto', 'moto'), ...c.pessoas.filter(q => q !== 'Eu').map((q, i) => [`${q} te paga`, ...ms.map(r => R(r.outros[i].total))]), L('Contas do mês (sua parte)', 'contas'), L('Desconto do mês', 'desconto'), L('Sobra', 'sobra'), L('% para guardar', 'pct', P), L('Guardar', 'guardar'), L('Limite', 'limite'), L('Gastos novos', 'gasto'), L('Ainda pode gastar', 'resta'), L('Entrada extra', 'extra'), L('Recebido para gastar', 'paraGastar'), L('Recebido para a reserva', 'paraReserva'), L('A receber', 'aReceber'), L('Reserva no início', 'reservaIni'), L('Reserva no fim', 'reservaFim')]],
    ['Gastos', ['Data', 'Descrição', 'Categoria', 'Forma de pagamento', 'Valor', 'Mês que pesa'], e.gastos.map(g => [D(g.data), g.desc, g.cat, g.forma, R(g.valor), mesCurto(mesQuePesa(g.data, g.forma, c))])],
    ['Recebimentos', ['Data', 'Descrição', 'Valor', 'Vai para', 'Recebido'], (e.recebimentos || []).map(r => [D(r.data), r.desc, R(r.valor), r.destino === 'limite' ? 'Gastar no mês' : 'Reserva', r.recebido ? 'Sim' : 'Não'])],
    ['Faturas', ['Mês da fatura', 'Origem', 'Data', 'Descrição', 'Categoria', 'Tipo', 'Quem paga', 'Valor', 'Paga'], [...e.faturas].sort((a, b) => a.mes.localeCompare(b.mes)).map(f => [mesCurto(f.mes), f.origem, D(f.data), f.desc, f.cat, f.tipo, f.quem, R(f.valor), f.paga ? 'Sim' : 'Não'])],
    ['Dívidas', ['Dívida', 'Quem paga', 'Pagas', 'Parcelas', 'Falta pagar', 'Termina em'], dividas(e, hojeISO()).map(d => [d.nome, d.quem, d.pagas, d.parcelas, R(d.falta), d.termina ? mesCurto(d.termina) : ''])],
    ['Bingo', ['Casa', 'Valor', 'Guardado'], e.bingo.casas.map((b, i) => [i + 1, R(b.v), b.ok ? 'Sim' : 'Não'])],
    ['Treinos', ['Data', 'Treino', 'Feito', 'Detalhe', 'Distância (km)', 'Tempo (min)', 'Exercícios', 'Nota'], Object.keys(e.treinos).sort().flatMap(d => sessoes(e, d)).filter(s => s.tipo !== 'D').map(s => [D(s.data), s.titulo, s.feito ? 'Sim' : 'Não', s.detalhe, s.dist || '', s.tempo || '', (s.exercicios || []).map(k => `${k.nome}: ${k.series} x ${k.reps}${k.carga ? `, ${k.carga} kg` : ''}`).join('; '), s.nota])],
    ['Água', ['Data', 'Litros'], Object.keys(e.agua || {}).sort().map(d => [D(d), e.agua[d] / 1000])],
    ...(e.refeicoes.length ? [['Refeições', ['Data', 'Hora', 'Refeição', 'Kcal'], [...e.refeicoes].sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora)).map(r => [D(r.data), r.hora, r.nome, r.kcal])]] : []),
    ['Pesos', ['Data', 'Peso (kg)'], [...e.pesos].sort((a, b) => a.data.localeCompare(b.data)).map(p => [D(p.data), p.kg])]];
}
export function gerarXlsx(abas) {
  const ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"', cab = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', od = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', arqs = [];
  abas.forEach(([, topo, linhas], i) => {
    const larg = topo.map((t, c) => Math.min(60, Math.max(String(t).length + 4, ...linhas.map(l => typeof l[c] === 'string' ? l[c].length + 2 : 13))));
    arqs.push([`xl/worksheets/sheet${i + 1}.xml`, `${cab}<worksheet ${ns}><sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${larg.map((w, c) => `<col min="${c + 1}" max="${c + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${[topo, ...linhas].map((l, r) => `<row r="${r + 1}">${l.map((v, c) => cel(v, r + 1, c, r === 0)).join('')}</row>`).join('')}</sheetData><autoFilter ref="A1:${col(topo.length - 1)}${linhas.length + 1}"/></worksheet>`]);
  });
  arqs.push(['[Content_Types].xml', `${cab}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${abas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${cab}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${od}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${cab}<workbook ${ns} xmlns:r="${od}"><sheets>${abas.map(([n], i) => `<sheet name="${x(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${cab}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${abas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${od}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${abas.length + 1}" Type="${od}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `${cab}<styleSheet ${ns}><numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;R$&quot;\\ #,##0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0F56AD"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="5"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="164" applyNumberFormat="1"/><xf numFmtId="10" applyNumberFormat="1"/><xf numFmtId="14" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`]);
  return zip(arqs.reverse());
}
const T = Uint32Array.from({ length: 256 }, (_, i) => { for (let k = 0; k < 8; k++) i = i & 1 ? 0xedb88320 ^ (i >>> 1) : i >>> 1; return i; });
const crc = b => { let c = ~0; for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; };
function zip(arqs) {
  const te = new TextEncoder(), partes = [], dir = []; let pos = 0;
  const cabe = (sig, campos) => { const d = new DataView(new ArrayBuffer(4 + campos.reduce((t, [w]) => t + w, 0))); d.setUint32(0, sig, true); let o = 4; for (const [w, v] of campos) { w === 2 ? d.setUint16(o, v, true) : d.setUint32(o, v, true); o += w; } return new Uint8Array(d.buffer); };
  for (const [nome, texto] of arqs) {
    const n = te.encode(nome), b = te.encode(texto), meio = [[2, 20], [2, 0x800], [2, 0], [2, 0], [2, 0x5c21], [4, crc(b)], [4, b.length], [4, b.length], [2, n.length], [2, 0]];
    const h = cabe(0x04034b50, meio); partes.push(h, n, b); dir.push(cabe(0x02014b50, [[2, 20], ...meio, [2, 0], [2, 0], [2, 0], [4, 0], [4, pos]]), n); pos += h.length + n.length + b.length;
  }
  const td = dir.reduce((t, p) => t + p.length, 0);
  return new Blob([...partes, ...dir, cabe(0x06054b50, [[2, 0], [2, 0], [2, arqs.length], [2, arqs.length], [4, td], [4, pos], [2, 0]])], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
export const excel = e => entregar(gerarXlsx(planilhas(e)), `folha-do-dia-${hojeISO()}.xlsx`);
