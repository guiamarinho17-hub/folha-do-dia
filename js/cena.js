// A capivara em camadas: cada parte existe a lápis e pintada. Céu = dinheiro, pelo = kcal, quimono = treino.
const COR = { ink: '#1b1a33', gi: '#4a3bb5', giS: '#35298c', fur: '#c97a3d', furS: '#a55a27', muz: '#e3a468', hair: '#4a2716', hairL: '#7b4527', band: '#e2402f', bandS: '#b32a20', belt: '#fff', w: 1 };
const LAPIS = { ink: '#3f74d8', gi: '#fff', giS: 'none', fur: '#fff', furS: 'none', muz: '#fff', hair: '#fff', hairL: 'none', band: '#fff', bandS: 'none', belt: '#fff', w: .52, lapis: true };
const HEAD = 'M140 80C142 52 168 42 196 42C226 42 250 52 252 80C254 97 264 112 266 136C268 166 240 180 196 180C152 180 124 166 126 136C128 112 138 97 140 80Z';
const HAIR = 'M146 70L132 40L158 50L156 14L182 38L200 0L212 36L238 12L236 46L264 36L248 70C220 56 172 56 146 70Z';
const BODY = 'M100 372C92 280 104 212 150 184L242 184C290 212 302 280 294 372Z';
const linha = (d, cor, w, x = '') => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;

