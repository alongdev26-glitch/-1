// The floating island on the home screen. Each feature is tied to an element id (data-el)
// and shows once that element is discovered. Tapping a feature names the element.

const INK = '#3B2A1E';

const tree = (x, y, s = 1, cls = '') => `
  <g class="sway ${cls}" style="--d:${(3 + (x % 3)).toFixed(1)}s">
    <path d="M${x - 1.6},${y} L${x - 1},${y - 9 * s} L${x + 1},${y - 9 * s} L${x + 1.6},${y} Z" fill="#7A5230" stroke="${INK}" stroke-width=".8"/>
    <path d="M${x},${y - 25 * s} c${7 * s},0 ${10 * s},${5 * s} ${9 * s},${10 * s} c${3 * s},${3 * s} ${-1 * s},${9 * s} ${-6 * s},${8 * s} c${-2 * s},${2 * s} ${-7 * s},${2 * s} ${-8 * s},0 c${-6 * s},0 ${-8 * s},${-6 * s} ${-5 * s},${-9 * s} c${-1 * s},${-5 * s} ${4 * s},${-9 * s} ${10 * s},${-9 * s} Z"
      fill="url(#leafG)" stroke="${INK}" stroke-width="1"/>
  </g>`;

const pine = (x, y, s = 1) => `
  <g class="sway" style="--d:${(3.5 + (x % 2)).toFixed(1)}s">
    <rect x="${x - 1.2}" y="${y - 5 * s}" width="2.4" height="${5 * s}" fill="#6B4A2B"/>
    <path d="M${x},${y - 26 * s} L${x + 8 * s},${y - 5 * s} L${x - 8 * s},${y - 5 * s} Z" fill="#3F7A44" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>
  </g>`;

const house = (x, y, roof = '#B5452F', s = 1) => `
  <g>
    <rect x="${x - 8 * s}" y="${y - 10 * s}" width="${16 * s}" height="${10 * s}" fill="#EBD8B4" stroke="${INK}" stroke-width=".9"/>
    <path d="M${x - 10 * s},${y - 9.5 * s} L${x},${y - 19 * s} L${x + 10 * s},${y - 9.5 * s} Z" fill="${roof}" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>
    <rect x="${x - 2 * s}" y="${y - 6 * s}" width="${4 * s}" height="${6 * s}" fill="#7A5230"/>
    <rect class="win" x="${x + 3.5 * s}" y="${y - 7.5 * s}" width="${3 * s}" height="${3 * s}" fill="#9EC6D9" stroke="${INK}" stroke-width=".5"/>
  </g>`;

const sheep = (x, y, d) => `
  <g class="bob" style="--d:${d}s">
    <line x1="${x - 3}" y1="${y}" x2="${x - 3}" y2="${y + 3}" stroke="${INK}" stroke-width="1"/>
    <line x1="${x + 3}" y1="${y}" x2="${x + 3}" y2="${y + 3}" stroke="${INK}" stroke-width="1"/>
    <path d="M${x - 6},${y - 1} c-1,-4 3,-6 5,-5 c1,-2 5,-2 6,0 c3,-1 5,3 3,5 c1,3 -3,4 -5,3 c-2,1 -6,1 -7,0 c-3,0 -3,-3 -2,-3 Z" fill="#FBF7EE" stroke="${INK}" stroke-width=".8"/>
    <ellipse cx="${x + 7}" cy="${y - 3}" rx="2.2" ry="1.8" fill="${INK}"/>
  </g>`;

const person = (x, y, color, d, delay) => `
  <g class="walk" style="--d:${d}s;--delay:${delay}s">
    <circle cx="${x}" cy="${y - 9}" r="2" fill="#E8C49A" stroke="${INK}" stroke-width=".6"/>
    <path d="M${x - 2.4},${y - 2} L${x},${y - 7} L${x + 2.4},${y - 2} Z" fill="${color}" stroke="${INK}" stroke-width=".6"/>
    <line x1="${x - 1}" y1="${y - 2}" x2="${x - 1.4}" y2="${y + 1}" stroke="${INK}" stroke-width=".8"/>
    <line x1="${x + 1}" y1="${y - 2}" x2="${x + 1.4}" y2="${y + 1}" stroke="${INK}" stroke-width=".8"/>
  </g>`;

