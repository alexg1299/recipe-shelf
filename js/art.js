// All the drawings: dishes, book patterns and shelf decorations.
import { WORLD_PATTERNS } from './world.js';
const INK = '#5a3a5e';
const plate = (cx, cy, rx, ry, fill = '#fff', rim = '#f3dfe9') =>
  `<ellipse cx="${cx}" cy="${cy + 9}" rx="${rx}" ry="${ry}" fill="${INK}" opacity=".12"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/><ellipse cx="${cx}" cy="${cy}" rx="${rx * 0.8}" ry="${ry * 0.78}" fill="${rim}"/>`;
const bowl = (fill, band) =>
  `<ellipse cx="200" cy="262" rx="86" ry="12" fill="${INK}" opacity=".12"/><path d="M82 150h236c0 66-44 108-118 108S82 216 82 150z" fill="${fill}"/><path d="M88 182h224q-4 16-11 28H99q-8-12-11-28z" fill="${band}"/>`;
const steam = `<g fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"><path d="M170 72q-12-14 0-28t0-28"/><path d="M200 66q-12-14 0-28t0-28"/><path d="M230 72q-12-14 0-28t0-28"/></g>`;
const face = (x, y) =>
  `<g fill="${INK}"><circle cx="${x - 15}" cy="${y}" r="4"/><circle cx="${x + 15}" cy="${y}" r="4"/></g><path d="M${x - 6} ${y + 4}q6 7 12 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><g fill="#f79ab4" opacity=".75"><ellipse cx="${x - 26}" cy="${y + 8}" rx="7" ry="4.5"/><ellipse cx="${x + 26}" cy="${y + 8}" rx="7" ry="4.5"/></g>`;
const leaf = (x, y, r, c = '#7dbb8a') =>
  `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0q14-14 32 0q-18 14-32 0z" fill="${c}"/>`;
const many = (pts, f) => pts.map(f).join('');