function corpo(p, pele) {
  const g = 4.5 * p.w, tubo = (d, f, w) => linha(d, p.ink, w + 9 * p.w, 'style="stroke-linecap:butt"') + linha(d, f, w, 'style="stroke-linecap:butt"');
  const braco = d => linha(d, p.ink, 45 + 9 * p.w) + linha(d, p.gi, 45);
  const rasc = p.lapis ? `<g fill="none" stroke="${p.ink}" stroke-width="1.5" opacity=".7"><path d="M104 366C94 282 108 208 154 180M298 366C300 280 288 208 238 181M196 176V372M106 262C150 276 246 276 292 262M97 270C150 286 240 288 298 270"/><ellipse cx="120" cy="222" rx="29" ry="32"/><ellipse cx="274" cy="222" rx="29" ry="32"/></g>` : '';
  return `<path d="${BODY}" fill="${p.gi}"/><path d="M232 184L242 184C290 212 302 280 294 372L236 372C262 300 256 230 232 184ZM150 184C170 214 216 214 242 184L232 210C214 226 178 226 160 210Z" fill="${p.giS}"/>
<path d="M168 184L196 246L226 184Z" fill="${pele ? COR.muz : '#fff'}"/>${tubo('M236 182L176 306', p.gi, 17)}${tubo('M158 182L214 306', p.gi, 17)}<path d="${BODY}" fill="none" stroke="${p.ink}" stroke-width="${g}"/>
<path d="M97 308C150 324 246 324 297 308L298 332C246 348 150 348 96 332Z" fill="${p.belt}" stroke="${p.ink}" stroke-width="${g}"/>${tubo('M182 330L160 372M204 330L226 372', p.belt, 14)}<rect x="174" y="312" width="42" height="29" rx="8" fill="${p.belt}" stroke="${p.ink}" stroke-width="${g}"/>${rasc}${braco('M116 226L88 292L128 262')}${braco('M278 226L308 286L262 250')}`;
}
function maos(p) {
  const g = 4.5 * p.w, mao = (x, y, f) => `<g transform="translate(${x} ${y}) scale(${f} 1)"><path d="M-25 -6C-26 -24 -12 -29 3 -28C20 -28 28 -18 27 -2C27 16 18 25 0 25C-17 25 -24 14 -25 -6Z" fill="${p.fur}" stroke="${p.ink}" stroke-width="${g}"/><path d="M25 0C25 15 17 23 0 23C-10 23 -16 20 -20 14C-6 18 14 14 19 -8Z" fill="${p.furS}"/>${linha('M-9 -27C-11 -18 -10 -12 -7 -6M5 -28C3 -19 4 -13 7 -7M18 -22C15 -16 16 -11 18 -7M-22 4C-10 -4 4 -4 12 4C10 12 0 14 -8 11', p.ink, 3.4 * p.w)}</g>`;
  return mao(136, 246, 1) + mao(254, 236, -1);
}
function cabeca(p) {
  const g = 4.5 * p.w, s = `stroke="${p.ink}" stroke-width="${g}"`;
  return `<path d="M252 74C284 60 300 74 330 58C322 74 328 80 340 84C312 92 290 84 256 88Z" fill="${p.band}" ${s}/><path d="M254 82C276 92 286 108 312 108C302 116 302 122 308 130C284 126 268 108 250 92Z" fill="${p.lapis ? '#fff' : p.bandS}" ${s}/>
<g ${s} fill="${p.fur}"><ellipse cx="139" cy="66" rx="14" ry="17" transform="rotate(-28 139 66)"/><ellipse cx="254" cy="66" rx="14" ry="17" transform="rotate(28 254 66)"/></g>
<path d="${HEAD}" fill="${p.fur}"/><path d="M240 58C250 64 251 72 252 80C254 97 264 112 266 136C268 166 240 180 196 180C170 180 146 175 134 163C190 172 246 160 244 128C243 108 236 92 240 58Z" fill="${p.furS}"/>
<path d="M148 146C146 122 168 112 196 112C224 112 246 122 244 146C243 166 224 175 196 175C168 175 149 166 148 146Z" fill="${p.muz}" ${p.lapis ? `stroke="${p.ink}" stroke-width="1.5"` : ''}/><path d="${HEAD}" fill="none" stroke="${p.ink}" stroke-width="${5 * p.w}"/>
<path d="M172 122C178 112 214 112 220 122C222 134 210 140 196 140C182 140 170 134 172 122Z" fill="${p.hair}" stroke="${p.ink}" stroke-width="${3.5 * p.w}"/>${p.lapis ? '' : linha('M181 119C186 116 196 115 202 116', '#fff', 3.5, 'opacity=".75"')}
${linha('M196 140V150M170 151C182 161 212 163 228 148', p.ink, 4 * p.w)}<path d="M187 156L188 167H196V157ZM196 157V167H204L206 156Z" fill="#fff" stroke="${p.ink}" stroke-width="${3 * p.w}"/>
<path d="M144 101C152 92 168 95 174 106C172 119 163 122 156 120C148 118 144 110 144 101ZM246 101C238 92 222 95 216 106C218 119 227 122 234 120C242 118 246 110 246 101Z" fill="#fff"/><g fill="${p.ink}"><ellipse cx="162" cy="108" rx="8" ry="11"/><ellipse cx="228" cy="108" rx="8" ry="11"/></g><g fill="#fff"><circle cx="165" cy="103" r="3.4"/><circle cx="231" cy="103" r="3.4"/></g>
${linha('M141 100C152 90 168 94 176 107M249 100C238 90 222 94 214 107', p.ink, 5.5 * p.w)}<g transform="rotate(-24 142 142)"><rect x="129" y="136" width="27" height="12" rx="5" fill="#fff" stroke="${p.ink}" stroke-width="${3 * p.w}"/>${linha('M138 137V147M147 137V147', p.ink, 2 * p.w)}</g>
<path d="${HAIR}" fill="${p.hair}" stroke="${p.ink}" stroke-width="${5 * p.w}" stroke-linejoin="round"/><path d="M168 44L164 28L186 46ZM206 40L201 18L196 42ZM232 42L232 26L220 42Z" fill="${p.hairL}"/>
<path d="M137 78C170 62 222 62 255 78L255 95C222 79 170 79 137 95Z" fill="${p.band}" ${s}/><path d="M226 71L253 80V92L228 84Z" fill="${p.bandS}"/>`;
}
const NV = [[236, 150, 1.5], [-40, 226, 1.9], [120, 250, 1.7], [250, 262, 1.7]];
const nuvem = ([x, y, s], l) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 60C-22 58-20 32 2 34C2 8 38 2 48 22C62 2 98 10 96 34C122 30 128 60 104 62Z" fill="${l ? '#fff' : '#c5dcf7'}" ${l ? 'stroke="#3f74d8" stroke-width="1.3"' : ''}/>${l ? '' : '<path d="M4 50C-12 46-8 32 8 36C8 14 38 8 48 28C62 10 92 16 90 38C106 38 110 48 100 52C84 44 70 48 60 54C40 44 22 46 4 50Z" fill="#fff"/>'}</g>`;
const M1 = 'M0 346C70 318 130 340 200 326C270 312 330 330 390 316V376H0Z', M2 = 'M0 360C90 340 190 362 390 344V376H0Z';
const ceu = l => l ? `<rect width="390" height="376" fill="#fff"/>${NV.map(n => nuvem(n, 1)).join('')}<path d="${M1}" fill="#fff"/><path d="M0 346C70 318 130 340 200 326C270 312 330 330 390 316M0 360C90 340 190 362 390 344" fill="none" stroke="#3f74d8" stroke-width="2"/>`
  : `<defs><linearGradient id="gceu" x2="0" y2="1"><stop stop-color="#0f56ad"/><stop offset=".5" stop-color="#1c74d3"/><stop offset="1" stop-color="#8fd0f7"/></linearGradient></defs><rect width="390" height="376" fill="url(#gceu)"/>${NV.map(n => nuvem(n)).join('')}<path d="${M1}" fill="#3d9a5a"/><path d="${M2}" fill="#2b7a48"/>`;