const cloud = (x, y, s, d, delay) => `
  <g class="drift" style="--d:${d}s;--delay:${delay}s">
    <path transform="translate(${x} ${y}) scale(${s})" d="M0,10 c-8,0 -8,-9 0,-9 c1,-7 12,-8 15,-2 c5,-4 13,0 11,5 c6,0 6,6 0,6 Z"
      fill="#FFFDF7" fill-opacity=".9" stroke="${INK}" stroke-opacity=".55" stroke-width="1"/>
  </g>`;

function buildSvg() {
  return `
<svg class="island-svg" viewBox="0 0 360 330" role="img" aria-label="האי שלי">
  <defs>
    <radialGradient id="skyDay" cx="50%" cy="45%" r="55%">
      <stop offset="0" stop-color="#CFE6F1" stop-opacity=".9"/><stop offset=".7" stop-color="#E7F1EF" stop-opacity=".45"/><stop offset="1" stop-color="#F4EBD9" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="skyDusk" cx="50%" cy="45%" r="55%">
      <stop offset="0" stop-color="#F6C9A0" stop-opacity=".9"/><stop offset=".7" stop-color="#E9B7B0" stop-opacity=".45"/><stop offset="1" stop-color="#F4EBD9" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="skyNight" cx="50%" cy="45%" r="55%">
      <stop offset="0" stop-color="#2A3766" stop-opacity=".95"/><stop offset=".72" stop-color="#25305A" stop-opacity=".6"/><stop offset="1" stop-color="#1B2340" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="rockG" cx="45%" cy="20%" r="80%">
      <stop offset="0" stop-color="#C4B49A"/><stop offset=".6" stop-color="#A5927A"/><stop offset="1" stop-color="#7E6C57"/>
    </radialGradient>
    <radialGradient id="surfRock" cx="50%" cy="40%" r="60%">
      <stop offset="0" stop-color="#C9C3B8"/><stop offset="1" stop-color="#9C958A"/>
    </radialGradient>
    <radialGradient id="surfEarth" cx="50%" cy="40%" r="60%">
      <stop offset="0" stop-color="#C9A774"/><stop offset="1" stop-color="#9C7A4B"/>
    </radialGradient>
    <radialGradient id="surfGrass" cx="50%" cy="40%" r="62%">
      <stop offset="0" stop-color="#A9CB72"/><stop offset=".75" stop-color="#7FAE4E"/><stop offset="1" stop-color="#5E8F3A"/>
    </radialGradient>
    <radialGradient id="waterG" cx="45%" cy="40%" r="60%">
      <stop offset="0" stop-color="#8FD0E6"/><stop offset=".7" stop-color="#3F9BC9"/><stop offset="1" stop-color="#2E7FB0"/>
    </radialGradient>
    <radialGradient id="leafG" cx="40%" cy="30%" r="70%">
      <stop offset="0" stop-color="#9BCB6A"/><stop offset="1" stop-color="#4E8A35"/>
    </radialGradient>
    <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/>
      <feDisplacementMap in="SourceGraphic" scale="3.2"/>
    </filter>
  </defs>

  <circle class="sky sky-day" cx="180" cy="150" r="175" fill="url(#skyDay)"/>
  <circle class="sky sky-dusk" cx="180" cy="150" r="175" fill="url(#skyDusk)"/>
  <circle class="sky sky-night" cx="180" cy="150" r="175" fill="url(#skyNight)"/>
  <g class="stars">
    ${[[60, 60], [110, 30], [250, 26], [300, 80], [40, 120], [330, 140], [200, 18], [150, 62], [280, 110]].map(([x, y], i) =>
      `<path class="twinkle" style="--delay:${(i * 0.37).toFixed(2)}s" d="M${x},${y - 3} L${x + .9},${y - .9} L${x + 3},${y} L${x + .9},${y + .9} L${x},${y + 3} L${x - .9},${y + .9} L${x - 3},${y} L${x - .9},${y - .9} Z" fill="#FFF3C4"/>`).join('')}
  </g>
  <g class="sun">
    <g class="spin-slow"><path d="M300,14 v-8 M300,66 v8 M274,40 h-8 M326,40 h8 M282,22 l-6,-6 M318,58 l6,6 M318,22 l6,-6 M282,58 l-6,6" stroke="#E0A526" stroke-width="2.4" stroke-linecap="round"/></g>
    <circle cx="300" cy="40" r="17" fill="#F6CB4C" stroke="${INK}" stroke-width="1.1"/>
  </g>
  <g class="moon"><path d="M306,24 a17,17 0 1 0 6,30 a13,13 0 1 1 -6,-30 Z" fill="#F3E9C6" stroke="${INK}" stroke-width="1"/></g>

  ${cloud(20, 52, 1.1, 70, -10)}
  ${cloud(120, 22, .8, 90, -55)}
  ${cloud(230, 74, .9, 80, -30)}
  <g class="tok-layer" data-zone="sky"></g>

  <g class="isl-bob">
    <g class="flyrock" style="--d:5s"><path d="M64,250 l9,-3 l6,6 l-6,8 l-8,-2 Z" fill="url(#rockG)" stroke="${INK}" stroke-width="1"/></g>
    <g class="flyrock" style="--d:6.5s;--delay:-2s"><path d="M298,236 l7,-2 l5,5 l-4,6 l-7,-1 Z" fill="url(#rockG)" stroke="${INK}" stroke-width="1"/></g>

    <g filter="url(#rough)">
      <path d="M40,150 C44,186 84,200 100,224 C116,250 150,254 165,284 C172,298 186,306 192,296 C201,280 214,262 238,248 C266,232 300,206 322,150 Z" fill="url(#rockG)" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M70,190 C100,200 120,198 150,214 M212,222 C238,214 262,206 290,192 M150,250 C165,256 182,258 205,252" fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width="1"/>
    </g>
    <g class="feat" data-el="tree">
      <path d="M130,196 c-2,10 2,18 -1,26 M230,206 c2,8 -1,16 1,24 M262,196 c-1,6 1,12 -1,18" fill="none" stroke="#6B4A2B" stroke-width="1" stroke-linecap="round"/>
    </g>
    <g class="feat" data-el="waterfall river">
      <path d="M50,160 C46,182 44,205 48,236" fill="none" stroke="#5FA9D3" stroke-width="5" stroke-linecap="round"/>
      <path class="flow" d="M50,160 C46,182 44,205 48,236" fill="none" stroke="#E6F5FB" stroke-width="2" stroke-dasharray="4 7" stroke-linecap="round"/>
      <circle class="mist" cx="48" cy="238" r="5" fill="#E6F5FB" fill-opacity=".8"/>
    </g>

    <path filter="url(#rough)" d="M40,150 A141,40 0 0 0 322,150 L322,161 A141,40 0 0 1 40,161 Z" fill="#8C6C45" stroke="${INK}" stroke-width="1.4"/>
    <ellipse class="surf" cx="181" cy="150" rx="141" ry="40" fill="url(#surfRock)" stroke="${INK}" stroke-width="1.6" filter="url(#rough)"/>
    <ellipse class="surf surf-earth" cx="181" cy="150" rx="139" ry="38.5" fill="url(#surfEarth)"/>
    <ellipse class="surf surf-grass feat" data-el="plant" cx="181" cy="150" rx="139" ry="38.5" fill="url(#surfGrass)"/>

    <g class="feat" data-el="sand beach"><ellipse cx="98" cy="153" rx="54" ry="24.5" fill="#E8D29C" stroke="${INK}" stroke-opacity=".5" stroke-width="1" filter="url(#rough)"/></g>
    <g class="feat" data-el="sea">
      <ellipse cx="98" cy="153" rx="46" ry="19.5" fill="url(#waterG)" stroke="${INK}" stroke-width="1.1" filter="url(#rough)"/>
      <path class="ripple" d="M74,150 q4,-3 8,0 q4,3 8,0 M104,160 q4,-3 8,0 q4,3 8,0" fill="none" stroke="#E6F5FB" stroke-width="1.2" stroke-linecap="round"/>
    </g>
    <g class="feat" data-el="fish"><g class="jump"><path d="M108,152 c3,-3 7,-3 9,0 l3,-2 l0,4 l-3,-2 c-2,3 -6,3 -9,0 Z" fill="#E8833A" stroke="${INK}" stroke-width=".6"/></g></g>
    <g class="tok-layer" data-zone="sea"></g>
    <g class="feat" data-el="mud"><path d="M126,180 c3,-5 14,-6 19,-2 c4,3 0,7 -6,7 c-5,1 -15,0 -13,-5 Z" fill="#6B4E2E" stroke="${INK}" stroke-width=".8"/><ellipse cx="134" cy="181" rx="2" ry="1" fill="#8F6E47"/></g>

    <g class="feat" data-el="city">
      <rect x="150" y="84" width="14" height="40" fill="#CFC5B3" stroke="${INK}" stroke-width=".9"/>
      <rect x="166" y="70" width="16" height="54" fill="#B7C2CF" stroke="${INK}" stroke-width=".9"/>
      <path d="M174,70 v-8" stroke="${INK}" stroke-width="1"/>
      <rect x="184" y="90" width="13" height="34" fill="#D9C6A5" stroke="${INK}" stroke-width=".9"/>
      <rect x="199" y="78" width="15" height="46" fill="#C9B9C9" stroke="${INK}" stroke-width=".9"/>
      <rect x="216" y="96" width="11" height="28" fill="#CFC5B3" stroke="${INK}" stroke-width=".9"/>
      ${[[153, 90], [158, 90], [153, 100], [158, 100], [169, 78], [176, 78], [169, 88], [176, 88], [169, 98], [176, 98], [187, 96], [192, 96], [202, 84], [208, 84], [202, 94], [208, 94], [202, 104], [208, 104], [219, 102]].map(([x, y]) => `<rect class="win" x="${x}" y="${y}" width="3" height="4" fill="#8FB3C9"/>`).join('')}
    </g>
    <g class="feat" data-el="wall">
      <path d="M134,128 L134,119 L138,119 L138,122 L144,122 L144,119 L148,119 L148,122 L154,122 L154,119 L158,119 L158,122 L164,122 L164,119 L168,119 L168,122 L174,122 L174,119 L178,119 L178,122 L184,122 L184,119 L188,119 L188,122 L194,122 L194,119 L198,119 L198,122 L204,122 L204,119 L208,119 L208,122 L214,122 L214,119 L218,119 L218,122 L224,122 L224,119 L228,119 L228,122 L234,122 L234,119 L240,119 L240,128 Z" fill="#CDAE82" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>
    </g>
    <g class="feat" data-el="tower">
      <rect x="126" y="108" width="10" height="22" fill="#D6BC92" stroke="${INK}" stroke-width=".9"/><path d="M124,108 L131,97 L138,108 Z" fill="#8C2F45" stroke="${INK}" stroke-width=".9"/>
      <rect x="238" y="108" width="10" height="22" fill="#D6BC92" stroke="${INK}" stroke-width=".9"/><path d="M236,108 L243,97 L250,108 Z" fill="#8C2F45" stroke="${INK}" stroke-width=".9"/>
      <path d="M243,97 v-6 l5,2 l-5,2" fill="#E0A526" stroke="${INK}" stroke-width=".6"/>
    </g>

    <g class="feat" data-el="windmill">
      <path d="M120,128 L123,104 L129,104 L132,128 Z" fill="#E7D3AE" stroke="${INK}" stroke-width=".9"/>
      <path d="M121,104 L126,97 L131,104 Z" fill="#B5452F" stroke="${INK}" stroke-width=".8"/>
      <g class="blades"><path d="M126,104 L126,88 L129,89 L127,104 M126,104 L142,104 L141,107 L126,105 M126,104 L126,120 L123,119 L125,104 M126,104 L110,104 L111,101 L126,103" fill="#F4EBD9" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/></g>
    </g>
    <g class="feat" data-el="forest">${pine(238, 128, 1)}${pine(262, 124, 1.1)}${pine(286, 132, .95)}</g>
    <g class="feat" data-el="tree">${tree(250, 134, 1)}${tree(274, 138, 1.1)}${tree(295, 146, .9)}</g>
    <g class="feat" data-el="village">${house(205, 134, '#9C4A2E', .9)}${house(230, 143, '#B5452F', .85)}${house(150, 136, '#8A5A2E', .85)}</g>
    <g class="feat" data-el="hut"><path d="M146,152 L156,134 L166,152 Z" fill="#C9A66B" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/><path d="M151,145 L161,145 M149,149 L163,149" stroke="${INK}" stroke-opacity=".5" stroke-width=".7"/><path d="M154,152 v-4 a2,2 0 0 1 4,0 v4" fill="#5A3E24"/></g>
    <g class="feat" data-el="house">${house(180, 145)}<g class="smoke-puffs"><circle class="puff" cx="184" cy="128" r="2.4"/><circle class="puff" style="--delay:-1.2s" cx="184" cy="128" r="2.4"/></g></g>
    <g class="feat" data-el="well"><ellipse cx="244" cy="157" rx="6" ry="2.6" fill="#8C8577" stroke="${INK}" stroke-width=".8"/><rect x="238" y="151" width="12" height="6" fill="#A79F90" stroke="${INK}" stroke-width=".8"/><path d="M239,151 v-8 M249,151 v-8 M236,144 L244,139 L252,144 Z" fill="#9C4A2E" stroke="${INK}" stroke-width=".8"/></g>
    <g class="feat" data-el="campfire">
      <path d="M201,164 L213,160 M201,160 L213,164" stroke="#6B4A2B" stroke-width="2" stroke-linecap="round"/>
      <path class="flame" d="M207,161 c-4,-2 -3,-6 0,-10 c1,3 4,4 3,7 c1,-1 1,-2 1,-3 c2,3 1,6 -4,6 Z" fill="#F29A2E" stroke="#C4501D" stroke-width=".6"/>
      <g class="smoke-puffs"><circle class="puff" cx="207" cy="150" r="2"/><circle class="puff" style="--delay:-1.5s" cx="207" cy="150" r="2"/></g>
    </g>
    <g class="feat" data-el="human">${person(190, 168, '#8C2F45', 7, 0)}${person(222, 166, '#2E4E7E', 9, -3)}</g>
    <g class="feat" data-el="flower">
      ${[[162, 162, '#E86A92'], [172, 158, '#F2C230'], [258, 160, '#E86A92'], [266, 168, '#FFFFFF'], [196, 178, '#B07AE0'], [118, 128, '#F2C230']].map(([x, y, c]) =>
        `<g><line x1="${x}" y1="${y}" x2="${x}" y2="${y + 4}" stroke="#4E8A35" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="2.1" fill="${c}" stroke="${INK}" stroke-width=".5"/><circle cx="${x}" cy="${y}" r=".8" fill="#E0A526"/></g>`).join('')}
    </g>
    <g class="feat" data-el="grass"><path d="M150,168 l1,-4 l1,4 M240,176 l1,-4 l1,4 M270,154 l1,-4 l1,4 M110,180 l1,-4 l1,4 M290,165 l1,-4 l1,4 M215,183 l1,-4 l1,4" fill="none" stroke="#3F7A2E" stroke-width="1" stroke-linecap="round"/></g>
    <g class="feat" data-el="sheep">${sheep(168, 176, 2.4)}${sheep(184, 181, 3.1)}</g>
    <g class="feat" data-el="field">
      <path d="M210,175 L268,166 L285,172 L230,184 Z" fill="#B49A55" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>
      <path d="M216,176 L273,168 M222,179 L278,170 M226,182 L282,171" stroke="#8C7533" stroke-width=".8"/>
    </g>
    <g class="feat" data-el="wheat">
      ${[216, 224, 232, 240, 248, 256, 264, 272].map((x, i) => {
        const y = 177 - i * 1.1;
        return `<g class="sway" style="--d:${(2.2 + (i % 3) * 0.4).toFixed(1)}s"><line x1="${x}" y1="${y}" x2="${x}" y2="${y - 7}" stroke="#B98B1F" stroke-width=".9"/><ellipse cx="${x}" cy="${y - 8}" rx="1.4" ry="2.6" fill="#E9C04A" stroke="#B98B1F" stroke-width=".5"/></g>`;
      }).join('')}
    </g>
    <g class="feat" data-el="port"><path d="M126,158 L150,158 L150,161 L126,161 Z" fill="#9A7448" stroke="${INK}" stroke-width=".8"/><path d="M130,161 v4 M138,161 v4 M146,161 v4" stroke="${INK}" stroke-width=".9"/></g>
    <g class="feat" data-el="ship boat">
      <g class="bob" style="--d:3s">
        <path d="M74,152 L98,152 L94,158 L78,158 Z" fill="#8A5A2E" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>
        <line x1="86" y1="152" x2="86" y2="134" stroke="${INK}" stroke-width="1"/>
        <path d="M87,135 L97,149 L87,149 Z" fill="#FBF7EE" stroke="${INK}" stroke-width=".8"/>
        <path d="M85,137 L77,149 L85,149 Z" fill="#F0E2C2" stroke="${INK}" stroke-width=".8"/>
      </g>
    </g>
    <g class="feat" data-el="rocket">
      <path d="M300,166 L316,166 L313,162 L303,162 Z" fill="#8C8577" stroke="${INK}" stroke-width=".8"/>
      <g class="launch">
        <path class="exhaust" d="M306,162 c0,5 2,9 2,12 c0,-3 2,-7 2,-12 Z" fill="#F29A2E"/>
        <path d="M308,132 c4,5 5,14 4,28 L304,160 c-1,-14 0,-23 4,-28 Z" fill="#F6F1E6" stroke="${INK}" stroke-width=".9"/>
        <path d="M304,152 L300,162 L304,160 Z M312,152 L316,162 L312,160 Z" fill="#B5452F" stroke="${INK}" stroke-width=".7"/>
        <circle cx="308" cy="144" r="2" fill="#5E9CC4" stroke="${INK}" stroke-width=".6"/>
      </g>
    </g>
    <g class="tok-layer" data-zone="land"></g>
  </g>
  <g class="fx-layer"></g>

  <g class="feat" data-el="bird">
    <g class="fly" style="--d:16s"><path d="M0,0 q4,-4 8,0 q4,-4 8,0" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round" transform="translate(40 76)"/></g>
    <g class="fly" style="--d:21s;--delay:-8s"><path d="M0,0 q3,-3 6,0 q3,-3 6,0" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" transform="translate(30 96)"/></g>
  </g>
</svg>`;
}