const DISHES = {
  enchiladas: ['#ffd9e2', () => plate(200, 172, 160, 82) +
    many([112, 160, 208, 256], (x) => `<rect x="${x}" y="118" width="42" height="106" rx="21" fill="#f3c677"/>`) +
    `<path d="M104 146q24-20 50-6t48-4 50 6 50 2q12 24 0 46-28 14-52 2t-50 6-48-4-46 0q-14-24-2-48z" fill="#9ccf7a"/><path d="M122 152l28 24 26-24 28 24 26-24 28 24 24-22" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` +
    many([[140, 192], [186, 186], [236, 192], [270, 184]], ([x, y]) => `<rect x="${x}" y="${y}" width="10" height="8" rx="2" fill="#fffbe9"/>`) + leaf(190, 142, -20, '#4f9a63') + leaf(214, 150, 30, '#4f9a63')],
  redrice: ['#d8efe3', () => steam + `<path d="M92 152q18-64 108-64t108 64z" fill="#f08a5d"/>` +
    many([[130, 130], [152, 112], [180, 124], [206, 104], [236, 120], [262, 134], [168, 142], [222, 142]], ([x, y], i) => `<rect x="${x}" y="${y}" width="16" height="7" rx="3.5" fill="#ffc09a" transform="rotate(${i * 37} ${x + 8} ${y + 3})"/>`) +
    many([[146, 136], [198, 134], [246, 110], [276, 142]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#7dbb6a"/>`) + bowl('#fff', '#a9dcc6') + face(200, 224)],
  ricepudding: ['#fff0bd', () => `<path d="M236 60l26 100" stroke="#a8683f" stroke-width="15" stroke-linecap="round"/><path d="M233 62l25 96" stroke="#c98a5b" stroke-width="5" stroke-linecap="round"/><path d="M92 152q14-42 108-42t108 42z" fill="#fffaf0"/>` +
    many([[140, 138], [176, 126], [214, 134], [276, 140]], ([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="5.5" fill="#8a5a78"/>`) + many([[158, 142], [196, 120], [200, 144], [232, 126], [160, 122]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#c98a5b"/>`) + bowl('#f7a8bd', '#fbc9d6') + face(200, 224)],
  adobo: ['#e6dcf7', () => plate(200, 176, 158, 80) + `<ellipse cx="200" cy="182" rx="118" ry="54" fill="#8c4a2f"/>` +
    `<g stroke="#fff" stroke-width="16" stroke-linecap="round"><path d="M262 150l34-30"/></g><circle cx="299" cy="112" r="9" fill="#fff"/><circle cx="306" cy="122" r="9" fill="#fff"/><path d="M196 196q-6-50 42-58 40-2 32 32-14 46-74 26z" fill="#c9783f"/><path d="M208 182q4-30 36-32" fill="none" stroke="#e9a566" stroke-width="7" stroke-linecap="round"/><ellipse cx="148" cy="182" rx="46" ry="34" fill="#bf6d38"/><path d="M118 174q12-16 34-14" fill="none" stroke="#e9a566" stroke-width="7" stroke-linecap="round"/>` +
    leaf(166, 146, -14, '#6fa365') + leaf(196, 214, 10, '#6fa365') + many([[182, 160], [240, 210], [272, 190], [126, 212], [186, 206]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#45242c"/>`)],
  noodles: ['#d9ebfb', () => plate(200, 174, 160, 82) + `<path d="M92 182q10-70 108-74t108 74q-20 44-108 44T92 182z" fill="#f6d28a"/><g fill="none" stroke="#e2ae58" stroke-width="5" stroke-linecap="round"><path d="M110 176q34-54 84-40t92 40"/><path d="M118 196q44-52 92-36t72 28"/><path d="M144 210q30-40 70-28t60 18"/><path d="M150 134q30-20 64-10t52 24"/></g>` +
    many([[140, 150, 20], [214, 132, -30], [250, 176, 40], [172, 190, -12]], ([x, y, r]) => `<rect x="${x}" y="${y}" width="36" height="8" rx="4" fill="#f38b4a" transform="rotate(${r} ${x} ${y})"/>`) + many([[170, 146, -40], [236, 152, 14], [206, 200, 24], [126, 184, -20]], ([x, y, r]) => `<rect x="${x}" y="${y}" width="32" height="8" rx="4" fill="#79b96b" transform="rotate(${r} ${x} ${y})"/>`) +
    `<circle cx="306" cy="206" r="26" fill="#8fc45f"/><circle cx="306" cy="206" r="20" fill="#ffc65c"/><g stroke="#fff3cf" stroke-width="3"><path d="M306 188v36M288 206h36M293 193l26 26M319 193l-26 26"/></g>`],
  flan: ['#ffd9e2', () => plate(200, 208, 150, 52) + `<ellipse cx="200" cy="212" rx="112" ry="32" fill="#c8712f"/><path d="M118 122h164l22 80q-22 26-104 26T96 202z" fill="#ffdc85"/><path d="M118 122q2-26 82-26t82 26l5 18q-9 22-22 6-10-12-18 6-6 22-20 4-10-14-20 4-12 24-26 0-8-14-18-2-14 18-24 0-10-14-22-2l-2 2z" fill="#d98237"/><path d="M142 114q16-10 54-10" fill="none" stroke="#f6b56c" stroke-width="7" stroke-linecap="round"/>` + face(200, 188)],
  mac: ['#d9ebfb', () => `<ellipse cx="200" cy="250" rx="140" ry="14" fill="${INK}" opacity=".12"/><rect x="26" y="150" width="348" height="30" rx="15" fill="#e97c93"/><path d="M66 140q20-44 134-44t134 44z" fill="#ffc95e"/><g fill="none" stroke="#f0a63a" stroke-width="10" stroke-linecap="round">` +
    many([[104, 130], [146, 116], [190, 128], [230, 112], [274, 130]], ([x, y]) => `<path d="M${x} ${y}q8-18 24-6"/>`) + `</g>` + many([[134, 134], [178, 110], [220, 134], [264, 114], [302, 134], [100, 136]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#d98a3a"/>`) +
    `<path d="M54 138h292l-16 92q-3 20-24 20H94q-21 0-24-20z" fill="#f7a0b3"/><rect x="48" y="134" width="304" height="20" rx="10" fill="#fbc4d0"/>` + face(200, 200)],
  cornbread: ['#e6dcf7', () => `<ellipse cx="186" cy="188" rx="140" ry="82" fill="${INK}" opacity=".12"/><rect x="290" y="146" width="102" height="30" rx="15" fill="#5d5468" transform="rotate(-14 300 160)"/><ellipse cx="184" cy="172" rx="138" ry="86" fill="#5d5468"/><ellipse cx="184" cy="168" rx="118" ry="70" fill="#e9a944"/><ellipse cx="184" cy="162" rx="112" ry="64" fill="#ffd76f"/><g stroke="#e9a944" stroke-width="5" stroke-linecap="round"><path d="M184 100v124M76 162h216M108 118l152 88M260 118l-152 88"/></g><rect x="160" y="138" width="46" height="34" rx="6" fill="#fff6c9" transform="rotate(-10 184 156)"/><path d="M196 170q8 22 18 6" fill="#fff6c9"/>`],
  cookies: ['#d8efe3', () => plate(200, 186, 160, 74) + many([[138, 178, 48], [258, 184, 48], [198, 138, 52]], ([x, y, r]) => `<circle cx="${x}" cy="${y + 6}" r="${r}" fill="#c9854a"/><circle cx="${x}" cy="${y}" r="${r}" fill="#eeb374"/>` + many([[-24, -14], [6, -28], [26, -8], [-10, 26], [-32, 12], [22, 24]], ([a, b]) => `<path d="M${x + a - 7} ${y + b + 5}q7-16 14 0q-7 6-14 0z" fill="#6b3b34"/>`)) + face(198, 142)],
  pancakes: ['#ffd9e2', () => plate(200, 214, 150, 52) + many([[206, 0], [180, 4], [154, -3]], ([y, x]) => `<rect x="${108 + x}" y="${y}" width="184" height="30" rx="15" fill="#e0a05a"/><rect x="${108 + x}" y="${y - 6}" width="184" height="26" rx="13" fill="#f6cb85"/>`) + `<ellipse cx="197" cy="148" rx="90" ry="24" fill="#f6cb85"/><path d="M128 146q12-18 70-18t70 18q4 12-8 14-8 2-8 14 0 16-10 16t-10-16q0-10-12-10-10 0-10 12 0 26-11 26t-11-26q0-12-14-12-10 0-11 6-2 10-10 10t-9-10q-2-8-16-10-12-4 0-14z" fill="#c8712f"/><rect x="176" y="116" width="44" height="28" rx="6" fill="#fff6c9" transform="rotate(-8 198 130)"/>`],
  soup: ['#fff0bd', () => steam + `<ellipse cx="200" cy="150" rx="118" ry="34" fill="#fff"/><ellipse cx="200" cy="150" rx="102" ry="25" fill="#f79a5e"/><circle cx="160" cy="148" r="10" fill="#ffd27a"/><circle cx="232" cy="154" r="11" fill="#ffd27a"/>` + leaf(186, 144, 10) + bowl('#9fc9ee', '#c9e2f8').replace('M82 150h236', 'M82 150q118 60 236 0') + face(200, 230)],
  breakfast: ['#d9ebfb', () => plate(200, 174, 158, 80) + `<path d="M102 170q4-42 52-34t70 6 18 54-66 22-74-48z" fill="#fff"/><circle cx="164" cy="172" r="27" fill="#ffc64d"/><path d="M150 162q6-10 16-9" fill="none" stroke="#fff0bd" stroke-width="6" stroke-linecap="round"/><g fill="none" stroke-width="14" stroke-linecap="round"><path stroke="#e8788b" d="M254 126q-16 20 0 40t0 44"/><path stroke="#e8788b" d="M284 128q-16 20 0 40t0 38"/></g><path fill="none" stroke="#ffd0d6" stroke-width="4" stroke-linecap="round" d="M254 126q-16 20 0 40t0 44M284 128q-16 20 0 40t0 38"/>`],
  salad: ['#ffd9e2', () => many([[120, 120, -30], [160, 98, 0], [204, 92, 10], [246, 104, 30], [276, 128, 50]], ([x, y, r]) => `<ellipse cx="${x}" cy="${y + 20}" rx="32" ry="42" fill="${r % 20 ? '#a5d47f' : '#86c06f'}" transform="rotate(${r} ${x} ${y})"/>`) + many([[150, 128], [226, 122], [270, 142]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#f2737f"/><circle cx="${x - 5}" cy="${y - 6}" r="4" fill="#ffc3c8"/>`) + bowl('#fff', '#cdbbee') + face(200, 224)],
  drink: ['#e6dcf7', () => `<ellipse cx="200" cy="268" rx="62" ry="10" fill="${INK}" opacity=".12"/><path d="M226 26l-20 130" stroke="#f58ba4" stroke-width="11" stroke-linecap="round"/><path d="M136 76h128l-16 172q-2 18-20 18h-56q-18 0-20-18z" fill="#fff" opacity=".75"/><path d="M142 116h116l-12 130q-2 12-14 12h-64q-12 0-14-12z" fill="#ffbf6b"/><rect x="156" y="128" width="32" height="32" rx="7" fill="#fff" opacity=".6" transform="rotate(12 172 144)"/><rect x="206" y="136" width="30" height="30" rx="7" fill="#fff" opacity=".6" transform="rotate(-14 220 150)"/><circle cx="262" cy="82" r="28" fill="#ffd95e"/><circle cx="262" cy="82" r="20" fill="#fff2ad"/>` + face(200, 210)],
  pot: ['#d8efe3', () => steam.replace('<g ', '<g transform="translate(0 -4)" ') + `<ellipse cx="200" cy="264" rx="112" ry="12" fill="${INK}" opacity=".12"/><rect x="58" y="146" width="284" height="26" rx="13" fill="#8f78c9"/><path d="M92 126h216v104q0 30-30 30H122q-30 0-30-30z" fill="#b9a4ea"/><rect x="80" y="112" width="240" height="24" rx="12" fill="#d6c8f6"/><path d="M116 112q12-30 84-30t84 30z" fill="#b9a4ea"/><circle cx="200" cy="78" r="11" fill="#8f78c9"/>` + face(200, 192)],
};
const recolor = (name, bg, ...pairs) => [bg, () => pairs.reduce((s, [from, to]) => s.replaceAll(from, to), DISHES[name][1]())];
Object.assign(DISHES, {
  lumpia: ['#fff0bd', () => plate(200, 182, 160, 78) + many([[70, 196], [104, 206], [138, 212], [96, 160], [130, 168]], ([x, y]) => `<g transform="rotate(-24 ${x + 62} ${y})"><rect x="${x}" y="${y - 13}" width="130" height="28" rx="13" fill="#c9823f"/><rect x="${x}" y="${y - 16}" width="130" height="27" rx="13" fill="#eeb05f"/><path d="M${x + 14} ${y - 8}h70" stroke="#fbd694" stroke-width="5" stroke-linecap="round"/><path d="M${x + 104} ${y - 15}q-10 12 0 25" fill="none" stroke="#c9823f" stroke-width="3"/></g>`) + `<ellipse cx="292" cy="150" rx="42" ry="28" fill="#fff"/><ellipse cx="292" cy="146" rx="33" ry="19" fill="#ee6b5a"/><circle cx="282" cy="142" r="3" fill="#ffd27a"/><circle cx="300" cy="150" r="3" fill="#ffd27a"/>` + leaf(110, 122, -10)],
  bulgogi: ['#d8efe3', () => `<ellipse cx="200" cy="196" rx="156" ry="82" fill="${INK}" opacity=".12"/><rect x="18" y="164" width="364" height="26" rx="13" fill="#5d5468"/><ellipse cx="200" cy="178" rx="146" ry="80" fill="#5d5468"/><ellipse cx="200" cy="174" rx="126" ry="64" fill="#47404f"/>` + many([[120, 168, -20], [164, 142, 14], [214, 138, -10], [262, 164, 24], [146, 200, 10], [198, 178, -16], [244, 202, 8], [196, 212, 20]], ([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M-32 0q8-18 26-10t30-4q14 12 2 22-14 10-28 3-24 6-30-11z" fill="#a4582f"/><path transform="translate(${x} ${y}) rotate(${r})" d="M-20-1q12-8 24-2" fill="none" stroke="#d98d55" stroke-width="5" stroke-linecap="round"/>`) + many([[132, 150], [182, 160], [232, 150], [276, 190], [166, 214], [222, 192], [122, 188]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#8fd07a" stroke-width="4"/>`) + many([[150, 164], [206, 150], [250, 174], [184, 194], [216, 222], [142, 204], [262, 148]], ([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="2.6" fill="#fff3cf" transform="rotate(${i * 40} ${x} ${y})"/>`)],
  halohalo: ['#ffd9e2', () => `<ellipse cx="200" cy="276" rx="70" ry="9" fill="${INK}" opacity=".12"/><path d="M186 240h28v20h-28z" fill="#fff"/><ellipse cx="200" cy="266" rx="52" ry="9" fill="#fff"/><path d="M124 116h152l-24 116q-4 14-18 14h-68q-14 0-18-14z" fill="#fff"/><path d="M151 206h98l-5 24q-3 8-12 8h-64q-9 0-12-8z" fill="#a8483f"/><path d="M147 186h106l-4 20H151z" fill="#ffc64d"/><path d="M143 166h114l-4 20H147z" fill="#8fd07a"/><path d="M134 126h132l-9 40H143z" fill="#f5efff"/>` + many([[166, 216], [190, 226], [214, 214], [234, 224]], ([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="5" fill="#7d2f2f"/>`) + many([[162, 176], [196, 178], [228, 175]], ([x, y]) => `<rect x="${x}" y="${y - 6}" width="13" height="12" rx="3" fill="#fff" opacity=".65"/>`) + `<path d="M118 118q12-34 50-34h68q36 0 46 34z" fill="#fff"/><circle cx="176" cy="76" r="38" fill="#a98be0"/><path d="M152 66q6-16 24-18" fill="none" stroke="#cdb8f4" stroke-width="7" stroke-linecap="round"/><path d="M214 66h50l8 32h-62z" fill="#ffdc85"/><path d="M212 66q2-10 14-10h28q11 0 12 10l2 8h-57z" fill="#d98237"/><circle cx="206" cy="40" r="11" fill="#e8506a"/><path d="M208 30q4-12 14-14" fill="none" stroke="#6fae63" stroke-width="4" stroke-linecap="round"/>` + face(200, 146)],
  icecream: ['#fff0bd', () => `<circle cx="158" cy="112" r="50" fill="#a98be0"/><circle cx="242" cy="112" r="50" fill="#a98be0"/><circle cx="200" cy="76" r="50" fill="#bda3ec"/><path d="M168 62q8-22 30-24" fill="none" stroke="#dccdf8" stroke-width="8" stroke-linecap="round"/>` + many([[150, 104], [186, 84], [226, 70], [252, 108], [212, 106], [170, 126]], ([x, y], i) => `<rect x="${x}" y="${y}" width="15" height="6" rx="3" fill="${['#fff', '#ffe08a', '#ff9db5'][i % 3]}" transform="rotate(${i * 50} ${x} ${y})"/>`) + bowl('#fff', '#ff9db5') + face(200, 228)],
});
Object.assign(DISHES, {
  locomoco: ['#d9ebfb', () => plate(200, 190, 162, 76) + `<path d="M84 196q-6-62 72-66 84-4 92 58-10 34-80 34-72 0-84-26z" fill="#fffdf7"/>` + many([[112, 180], [128, 158], [150, 146], [108, 200], [136, 206]], ([x, y], i) => `<rect x="${x}" y="${y}" width="14" height="6" rx="3" fill="#e9e2ef" transform="rotate(${i * 43} ${x} ${y})"/>`) + `<ellipse cx="216" cy="172" rx="84" ry="36" fill="#7d4a30"/><ellipse cx="216" cy="162" rx="84" ry="36" fill="#9c6040"/><path d="M130 158q6-34 86-34t88 36q8 26-8 42-10 8-16-4-8-14-20 0-12 22-28 4-12-14-26 2-14 14-28-2-12-12-24 2-16 8-22-10-6-18-2-36z" fill="#c07a45"/><path d="M150 134q24-20 62-12 44-16 66 10 16 24-12 32-40 16-78 6-50-4-38-36z" fill="#fff"/><circle cx="216" cy="140" r="23" fill="#ffc64d"/><path d="M203 133q5-9 15-8" fill="none" stroke="#fff0bd" stroke-width="5" stroke-linecap="round"/>` + many([[166, 146], [256, 138], [246, 154], [184, 128]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="#7dbb6a" stroke-width="3"/>`)],
  whip: ['#ffd9e2', () => `<ellipse cx="200" cy="274" rx="62" ry="9" fill="${INK}" opacity=".12"/><path d="M262 40l22-24 2 24 20-14-8 26 22-2-20 22z" fill="#6fae63"/><path d="M232 128l24-78 62 22q-2 58-50 78z" fill="#ffd45e"/><path d="M250 118l14-46M270 128l16-48M244 92l62 22M238 110l50 20" stroke="#eaa53c" stroke-width="4"/><path d="M200 34q16 12 8 28 36 2 36 28 30 6 26 34 14 16 2 34H128q-12-20 4-34-4-28 24-34-2-24 26-30 16-6 18-26z" fill="#ffe894"/><path d="M160 88q36 16 80 2M136 124q58 20 128-2M186 60q12 6 22 2" fill="none" stroke="#f3cf5b" stroke-width="7" stroke-linecap="round"/><path d="M122 152h156l-18 104q-2 16-18 16h-84q-16 0-18-16z" fill="#fff"/><path d="M126 176h148l-5 28H131z" fill="#ff9db5"/>` + face(200, 232)],
});
DISHES.limeade = recolor('drink', '#d8efe3', ['#ffbf6b', '#cbe88a'], ['#ffd95e', '#8fc45f'], ['#fff2ad', '#dff3b4']);
DISHES.sorbet = recolor('icecream', '#d9ebfb', ['#a98be0', '#ffb347'], ['#bda3ec', '#ffc766'], ['#dccdf8', '#ffe2a8'], ['#ff9db5', '#8fd3b8']);
DISHES.spaghetti = recolor('noodles', '#ffd9e2', ['#f6d28a', '#f7a978'], ['#e2ae58', '#dd7d4d'], ['#f38b4a', '#fff0c9'], ['#8fc45f', '#e97c5a'], ['#ffc65c', '#f7a08a']);

export const DISH_NAMES = {
  pot: 'Cooking pot', soup: 'Soup', noodles: 'Noodles', redrice: 'Red rice', enchiladas: 'Enchiladas', adobo: 'Chicken in sauce', mac: 'Casserole',
  breakfast: 'Eggs and bacon', pancakes: 'Pancakes', salad: 'Salad', cornbread: 'Skillet bread', cookies: 'Cookies', flan: 'Flan', ricepudding: 'Pudding', drink: 'Cold drink',
  limeade: 'Limeade', lumpia: 'Lumpia', bulgogi: 'Beef in a pan', spaghetti: 'Red noodles', halohalo: 'Halo-halo', locomoco: 'Loco moco', whip: 'Pineapple swirl', icecream: 'Purple ice cream', sorbet: 'Orange sorbet',
};
const BY_COURSE = { Breakfast: 'breakfast', Appetizer: 'salad', Snack: 'cookies', Salad: 'salad', Bread: 'cornbread', Soup: 'soup', Main: 'pot', Side: 'salad', Dessert: 'cookies', Drink: 'drink', Sauce: 'pot' };

export function dish(recipe) {
  const [bg, draw] = DISHES[recipe.art] || DISHES[BY_COURSE[recipe.course]] || DISHES.pot;
  return `<svg class="dish" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="-300" y="-300" width="1000" height="900" fill="${bg}"/><g fill="#fff" opacity=".45">${
    many([[36, 40], [352, 52], [70, 270], [376, 250], [26, 160], [320, 20], [96, 22]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="7"/>`)}</g>${draw()}</svg>`;
}

const star = (cx, cy, r, inner = 0.45) => Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * inner : r;
  return `${(cx + k * Math.cos(a)).toFixed(1)},${(cy + k * Math.sin(a)).toFixed(1)}`;
}).join(' ');

// Book patterns, drawn to fit any width and height.
const PATTERNS = {
  papel(w, h, u) {
    const colors = ['#ff9db5', '#fff', '#ffd976', '#c5b1f0'];
    const row = (y, off) => {
      const n = Math.max(2, Math.round(w / (u * 1.5))), f = w / n, t = f * 1.15;
      let s = `<path d="M0 ${y}H${w}" stroke="${INK}" stroke-width="${u * 0.05}"/>`;
      for (let i = 0; i < n; i++) {
        const x = i * f + f * 0.05, b = f * 0.9, s3 = b / 3, c = x + b / 2;
        s += `<path fill="${colors[(i + off) % 4]}" d="M${x} ${y}h${b}v${t - s3 / 2}${`a${s3 / 2} ${s3 / 2} 0 0 1 ${-s3} 0`.repeat(3)}z"/>
          <g fill="var(--c)"><path d="M${c} ${y + t * 0.18}l${b * 0.16} ${b * 0.2}-${b * 0.16} ${b * 0.2}-${b * 0.16}-${b * 0.2}z"/><circle cx="${x + b * 0.2}" cy="${y + t * 0.24}" r="${b * 0.07}"/><circle cx="${x + b * 0.8}" cy="${y + t * 0.24}" r="${b * 0.07}"/><circle cx="${x + b * 0.2}" cy="${y + t * 0.68}" r="${b * 0.07}"/><circle cx="${c}" cy="${y + t * 0.76}" r="${b * 0.07}"/><circle cx="${x + b * 0.8}" cy="${y + t * 0.68}" r="${b * 0.07}"/></g>`;
      }
      return s;
    };
    return row(u * 0.35, 0) + (h > w * 2 ? '' : row(h - u * 2.3, 2));
  },
  parol(w, h, u) {
    const lantern = (x, y, r) => `<path d="M${x} 0V${y - r}" stroke="${INK}" stroke-width="${r * 0.05}"/>${[-1, 1].map((d) => `<path d="M${x + d * r * 0.55} ${y + r * 0.7}q${d * r * 0.3} ${r * 0.5} ${d * r * 0.05} ${r * 0.9}" fill="none" stroke="#ff9db5" stroke-width="${r * 0.14}" stroke-linecap="round"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="${r * 0.09}"/><polygon points="${star(x, y, r)}" fill="#ffe08a" stroke="#fff" stroke-width="${r * 0.08}" stroke-linejoin="round"/><polygon points="${star(x, y, r * 0.5)}" fill="#ff9db5"/>`;
    if (h > w * 2) return lantern(w * 0.455, u * 1.15, w * 0.32);
    const small = [[0.1, 0.62], [0.88, 0.6], [0.2, 0.86], [0.8, 0.88], [0.5, 0.93], [0.07, 0.36], [0.93, 0.34]];
    return lantern(w * 0.5, h * 0.17, w * 0.13) + lantern(w * 0.2, h * 0.1, w * 0.08) + lantern(w * 0.8, h * 0.1, w * 0.08) + small.map(([x, y]) => `<polygon points="${star(x * w, y * h, u * 0.36)}" fill="#fff" opacity=".8"/>`).join('');
  },
  gingham(w, h, u) {
    const top = h > w * 2 ? u * 2.1 : h, s = u * 0.5;
    let out = '';
    for (let x = 0; x < w; x += s * 2) out += `<rect x="${x}" width="${s}" height="${top}" fill="#fff" opacity=".55"/>`;
    for (let y = 0; y < top; y += s * 2) out += `<rect y="${y}" width="${w}" height="${Math.min(s, top - y)}" fill="#fff" opacity=".55"/>`;
    return out;
  },
  icing(w, h, u) {
    const n = Math.max(3, Math.round(w / (u * 0.8))), s = w / n, base = h > w * 2 ? u * 1.1 : u * 1.7;
    let d = `M0 0H${w}V${base}`;
    for (let i = 0; i < n; i++) { const l = [0.55, 1.1, 0.3, 0.85][i % 4] * u; d += `v${l * 0.6}a${s * 0.3} ${s * 0.3} 0 0 1 ${-s * 0.6} 0v${-l * 0.6}a${s * 0.2} ${s * 0.2} 0 0 0 ${-s * 0.4} 0`; }
    const c = ['#fff', '#c5b1f0', '#8fd3b8', '#8fc3f0', '#ffe08a'];
    let sp = '';
    const rows = h > w * 2 ? 2 : 3;
    for (let i = 0; i < n * rows; i++) { const x = ((i * 0.618) % 1) * w, y = ((i + 0.5) / (n * rows)) * base; sp += `<rect x="${x}" y="${y}" width="${u * 0.32}" height="${u * 0.12}" rx="${u * 0.06}" fill="${c[i % 5]}" transform="rotate(${i * 47} ${x} ${y})"/>`; }
    if (h <= w * 2) for (let i = 0; i < 16; i++) { const x = ((i * 0.618 + 0.05) % 1) * w, y = h * (0.7 + (i / 16) * 0.28); sp += `<rect x="${x}" y="${y}" width="${u * 0.42}" height="${u * 0.15}" rx="${u * 0.08}" fill="${['#ff9db5', '#fff', '#c5b1f0', '#8fd3b8'][i % 4]}" transform="rotate(${i * 53} ${x} ${y})"/>`; }
    return `<path d="${d}z" fill="#ff9db5"/>${sp}`;
  },
  // Bands of color, like a hanbok sleeve
  stripes(w, h, u, c = ['#ff9db5', '#fff', '#ffe08a', '#c5b1f0', '#8fd3b8', '#fff']) {
    const t = u * 0.36, top = h > w * 2 ? u * 2.16 : h;
    let out = '';
    for (let y = 0, i = 0; y < top - 1; y += t, i++) out += `<rect y="${y}" width="${w}" height="${t + 0.5}" fill="${c[i % 6]}" opacity=".85"/>`;
    return out;
  },
  // The Korean flag: a red and blue circle with four sets of bars, each in its own corner
  taegeuk(w, h, u) {
    const red = '#e0475a', blue = '#3f6fc4';
    const bars = (turn, kinds) => `<g transform="rotate(${turn})">${[...kinds].map((k, i) => `<path d="${k === '1' ? 'M-6' : 'M-6'} ${-26 + i * 4}${k === '1' ? 'H6' : `H-.8M.8 ${-26 + i * 4}H6`}"/>`).join('')}</g>`;
    const flag = (x, y, k, a) => `<g transform="translate(${x} ${y}) scale(${k})"><g transform="rotate(${90 - a})"><circle r="12" fill="${red}"/><path d="M-12 0A6 6 0 0 0 0 0A6 6 0 0 1 12 0A12 12 0 0 1-12 0z" fill="${blue}"/></g><g stroke="${INK}" stroke-width="2.6">${bars(-a, '111')}${bars(a, '010')}${bars(a - 180, '101')}${bars(180 - a, '000')}</g></g>`;
    if (h > w * 2) return flag(w * 0.455, u * 1.08, u * 0.036, 42);
    return flag(w / 2, h * 0.2, u * 0.098, 56.3) +
      `<path d="M0 ${h * 0.84}q${w * 0.25} ${-h * 0.09} ${w * 0.5} 0t${w * 0.5} 0V${h}H0z" fill="${red}"/><path d="M0 ${h * 0.92}q${w * 0.25} ${-h * 0.09} ${w * 0.5} 0t${w * 0.5} 0V${h}H0z" fill="${blue}"/>`;
  },
  tiles(w, h, u) {
    const n = Math.max(3, Math.round(w / (u * 1.2))), s = w / n, top = h > w * 2 ? s * 1.99 : h;
    let out = '';
    for (let y = 0; y < top; y += s) for (let x = 0; x < w - 1; x += s) out += `<g transform="translate(${x} ${y}) scale(${s / 40})"><rect x="1" y="1" width="38" height="38" rx="3" fill="#fff"/><path d="M20 4q3 13 16 16-13 3-16 16-3-13-16-16 13-3 16-16z" fill="var(--d)"/><circle cx="20" cy="20" r="4" fill="#fff"/><g fill="#74afe3"><circle cx="7" cy="7" r="3"/><circle cx="33" cy="7" r="3"/><circle cx="7" cy="33" r="3"/><circle cx="33" cy="33" r="3"/></g></g>`;
    return out;
  },
  waves(w, h, u) {
    const r = w / Math.round(w / (u * 0.62)), top = h > w * 2 ? u * 1.9 : h;
    let out = '';
    for (let y = r * 0.4, k = 0; y < top; y += r * 0.5, k++) for (let x = k % 2 ? 0 : r / 2; x < w + r; x += r) out += `<g fill="#fff" stroke="var(--d)" stroke-width="${r * 0.07}"><circle cx="${x}" cy="${y}" r="${r * 0.5}"/><circle cx="${x}" cy="${y}" r="${r * 0.31}"/><circle cx="${x}" cy="${y}" r="${r * 0.12}" fill="var(--d)"/></g>`;
    return `<svg width="${w}" height="${top}">${out}</svg>`;
  },
  dots(w, h, u) {
    const top = h > w * 2 ? u * 2 : h; let out = '';
    for (let r = 0, y = u * 0.45; y < top; y += u * 0.7, r++) for (let x = r % 2 ? u * 0.75 : u * 0.35; x < w; x += u * 0.8) out += `<circle cx="${x}" cy="${y}" r="${u * 0.16}" fill="#fff" opacity=".75"/>`;
    return out;
  },
};
// Little drawings, each about 40 wide around 0,0, scattered over the book.
const ring = (n, r, f) => Array.from({ length: n }, (_, i) => f((r * Math.cos((i / n) * 2 * Math.PI - Math.PI / 2)).toFixed(1), (r * Math.sin((i / n) * 2 * Math.PI - Math.PI / 2)).toFixed(1), (i * 360) / n)).join('');
const BITS = {
  lemons: () => `<path d="M-19 1q2-3 5-5 5-10 15-10t14 10q3 2 4 5-1 3-4 5-4 9-14 9t-15-9q-3-2-5-5z" fill="#ffe06b"/><path d="M-7-6q4-4 9-4" stroke="#fff6c4" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M8-12q3-10 14-9-2 10-14 9z" fill="#6fae63"/>`,
  blossoms: (i) => `${ring(5, 9, (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="${['#fff', '#ffc2d3'][i % 2]}"/>`)}<circle r="5" fill="#ffd45e"/>${ring(5, 5.5, (x, y) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#e8788b"/>`)}`,
  lanterns: (i) => `<path d="M0-22v8M0 14v9" stroke="${INK}" stroke-width="2"/><ellipse rx="17" ry="13" fill="${['#fff', '#ffe08a'][i % 2]}"/><path d="M-7-12q-6 12 0 24M7-12q6 12 0 24M0-13v26" fill="none" stroke="#e8788b" stroke-width="2"/><rect x="-8" y="-16" width="16" height="5" rx="2" fill="#ffc64d"/><rect x="-8" y="11" width="16" height="5" rx="2" fill="#ffc64d"/><path d="M-3 17v7M3 17v7" stroke="#ffc64d" stroke-width="2.5" stroke-linecap="round"/>`,
  lotus: (i) => `<g fill="${['#fff', '#ffc2dc'][i % 2]}" stroke="#d982b8" stroke-width="1.5"><path d="M0 12q-20 0-21-15 12-1 21 15zM0 12q20 0 21-15-12-1-21 15z"/><path d="M0 12q-15-6-12-21 11 5 12 21zM0 12q15-6 12-21-11 5-12 21z"/><path d="M0 12q-10-14 0-27 10 13 0 27z"/></g><path d="M-14 15q14 6 28 0" stroke="#6fae83" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
  marigolds: (i) => `${ring(10, 12, (x, y) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${['#ffb03b', '#ffe08a'][i % 2]}"/>`)}${ring(7, 6, (x, y) => `<circle cx="${x}" cy="${y}" r="4.8" fill="${['#ffca5c', '#ffcb4f'][i % 2]}"/>`)}<circle r="4" fill="#f08a3c"/>`,
  olives: (i) => `<path d="M-18 10Q0 4 17-12" stroke="#6f9a5a" stroke-width="2.5" fill="none" stroke-linecap="round"/><g fill="#8cbb74"><path d="M-10 7q-4-12-14-10 2 10 14 10zM2 2q-2-12-11-13 0 10 11 13zM11-6q12 2 14 10-10 1-14-10z"/></g><ellipse cx="0" cy="13" rx="7" ry="8.5" fill="${['#7a68a8', '#a9b84f'][i % 2]}"/><ellipse cx="-2" cy="10" rx="2" ry="3" fill="#fff" opacity=".6"/>`,
  pineapples: () => `<path d="M0-8q-12-4-13-13 8 1 10 5-2-7 3-11 5 4 3 11 2-4 10-5-1 9-13 13z" fill="#6fae63"/><ellipse cy="7" rx="12" ry="15" fill="#ffd45e"/><path d="M-10-1L7 20M-3-7l15 17M10-1L-7 20M3-7l-15 17" stroke="#eaa53c" stroke-width="2"/>`,
  hearts: (i) => `<path d="M0 15L-14 1q-6-8 1-14 8-5 13 3 5-8 13-3 7 6 1 14z" fill="${['#ff9db5', '#fff'][i % 2]}"/>`,
  eggs: () => `<path d="M-19 1q-1-14 11-14 8-6 16 0 12 1 11 12 1 13-13 13-9 6-15 0-10 0-10-11z" fill="#fff"/><circle r="8" fill="#ffc64d"/><path d="M-4-2q1-3 4-3.5" stroke="#fff0bd" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  bowls: (i) => `<path d="M-5-10q-4-4 0-8t0-6M5-10q-4-4 0-8t0-6" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M-18-4h36q0 17-14 19h-8q-14-2-14-19z" fill="${['#fff', '#ffe08a'][i % 2]}"/><path d="M-17 2h34l-2 5h-30z" fill="#ff9db5"/>`,
  leaves: (i) => `<path d="M0 18Q-20 6-9-9-2-20 0-20 2-20 9-9 20 6 0 18z" fill="${['#8cc572', '#fff'][i % 2]}"/><path d="M0 16V-10M0 6l-7-6M0 6l7-6M0-2l-5-5M0-2l5-5" stroke="#5f9a52" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  wheat: () => `<path d="M0 22V-8" stroke="#c98a3a" stroke-width="2.5" stroke-linecap="round"/><g fill="#fff3cf" stroke="#d9983f" stroke-width="1.3"><ellipse cy="-15" rx="4" ry="7"/>${[-6, 1, 8].map((y) => `<ellipse cx="-7" cy="${y}" rx="4" ry="7" transform="rotate(-32 -7 ${y})"/><ellipse cx="7" cy="${y}" rx="4" ry="7" transform="rotate(32 7 ${y})"/>`).join('')}</g>`,
  citrus: (i) => { const c = [['#ffb347', '#ffd38a'], ['#a5d46a', '#d8f0b0'], ['#ffd94f', '#fff2ad']][i % 3]; return `<circle r="17" fill="${c[0]}"/><circle r="14" fill="#fff"/>${ring(6, 0, (x, y, a) => `<path d="M0-2.5L-5-11q5-3 10 0z" fill="${c[1]}" stroke="${c[0]}" stroke-width="1" transform="rotate(${a})"/>`)}`; },
  chilis: (i) => `<path d="M-14-10q16-6 20 6 2 9 13 11-14 8-24-1-7-6-9-16z" fill="${['#ee6b6b', '#ffb03b'][i % 2]}"/><path d="M-13-9q-1-7-7-9" stroke="#5f9a52" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M-15-12q5-2 8 2" stroke="#6fae63" stroke-width="4" fill="none" stroke-linecap="round"/>`,
};
for (const [name, draw] of Object.entries(BITS)) {
  PATTERNS[name] = (w, h, u) => {
    const at = (x, y, k, i) => `<g transform="translate(${x} ${y}) rotate(${name === 'lanterns' || name === 'bowls' ? 0 : [-12, 10, 4, -6][i % 4]}) scale(${k})">${draw(i)}</g>`;
    const tall = ['pineapples', 'lanterns', 'wheat'].includes(name);
    if (h > w * 2) return [[0.29, 0.6], [0.64, 1.12], [0.29, 1.66]].map(([x, y], i) => at(x * w, y * u, u / (tall ? 50 : 42), i)).join('');
    let out = '', i = 0;
    for (let y = u * 0.9, row = 0; y < h + u; y += u * 1.55, row++) for (let x = row % 2 ? 0 : u * 1.25; x < w + u; x += u * 2.5) out += at(x, y, u / 34, i++);
    return out;
  };
}
Object.assign(PATTERNS, WORLD_PATTERNS);

export const pattern = (name, w, h, u) =>
  `<svg class="pattern" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${(PATTERNS[name] || PATTERNS.dots)(w, h, u)}</svg>`;

export const bowls = `<svg viewBox="0 0 170 150" aria-hidden="true"><g class="part" style="--o:85px 68px;--m:85px 50px;--r:9deg;--up:-84px;--t:360deg"><path d="M44 34h82q0 34-41 34T44 34z" fill="#ffe08a"/></g><g class="part" style="--o:85px 104px;--m:85px 82px;--r:-6deg;--up:-40px;--t:0deg;--w:.07s"><path d="M28 62h114q0 42-57 42T28 62z" fill="#9fc9ee"/><path d="M28 62h114l-2 12H30z" fill="#c9e2f8"/></g><g class="part" style="--o:85px 150px;--m:85px 122px;--r:3deg;--up:-12px;--t:0deg;--w:.14s"><path d="M10 96h150q0 48-50 52v2H60v-2Q10 144 10 96z" fill="#fff"/><path d="M12 108h146q-2 9-6 16H18q-5-7-6-16z" fill="#f7a8bd"/></g></svg>`;
export const crock = `<svg viewBox="0 0 130 220" aria-hidden="true"><g class="part" style="--o:42px 130px;--m:34px 70px;--r:-9deg;--up:-70px;--t:-360deg"><path d="M42 130L28 44" stroke="#d99a62" stroke-width="9" stroke-linecap="round"/><ellipse cx="26" cy="32" rx="15" ry="23" fill="#d99a62" transform="rotate(-9 26 32)"/></g><g class="part" style="--o:66px 130px;--m:66px 66px;--r:8deg;--up:-90px;--t:360deg;--w:.1s"><path d="M66 130V60" stroke="#8f78c9" stroke-width="8" stroke-linecap="round"/><g fill="none" stroke="#8f78c9" stroke-width="4"><path d="M66 64q-26-32 0-58 26 26 0 58z"/><path d="M66 64q-10-32 0-58 10 26 0 58z"/></g></g><g class="part" style="--o:88px 130px;--m:98px 74px;--r:-8deg;--up:-70px;--t:360deg;--w:.2s"><path d="M88 130l12-64" stroke="#f58ba4" stroke-width="9" stroke-linecap="round"/><path d="M88 66l6-42q18-6 28 6l-8 42q-14 6-26-6z" fill="#f58ba4"/></g><path d="M20 118h90l-7 92q-1 10-11 10H38q-10 0-11-10z" fill="#fff"/><path d="M23 150h84l-3 32H26z" fill="#a9dcc6"/><path d="M65 178l-10-10q-5-7 2-10 5-1 8 4 3-5 8-4 7 3 2 10z" fill="#fff"/><rect x="14" y="112" width="102" height="14" rx="7" fill="#fff"/></svg>`;
export const plant = `<svg viewBox="0 0 150 190" aria-hidden="true"><g class="part" style="--o:75px 118px;--m:75px 100px;--r:10deg;--up:-56px;--t:360deg"><g fill="#8ccf9f"><ellipse cx="50" cy="68" rx="17" ry="42" transform="rotate(-34 50 68)"/><ellipse cx="100" cy="68" rx="17" ry="42" transform="rotate(34 100 68)"/><ellipse cx="34" cy="100" rx="14" ry="32" transform="rotate(-66 34 100)"/><ellipse cx="116" cy="100" rx="14" ry="32" transform="rotate(66 116 100)"/></g><ellipse cx="75" cy="54" rx="18" ry="48" fill="#6dba87"/><path d="M75 20v90M50 50l22 54M100 50l-22 54" stroke="#4f9a6b" stroke-width="3" fill="none" stroke-linecap="round"/></g><g class="part" style="--o:75px 190px;--m:75px 100px;--r:-3deg;--up:-56px;--t:360deg"><path d="M36 116h78l-9 64q-1 10-11 10H56q-10 0-11-10z" fill="#ffbd9b"/><rect x="28" y="108" width="94" height="20" rx="10" fill="#ffd0b6"/><g transform="translate(75 152) scale(.8)">${face(0, 0)}</g></g></svg>`;

const TOOL_ICONS = {
  'Air fryer': '<path d="M6 21q-2 0-2-2V9q0-6 6-6h4q6 0 6 6v10q0 2-2 2zM4 12h16M10 16.5h4M9 7.5h6"/>',
  'Ninja Creami': '<path d="M6 11h12l-1.5 10h-9zM5 11h14M7 11q-1-4 2.5-4.5Q10 3 13 3.5t3 3.5q2.5 1 1 4"/>',
  Crockpot: '<path d="M4 11h16v6q0 3-3 3H7q-3 0-3-3zM5 11q1-5 7-5t7 5M12 6V4M2 13.5h2M20 13.5h2M12 15.5h.01"/>',
  'Rice cooker': '<path d="M4 10h16v7q0 4-4 4H8q-4 0-4-4zM4 10q0-6 8-6t8 6M10 4q0-1.5 2-1.5T14 4M9.500 15.5h5"/>',
};
export const toolIcon = (name) => `<svg class="tool" viewBox="0 0 24 24" aria-hidden="true">${TOOL_ICONS[name] || ''}</svg>`;

// Small appliances for the top shelf, standing on y = 0.
const smile = (y, k = 1, x = 0) => `<g transform="translate(${x} ${y}) scale(${k})"><circle cx="-7" r="2" fill="${INK}"/><circle cx="7" r="2" fill="${INK}"/><path d="M-3 2q3 3.5 6 0" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/><g fill="#f79ab4" opacity=".75"><ellipse cx="-12" cy="4" rx="3" ry="2"/><ellipse cx="12" cy="4" rx="3" ry="2"/></g></g>`;
const GADGETS = {
  'Air fryer': `<path d="M-25-4v-38q0-18 18-18H7q18 0 18 18v38q0 4-4 4h-42q-4 0-4-4z" fill="#a5e0c8"/><path d="M-25-28h50" stroke="#6fc3a4" stroke-width="2.5"/><rect x="-10" y="-24" width="20" height="5" rx="2.5" fill="#fff"/><circle cy="-43" r="6" fill="#fff"/><path d="M0-43v-4" stroke="#6fc3a4" stroke-width="2.5" stroke-linecap="round"/>${smile(-11)}`,
  'Ninja Creami': `<rect x="9" y="-60" width="13" height="54" fill="#8492e2"/><rect x="-22" y="-72" width="44" height="24" rx="9" fill="#b7c2f8"/><circle cy="-60" r="5" fill="#fff"/><rect x="-26" y="-8" width="52" height="8" rx="4" fill="#b7c2f8"/><path d="M-20-32q0-11 15-13 15 2 15 13z" fill="#ff9db5"/><path d="M-20-33h30l-4 25h-22z" fill="#fff"/>${smile(-22, 0.8, -5)}`,
  Crockpot: `<rect x="-41" y="-29" width="82" height="9" rx="4.5" fill="#ec8272"/><path d="M-34-36h68v20q0 16-18 16h-32q-18 0-18-16z" fill="#ffb0a3"/><path d="M-32-37q3-17 32-17t32 17z" fill="#dff1fb" stroke="#fff" stroke-width="3"/><path d="M-20-43q5-6 14-6" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="-7" y="-60" width="14" height="7" rx="3.5" fill="#ec8272"/>${smile(-24)}<circle cy="-7" r="4.5" fill="#fff"/><path d="M0-7l2-2.5" stroke="#ec8272" stroke-width="2" stroke-linecap="round"/>`,
  'Rice cooker': `<path d="M-20-40q0-22 20-22t20 22" fill="none" stroke="#efbf4a" stroke-width="4"/><path d="M-27-28q0-24 27-24t27 24v10q0 18-18 18h-18q-18 0-18-18z" fill="#fff"/><path d="M-27-29q0-23 27-23t27 23z" fill="#ffe08a"/><circle cy="-43" r="3" fill="#efbf4a"/>${smile(-19)}<rect x="-6" y="-9" width="12" height="5" rx="2.5" fill="#8fd3b8"/><g transform="translate(36 -27) rotate(9)"><path d="M-9.5-25Q-9.5-32 0-32T9.5-25V-14Q9.5-7 3-4.5V14Q3 17 0 17T-3 14V-4.5Q-9.5-7-9.5-14Z" fill="#e8b67c" stroke="#c98a4b" stroke-width="1.6" stroke-linejoin="round"/><g fill="#fff"><ellipse cx="-3.5" cy="-25" rx="3" ry="1.8" transform="rotate(-25 -3.5 -25)"/><ellipse cx="3.5" cy="-22" rx="3" ry="1.8" transform="rotate(30 3.5 -22)"/><ellipse cx="-2" cy="-18" rx="3" ry="1.8" transform="rotate(10 -2 -18)"/></g></g><path d="M23-18q5 5 11-1" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="34.5" cy="-20" r="4.5" fill="#fff"/>`,
};
export const gadget = (name) => `<svg class="appliance" viewBox="-43 -73 86 73" aria-hidden="true">${GADGETS[name] || GADGETS['Rice cooker']}</svg>`;

// A phone that is asleep, or awake and smiling.
export const screenIcon = (awake) => `<svg class="screen" viewBox="0 0 34 34" aria-hidden="true"><rect x="8" y="2.5" width="18" height="29" rx="4.5" fill="${INK}"/><rect x="10.2" y="5.5" width="13.6" height="22" rx="2" fill="${awake ? '#d9f3e8' : '#a89bc4'}"/><rect x="15" y="28.7" width="4" height="1.3" rx=".6" fill="#fff"/>${awake
  ? `<g fill="${INK}"><circle cx="13.8" cy="14.5" r="1.7"/><circle cx="20.2" cy="14.5" r="1.7"/></g><path d="M14.5 18.5q2.5 2.8 5 0" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/><g fill="#f79ab4"><circle cx="12" cy="18" r="1.4"/><circle cx="22" cy="18" r="1.4"/></g>`
  : `<g stroke="${INK}" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M12.3 15.5q1.5 1.6 3 0M18.7 15.5q1.5 1.6 3 0M16 20h2"/><path d="M27.5 4h4l-4 5h4" stroke-width="1.6"/></g>`}</svg>`;

/* ---------- Grandma's flowers: roses and hibiscus ---------- */
const around = (n, r, f, turn = 0) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2 + turn;
  return f((r * Math.cos(a)).toFixed(1), (r * Math.sin(a)).toFixed(1), (i * 360) / n);
}).join('');
const at = (x, y, k, r, art) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${art}</g>`;
const roseArt = around(5, 9.5, (x, y) => `<circle cx="${x}" cy="${y}" r="9.5" fill="#e36f8e" stroke="#c9506f" stroke-width="1.2"/>`) +
  '<circle r="12.500" fill="#e36f8e"/>' + around(5, 5.5, (x, y) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#f193aa" stroke="#d55f7e" stroke-width="1.1"/>`, 0.63) +
  '<circle r="6.500" fill="#f7adbf"/><path d="M-4.500 1.500a4.800 4.800 0 1 1 7.500 2.700M-1.800 1a2.200 2.200 0 1 1 3.200 1.300" fill="none" stroke="#c9506f" stroke-width="1.500" stroke-linecap="round"/>';
const hibiscusArt = around(5, 0, (x, y, d) => `<path transform="rotate(${d})" d="M0 0C-9-5-14-14-10.500-20q3-4.500 6-2.500 2-4 4.500-1.500 2.500-2.500 4.500 1.500 3-2 6 2.500C14-14 9-5 0 0z" fill="#ff9a86" stroke="#ea7467" stroke-width="1.200" stroke-linejoin="round"/><path transform="rotate(${d})" d="M0-5v-10" stroke="#ea7467" stroke-width="1.300" stroke-linecap="round"/>`) +
  '<circle r="6" fill="#c93f5c"/><path d="M0 0Q7-4 13-14" fill="none" stroke="#ffe9a8" stroke-width="2.600" stroke-linecap="round"/><g fill="#ffc64d"><circle cx="13.500" cy="-15" r="2.300"/><circle cx="9.500" cy="-13" r="1.800"/><circle cx="14" cy="-10" r="1.800"/><circle cx="9.500" cy="-6.500" r="1.500"/></g>';
const sprig = (x, y, r, k = 1) => at(x, y, k, r, '<path d="M0 0Q12-12 27 0 12 11 0 0z" fill="#8cc49a"/><path d="M3 0h17" stroke="#6aa97b" stroke-width="1.500" stroke-linecap="round"/>');

// The small mark beside each of her recipes
export const roseMark = `<svg class="rose-mark" viewBox="-20 -20 40 40" aria-hidden="true">${roseArt}</svg>`;
// Shown in the frame until there is a photo of her
export const bouquet = `<svg viewBox="0 0 100 124" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="100" height="124" fill="#f3eefb"/><g fill="none" stroke="#6aa97b" stroke-width="3" stroke-linecap="round"><path d="M50 108Q44 82 31 58M50 108V50M50 108Q56 84 70 62"/></g>${sprig(46, 90, 200, 0.8)}${sprig(54, 92, -24, 0.8)}${at(30, 54, 0.95, -14, hibiscusArt)}${at(71, 58, 0.85, 0, roseArt)}${at(50, 32, 0.8, 0, roseArt)}${at(53, 74, 0.72, 20, hibiscusArt)}<path d="M41 98h18l-4 9 6 11H39l6-11z" fill="#cbb7f2"/></svg>`;
// Flowers and a candle beside her photo on the shelf. The blooms turn and the flame flickers on hover.
const bloom = (art) => `<g class="bloom">${art}</g>`;
export const keepsakes = `<svg class="keepsakes" viewBox="0 0 172 150" aria-hidden="true">${sprig(30, 138, 205, 0.8)}${sprig(56, 140, -12, 0.9)}${sprig(24, 118, 250, 0.8)}${at(24, 111, 0.82, -12, bloom(hibiscusArt))}${at(20, 136, 0.72, 0, bloom(roseArt))}${at(46, 134, 0.8, 0, bloom(roseArt))}<g transform="translate(152 150)"><circle class="glow" cy="-55" r="20" fill="#fff3c4" opacity=".8"/><path class="flame" d="M0-68q9 11 0 19-9-8 0-19z" fill="#ffc64d"/><path d="M0-50v8" stroke="${INK}" stroke-width="2"/><rect x="-12" y="-42" width="24" height="38" rx="4" fill="#fffdfb"/><rect x="-18" y="-6" width="36" height="6" rx="3" fill="#d8b56a"/></g></svg>`;
// The garland under her photo on her page
export const garland = `<svg class="garland" viewBox="0 0 260 74" aria-hidden="true">${sprig(36, 40, 190)}${sprig(224, 40, -10)}${sprig(60, 54, 160)}${sprig(200, 54, 20)}${sprig(104, 50, 150, 0.9)}${sprig(158, 50, 30, 0.9)}${at(48, 38, 0.95, 0, roseArt)}${at(212, 38, 0.95, 0, roseArt)}${at(88, 44, 1.02, -16, hibiscusArt)}${at(172, 44, 1.02, 14, hibiscusArt)}${at(130, 42, 1.25, 0, roseArt)}</svg>`;