const folha = (conteudo, classe, fundo) => `<svg class="${classe}" viewBox="0 0 390 376" preserveAspectRatio="${fundo ? 'xMidYMax slice' : 'xMaxYMax meet'}" aria-hidden="true">${fundo ? conteudo : `<g transform="translate(75 54) scale(.93)" stroke-linejoin="round">${conteudo}</g>`}</svg>`;
export function cena(p, novas = []) {
  const parte = (f, chave, fundo) => {
    const nova = novas.includes(chave);
    return (!p[chave] || nova ? folha(f(fundo ? true : LAPIS), 'lapis', fundo) : '') + (p[chave] ? folha(f(fundo ? false : COR), 'tinta' + (nova ? ' nova' : ''), fundo) : '');
  };
  return parte(ceu, 'ceu', true) + parte(q => corpo(q, p.pelo), 'quimono') + parte(maos, 'pelo') + parte(cabeca, 'pelo');
}
export const rosto = () => `<svg class="rosto" viewBox="108 -6 240 190" aria-hidden="true">${cabeca(COR)}</svg>`;
export function quadro(p) { // miniatura do dia no calendário
  const l = '#3f74d8', i = c => c ? '#1b1a33' : l, w = c => c ? 9 : 5;
  return `<svg viewBox="60 -20 272 272" aria-hidden="true"><rect x="60" y="-20" width="272" height="272" fill="${p.ceu ? '#1c74d3' : '#fff'}"/>${p.ceu ? '<path d="M60 196C140 160 250 190 332 160V252H60Z" fill="#fff"/>' : ''}
<path d="M84 262C88 214 116 190 150 184L242 184C280 192 304 214 308 262Z" fill="${p.quimono ? '#4a3bb5' : '#fff'}" stroke="${i(p.quimono)}" stroke-width="${w(p.quimono)}"/><path d="M160 184L212 262M234 184L182 262" stroke="${i(p.quimono)}" stroke-width="${w(p.quimono)}" fill="none"/>
<path d="${HEAD}" fill="${p.pelo ? '#c97a3d' : '#fff'}" stroke="${i(p.pelo)}" stroke-width="${w(p.pelo)}"/><path d="${HAIR}" fill="${p.pelo ? '#4a2716' : '#fff'}" stroke="${i(p.pelo)}" stroke-width="${w(p.pelo)}" stroke-linejoin="round"/>
<path d="M137 78C170 62 222 62 255 78L255 97C222 81 170 81 137 97Z" fill="${p.pelo ? '#e2402f' : '#fff'}" stroke="${i(p.pelo)}" stroke-width="${w(p.pelo) - 2}"/><g fill="${i(p.pelo)}"><circle cx="164" cy="114" r="10"/><circle cx="228" cy="114" r="10"/><ellipse cx="196" cy="134" rx="20" ry="12"/></g></svg>`;
}
export const icone = (f = 1) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#1c74d3"/><g transform="translate(${256 - 206 * 1.75 * f} ${268 - 92 * 1.75 * f}) scale(${1.75 * f})" stroke-linejoin="round">${cabeca(COR)}</g></svg>`;