export const STAGES = [
  { need: [], text: 'סלע ריק שמרחף בשמיים' },
  { need: ['mud', 'sea', 'sand'], text: 'ים, חול ובוץ' },
  { need: ['plant'], text: 'צמחייה ראשונה' },
  { need: ['fish', 'bird', 'sheep', 'animal'], text: 'האי מתמלא בחיים' },
  { need: ['human'], text: 'האדם הראשון הגיע' },
  { need: ['field', 'house', 'village'], text: 'כפר של חקלאים ובונים' },
  { need: ['city'], text: 'עיר משגשגת' },
];

export function stageOf(has) {
  let s = 0;
  STAGES.forEach((st, i) => { if (i && st.need.some((id) => has.has(id))) s = i; });
  return s;
}

export function timeOfDay(d = new Date()) {
  const h = d.getHours() + d.getMinutes() / 60;
  if (h >= 6.5 && h < 18) return 'day';
  if ((h >= 18 && h < 19.75) || (h >= 5.25 && h < 6.5)) return 'dusk';
  return 'night';
}

// ---------- Every other element: a small figure in the sky, in the sea or on land ----------

const SEA = new Set(['fish', 'whale', 'shark', 'dolphin', 'octopus', 'algae', 'lily', 'raft', 'sail', 'submarine', 'wave',
  'tsunami', 'iceberg', 'turtle', 'frog', 'penguin', 'ocean', 'reed', 'net', 'rod', 'fisherman', 'snail']);
