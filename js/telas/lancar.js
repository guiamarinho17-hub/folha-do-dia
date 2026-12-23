import { lerValor, lerNumero, uid, mesDe, somaMes, mesCurto, esc } from '../util.js';
import { CATEGORIAS, FORMAS, criarParcelas, mesQuePesa, mesDoRecebimento } from '../calc/financas.js';
import { ic, dinheiro, campo, lista, marca, salvarBtn } from '../ui.js';
const DATA = /^\d{4}-\d{2}-\d{2}$/, hora = () => new Date().toTimeString().slice(0, 5);
const diaPadrao = c => c.rota === 'hoje' || c.rota === 'kcal' ? [c.ui.dia, c.hoje].sort()[0] : c.hoje;

function gasto(c, o) {
  const pesa = v => { const m = DATA.test(v.data) ? mesQuePesa(v.data, v.forma, c.e.config) : ''; return m ? `Pesa no limite de ${mesCurto(m)}.` : ''; }, d = o || { data: diaPadrao(c), forma: 'Pix / débito', cat: 'Alimentação' };
  const f = c.folha(o ? 'Editar gasto' : 'Novo gasto', dinheiro('valor', 'Valor', o?.valor, 'class="grande"') + campo('desc', 'Descrição', o?.desc || '', 'maxlength="80"') + lista('cat', 'Categoria', CATEGORIAS, d.cat) + lista('forma', 'Forma de pagamento', FORMAS, d.forma) + campo('data', 'Data', d.data, 'type="date"') + `<p class="s pesa">${pesa(d)}</p>` + salvarBtn('Salvar gasto', o ? `<button type="button" class="perigo" data-a="apagarGasto" data-id="${o.id}">Apagar gasto</button>` : ''), x => {
    const valor = lerValor(x.valor); if (!(valor > 0)) return 'Informe o valor, como 25,90.'; if (!DATA.test(x.data)) return 'Escolha a data do gasto.';
    c.mudar(e => { const n = { id: o?.id || uid(), data: x.data, desc: x.desc.trim(), cat: x.cat, forma: x.forma, valor }; o ? e.gastos[e.gastos.findIndex(y => y.id === o.id)] = n : e.gastos.push(n); }, o ? 'Gasto alterado.' : 'Gasto lançado.');
  });
  f.addEventListener('input', () => { f.querySelector('.pesa').textContent = pesa(Object.fromEntries(new FormData(f))); });
}
const DESTINOS = [['reserva', 'Reserva'], ['limite', 'Gastar no mês']];
function recebimento(c, o) {
  const d = o || { data: diaPadrao(c), destino: 'reserva', recebido: true };
  const efeito = v => { if (!DATA.test(v.data)) return ''; const m = mesCurto(mesDoRecebimento(v.data, c.e.config)); return !v.recebido ? `Fica como "a receber" em ${m} e só entra na conta quando você marcar como recebido.` : v.destino === 'limite' ? `Aumenta o que você pode gastar em ${m}.` : `Entra na reserva em ${m}. Não muda o que você pode gastar.`; };
  const f = c.folha(o ? 'Editar recebimento' : 'Novo recebimento', dinheiro('valor', 'Valor', o?.valor, 'class="grande"') + campo('desc', 'Descrição', o?.desc || '', 'maxlength="80" placeholder="Venda, extra, presente"') + campo('data', 'Data', d.data, 'type="date"') + lista('destino', 'Vai para', DESTINOS, d.destino) + marca('recebido', 'Já recebi', d.recebido) + `<p class="s efeito">${efeito(d)}</p>` + salvarBtn('Salvar recebimento', o ? `<button type="button" class="perigo" data-a="apagarRecebimento" data-id="${o.id}">Apagar recebimento</button>` : ''), x => {
    const valor = lerValor(x.valor); if (!(valor > 0)) return 'Informe o valor, como 150,00.'; if (!x.desc.trim()) return 'Escreva de onde vem o valor.'; if (!DATA.test(x.data)) return 'Escolha a data.'; if (x.recebido && x.data > c.hoje) return 'A data é futura. Desmarque "Já recebi".';
    c.mudar(e => { const n = { id: o?.id || uid(), data: x.data, desc: x.desc.trim(), valor, destino: x.destino, recebido: !!x.recebido }; o ? e.recebimentos[e.recebimentos.findIndex(y => y.id === o.id)] = n : e.recebimentos.push(n); }, o ? 'Recebimento alterado.' : x.recebido ? 'Recebimento lançado.' : 'Lançado como a receber.');
  });
  f.addEventListener('input', ev => { if (ev.target.name === 'data') f.recebido.checked = f.data.value <= c.hoje; f.querySelector('.efeito').textContent = efeito(Object.fromEntries(new FormData(f))); });
}
function compra(c, o) {
  const origens = [...new Set(['Nubank', 'Caixa', ...c.e.faturas.map(x => x.origem), 'Outra conta'])], varias = o?.compra && c.e.faturas.filter(x => x.compra === o.compra).length > 1;
  const mesPadrao = (data, origem) => DATA.test(data) && ['Nubank', 'Caixa'].includes(origem) ? mesQuePesa(data, 'Cartão ' + origem, c.e.config) : somaMes(mesDe(DATA.test(data) ? data : c.hoje), 1);
  const f = c.folha(o ? 'Editar fatura' : 'Compra ou conta', dinheiro('valor', o ? 'Valor' : 'Valor de cada parcela', o?.valor, 'class="grande"') + campo('desc', 'Descrição', o?.desc || '', 'maxlength="80"') + (o ? '' : campo('parcelas', 'Número de parcelas', 1, 'inputmode="numeric"')) + campo('mes', o ? 'Mês da fatura' : 'Mês da primeira fatura', o?.mes || mesPadrao(diaPadrao(c), 'Nubank'), 'type="month"') + lista('origem', 'Origem', origens, o?.origem || 'Nubank') + lista('quem', 'Quem paga', c.e.config.pessoas, o?.quem || 'Eu') + lista('cat', 'Categoria', CATEGORIAS, o?.cat || 'Outros') + campo('data', 'Data da compra', o ? o.data : diaPadrao(c), 'type="date"') + (o ? marca('paga', o.quem === 'Eu' ? 'Já paguei' : 'Já recebi', o.paga) : '')
    + salvarBtn(o ? 'Salvar' : 'Lançar compra', o ? `<button type="button" class="perigo" data-a="apagarFatura" data-id="${o.id}">Apagar só esta</button>${varias ? `<button type="button" class="perigo" data-a="apagarCompra" data-id="${o.compra}">Apagar todas as parcelas</button>` : ''}` : ''), x => {
    const valor = lerValor(x.valor), n = o ? 1 : lerNumero(x.parcelas); if (!(valor > 0)) return 'Informe o valor, como 45,90.'; if (!x.desc.trim()) return 'Escreva uma descrição.'; if (!Number.isInteger(n) || n < 1 || n > 120) return 'O número de parcelas vai de 1 a 120.'; if (!/^\d{4}-\d{2}$/.test(x.mes)) return 'Escolha o mês da fatura.';
    const base = { mes: x.mes, origem: x.origem, data: x.data || '', desc: x.desc.trim(), cat: x.cat, quem: x.quem, valor };
    c.mudar(e => { if (o) { const i = e.faturas.findIndex(y => y.id === o.id); e.faturas[i] = { ...o, ...base, paga: !!x.paga }; return; }
      const p = criarParcelas({ ...base, parcelas: n }); e.faturas.push(...p); if (n > 1) e.dividas.push({ id: uid(), nome: base.desc, quem: base.quem, tipo: 'faturas', pagas: 0, parcelas: n, regra: { compra: p[0].compra } }); }, o ? 'Fatura alterada.' : n > 1 ? `${n} parcelas lançadas.` : 'Compra lançada.');
  });
  let mexeu = !!o; f.addEventListener('input', ev => { if (ev.target.name === 'mes') mexeu = true; else if (!mexeu && ['data', 'origem'].includes(ev.target.name)) f.mes.value = mesPadrao(f.data.value, f.origem.value); });
}
function peso(c, o) {
  c.folha(o ? 'Editar peso' : 'Registrar peso', campo('kg', 'Peso em kg', o ? String(o.kg).replace('.', ',') : '', 'inputmode="decimal" placeholder="0,0" class="grande"') + campo('data', 'Data', o?.data || c.hoje, 'type="date"') + '<p class="s">Pese no mesmo dia da semana, de manhã, para comparar.</p>' + salvarBtn('Salvar peso', o ? `<button type="button" class="perigo" data-a="apagarPeso" data-v="${o.data}">Apagar peso</button>` : ''), x => {
    const kg = lerNumero(x.kg); if (!(kg >= 30 && kg <= 300)) return 'Informe um peso entre 30 e 300 kg.'; if (!DATA.test(x.data)) return 'Escolha a data.';
    c.mudar(e => { e.pesos = e.pesos.filter(p => p.data !== x.data && p.data !== o?.data); e.pesos.push({ data: x.data, kg }); }, 'Peso registrado.');
  });
}
export const acoes = {
  lancar: (d, c) => c.folha('Lançar', `<div class="opcoes">${[['gasto', 'din', 'Gasto', 'Pix, dinheiro ou cartão'], ['recebimento', 'arq', 'Recebimento', 'Extra, venda ou valor a receber'], ['compra', 'cart', 'Compra ou conta', 'Vai para a fatura, com ou sem parcelas'], ['refeicao', 'kc', 'Refeição', 'Kcal do dia'], ['treinoHoje', 'tre', 'Treino', 'Cargas, distância e feito'], ['peso', 'peso', 'Peso', 'Uma vez por semana']].map(([a, i, t, s]) => `<button type="button" data-a="${a}" class="op-${a}">${ic(i)}<span><b>${t}</b><small>${s}</small></span></button>`).join('')}</div>`),
  recebimento: (d, c) => recebimento(c), editarRecebimento: (d, c) => recebimento(c, c.e.recebimentos.find(x => x.id === d.id)),
  apagarRecebimento: (d, c) => { c.fechar(); c.mudar(e => { e.recebimentos = e.recebimentos.filter(x => x.id !== d.id); }, 'Recebimento apagado.'); },
  gasto: (d, c) => gasto(c), compra: (d, c) => compra(c), peso: (d, c) => peso(c),
  editarGasto: (d, c) => gasto(c, c.e.gastos.find(x => x.id === d.id)), editarFatura: (d, c) => compra(c, c.e.faturas.find(x => x.id === d.id)), editarPeso: (d, c) => peso(c, c.e.pesos.find(x => x.data === d.v)),
  apagarGasto: (d, c) => { c.fechar(); c.mudar(e => { e.gastos = e.gastos.filter(x => x.id !== d.id); }, 'Gasto apagado.'); },
  apagarFatura: (d, c) => { c.fechar(); c.mudar(e => { e.faturas = e.faturas.filter(x => x.id !== d.id); }, 'Fatura apagada.'); },
  apagarCompra: (d, c) => { c.fechar(); c.mudar(e => { e.faturas = e.faturas.filter(x => x.compra !== d.id); e.dividas = e.dividas.filter(x => x.regra?.compra !== d.id); }, 'Todas as parcelas foram apagadas.'); },
  apagarPeso: (d, c) => { c.fechar(); c.mudar(e => { e.pesos = e.pesos.filter(x => x.data !== d.v); }, 'Peso apagado.'); }
};
export { hora, diaPadrao, esc };