const AIR = new Set(['eagle', 'owl', 'bat', 'dove', 'phoenix', 'dragon', 'butterfly', 'bee', 'insect', 'airplane', 'helicopter',
  'balloon', 'drone', 'satellite', 'spacestation', 'alien', 'pilot', 'astronaut', 'smoke', 'steam', 'dust', 'energy',
  'lightning', 'cloud', 'rain', 'snow', 'hail', 'fog', 'storm', 'thunder', 'rainbow', 'wind', 'tornado', 'hurricane',
  'sandstorm', 'cold', 'sky']);
const SKY_GROUPS = new Set(['space']);
const MAX = { sky: 16, sea: 8, land: 24 };

function zoneOf(id, group) {
  if (SEA.has(id)) return 'sea';
  if (AIR.has(id) || SKY_GROUPS.has(group)) return 'sky';
  return 'land';
}

const inEllipse = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const SLOTS = { sky: [], sea: [], land: [] };
for (let y = 24; y <= 104; y += 20) {
  for (let x = 26 + ((y / 20) % 2) * 14; x <= 336; x += 28) {
    if (Math.hypot(x - 300, y - 40) < 34) continue; // the sun / moon
    if (x > 138 && x < 238 && y > 54) continue; // the city skyline
    SLOTS.sky.push([x, y]);
  }
}
for (let y = 146; y <= 162; y += 8) for (let x = 66; x <= 132; x += 13) if (inEllipse(x, y, 98, 153, 40, 15)) SLOTS.sea.push([x, y]);
for (let y = 130; y <= 184; y += 10) {
  for (let x = 62 + ((y / 10) % 2) * 8; x <= 306; x += 16) {
    if (!inEllipse(x, y, 181, 151, 130, 34)) continue;
    if (inEllipse(x, y, 98, 153, 60, 28)) continue; // the beach and the sea
    SLOTS.land.push([x, y]);
  }
}

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

let instances = 0;
/** Gives every gradient/filter id a per-island suffix, so two islands on one page never share defs. */
function uniqueIds(svg) {
  const n = ++instances;
  return svg.replace(/id="([\w-]+)"/g, `id="$1-${n}"`).replace(/url\(#([\w-]+)\)/g, `url(#$1-${n})`);
}

export class Island {
  /** infoOf(id) returns { icon, group } for elements without a drawn feature. */
  constructor(host, { nameOf, infoOf, onTap } = {}) {
    this.host = host;
    this.nameOf = nameOf;
    this.infoOf = infoOf;
    this.onTap = onTap;
    host.innerHTML = uniqueIds(buildSvg()) + '<div class="isl-bubble" hidden></div>';
    this.svg = host.querySelector('svg');
    this.bubble = host.querySelector('.isl-bubble');
    this.featured = new Set([...this.svg.querySelectorAll('.feat')].flatMap((g) => g.dataset.el.split(' ')));
    this.svg.addEventListener('click', (e) => this.tap(e));
    this.updateTime();
    this.clock = setInterval(() => this.updateTime(), 60000);
  }

  /** has: Set of discovered ids; order: ids in the order they were found (newest last). */
  update(has, order = [...has]) {
    this.has = has;
    for (const g of this.svg.querySelectorAll('.feat')) {
      const ids = g.dataset.el.split(' ');
      g.classList.toggle('on', ids.some((id) => has.has(id)));
    }
    const earthy = ['mud', 'sea', 'sand', 'plant'].some((id) => has.has(id));
    this.svg.classList.toggle('earthy', earthy);
    this.svg.classList.toggle('launching', has.has('space'));
    if (this.infoOf) this.placeTokens(order);
  }

  placeTokens(order) {
    const START = new Set(['fire', 'water', 'earth', 'air']);
    const byZone = { sky: [], sea: [], land: [] };
    for (const id of order) {
      if (START.has(id) || this.featured.has(id)) continue;
      const info = this.infoOf(id);
      if (info) byZone[zoneOf(id, info.group)].push([id, info]);
    }
    for (const zone of Object.keys(byZone)) {
      const list = byZone[zone].slice(-MAX[zone]);
      const slots = SLOTS[zone];
      const used = new Set();
      const items = list.map(([id, info]) => {
        let k = hash(id) % slots.length;
        while (used.has(k)) k = (k + 1) % slots.length;
        used.add(k);
        return { id, info, x: slots[k][0], y: slots[k][1] };
      });
      if (zone === 'land') items.sort((a, b) => a.y - b.y); // nearer figures drawn in front
      const size = zone === 'sky' ? 15 : zone === 'sea' ? 12 : 13;
      this.svg.querySelector(`.tok-layer[data-zone="${zone}"]`).innerHTML = items.map(({ id, info, x, y }, i) => `
        <g class="feat on tok tok-${zone}" data-el="${id}" style="--d:${(3 + (hash(id) % 30) / 10).toFixed(1)}s;--delay:-${i % 5}s">
          ${zone === 'land' ? `<ellipse cx="${x}" cy="${y + size * 0.45}" rx="${size * 0.42}" ry="${size * 0.14}" fill="#3B2A1E" fill-opacity=".22"/>` : ''}
          ${zone === 'sea' ? `<ellipse cx="${x}" cy="${y + size * 0.35}" rx="${size * 0.55}" ry="${size * 0.16}" fill="none" stroke="#E6F5FB" stroke-width=".9"/>` : ''}
          <text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central">${info.icon}</text>
        </g>`).join('');
    }
  }

  /** Plays the arrival of a newly created element: it lands, splashes or twinkles into place. */
  arrive(id, { label = false } = {}) {
    const node = this.svg.querySelector(`.tok[data-el="${id}"]`) ||
      [...this.svg.querySelectorAll('.feat:not(.tok)')].find((g) => g.dataset.el.split(' ').includes(id));
    if (!node) return false;
    const zone = node.classList.contains('tok-sky') ? 'sky' : node.classList.contains('tok-sea') ? 'sea' : 'land';
    node.classList.remove('arrive', 'arrive-sky', 'arrive-sea');
    void node.getBoundingClientRect();
    node.classList.add(zone === 'land' ? 'arrive' : `arrive-${zone}`);
    let box;
    try { box = node.getBBox(); } catch { box = null; }
    if (box && box.width) {
      const cx = box.x + box.width / 2;
      const cy = zone === 'land' ? box.y + box.height : box.y + box.height / 2;
      const fx = this.svg.querySelector('.fx-layer');
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      const rays = Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return `<path class="spark" style="--x:${(Math.cos(a) * 16).toFixed(1)}px;--y:${(Math.sin(a) * 11).toFixed(1)}px" d="M${cx},${cy - 2.5} L${cx + .8},${cy - .8} L${cx + 2.5},${cy} L${cx + .8},${cy + .8} L${cx},${cy + 2.5} L${cx - .8},${cy + .8} L${cx - 2.5},${cy} L${cx - .8},${cy - .8} Z" fill="${i % 2 ? '#F6CB4C' : '#FFF3C4'}"/>`;
      }).join('');
      const ringColor = zone === 'sea' ? '#E6F5FB' : '#E0A526';
      g.innerHTML = `<ellipse class="ring" cx="${cx}" cy="${cy}" rx="${Math.max(10, box.width * 0.7)}" ry="${Math.max(4, box.width * 0.25)}" fill="none" stroke="${ringColor}" stroke-width="1.6"/>${rays}`;
      fx.append(g);
      setTimeout(() => g.remove(), 1600);
    }
    node.classList.add('just');
    clearTimeout(node._t);
    node._t = setTimeout(() => node.classList.remove('arrive', 'arrive-sky', 'arrive-sea', 'just'), 3200);
    if (label) setTimeout(() => this.label(node, id), 950);
    return true;
  }

  /** A name tag pointing at a feature, used when something new arrives. */
  label(node, id) {
    const r = node.getBoundingClientRect();
    const h = this.host.getBoundingClientRect();
    if (!r.width) return;
    const below = r.top - h.top < 56;
    this.bubble.innerHTML = this.nameOf(id);
    this.bubble.classList.toggle('below', below);
    this.bubble.style.left = `${r.left - h.left + r.width / 2}px`;
    this.bubble.style.top = `${below ? r.bottom - h.top : r.top - h.top}px`;
    this.bubble.hidden = false;
    this.bubble.classList.remove('pop');
    void this.bubble.offsetWidth;
    this.bubble.classList.add('pop');
    clearTimeout(this.bt);
    this.bt = setTimeout(() => { this.bubble.hidden = true; }, 2600);
  }

  updateTime() {
    const t = timeOfDay();
    this.svg.classList.remove('t-day', 't-dusk', 't-night');
    this.svg.classList.add('t-' + t);
  }

  destroy() { clearInterval(this.clock); }

  tap(e) {
    const g = e.target.closest('.feat.on');
    if (!g) { this.bubble.hidden = true; return; }
    const id = g.dataset.el.split(' ').find((x) => this.has.has(x));
    const r = this.host.getBoundingClientRect();
    this.bubble.innerHTML = this.nameOf(id);
    this.bubble.classList.remove('below');
    this.bubble.style.left = `${e.clientX - r.left}px`;
    this.bubble.style.top = `${e.clientY - r.top}px`;
    this.bubble.hidden = false;
    this.bubble.classList.remove('pop');
    void this.bubble.offsetWidth;
    this.bubble.classList.add('pop');
    clearTimeout(this.bt);
    this.bt = setTimeout(() => { this.bubble.hidden = true; }, 2200);
    this.onTap?.(id);
  }
}
