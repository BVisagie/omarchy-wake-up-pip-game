// The contact edge of the rail, drum and basket is y=0. The feather hangs
// from its quill. All other parts rotate about the middle of the drawing.
function propDefs() {
  const stops = colors => colors.split(' ').map((color, i, all) =>
    `<stop offset="${i / (all.length - 1)}" stop-color="#${color}"/>`).join('');
  const linear = (name, colors, direction = 'x2="0" y2="1"') =>
    `<linearGradient id="pr-${name}" ${direction}>${stops(colors)}</linearGradient>`;
  const across = (name, colors) => linear(name, colors, 'x2="1" y2="0"');
  const round = (name, colors) =>
    `<radialGradient id="pr-${name}" cx=".31" cy=".23" r=".81">${stops(colors)}</radialGradient>`;
  return `<defs>
    ${linear('maple', 'ffdf94 f8ab59 db7838 b4502d 753427')}
    ${linear('reed', 'ffeb9e ffc061 dc8035 b4502d')}
    ${linear('brass', 'fff3a7 ffd762 efa034 b75b28')}
    ${across('gold', 'b05926 f8ac34 fff19a ffc24a de7728')}
    ${across('copper', '8c3c2e e48542 ffc16d dc6939 84312a')}
    ${round('rivet', 'fffcd1 ffd762 eb8835 a34226')}
    ${linear('red', 'ff996e fc5a42 d73336 9c243c')}
    ${linear('mint', 'c1ffbd 69dfac 33b399 217782')}
    ${linear('teal', '65cbbb 269c98 18627a 153c58')}
    ${round('ruby', 'ffbf7c ff7451 f54336 c12438 8c2342')}
    ${round('iron', '9db3c7 5d7495 3c4867 25273e 191e36')}
    ${round('peel', 'fff18a ffb32e ff821b e65320 b33827')}
    ${linear('lemon', 'fff5b0 ffda65 f8a43c')}
    ${linear('paper', 'fffde1 fff0b2 f7b969')}
    ${linear('crumb', 'fff2b0 ffd580 ed954c')}
    ${round('baked', 'ffce70 f79b3c d76127 923826')}
    ${across('silver', '508296 94cbd0 ffffd9 c2e5df 86b8c5 5784a0 36516f')}
    ${round('china', 'fffce1 d9f5e8 98dcdf 629bb8 426594')}
    ${round('water', 'edfff9 98faff 54cdf3 438ddd 395590')}
    ${linear('glass', 'ffffff 98f2ff 5093cb', 'x2=".16" y2="1"')}
    ${linear('puff', 'fff9de ddf9f1 abdde8 80aacc')}
  </defs>`;
}

function prop(kind) {
  const wood = '#582d2c', ink = '#182f43';
  const group = body => `<g stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
  const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');
  const radial = (count, draw) => repeat(count, i =>
    `<g transform="rotate(${i * 360 / count})">${draw(i)}</g>`);
  const screw = (x, y, scale = 1, angle = -30) => `
    <g transform="translate(${x} ${y}) scale(${scale})">
      <circle r="10.5" fill="#572934"/>
      <circle cy="-1" r="8" fill="url(#pr-rivet)"/>
      <path d="M-5 -1H5" transform="rotate(${angle} 0 -1)" stroke="#853a25" stroke-width="2.8"/>
    </g>`;
  switch (kind) {
    case 'rail':
      // A narrow shadow under the lower edge keeps the rail clear of
      // whatever crosses behind it.
      return group(`
        <rect x="-187" y="8" width="374" height="33" rx="14" fill="#0c1b2b" opacity=".42"/>
        <rect x="-188" y="2" width="376" height="34" rx="14" fill="url(#pr-maple)" stroke="${wood}" stroke-width="4"/>
        <path d="M-176 7H176" stroke="#ffe59a" stroke-width="6"/>
        <path d="M-159 12H91M109 12H174" stroke="#ffe09b" stroke-width="2" opacity=".8"/>
        <g fill="none" stroke="#8e3825" stroke-width="2.5" opacity=".65">
          <path d="M-146 24Q-83 15 -52 20T27 21Q54 16 70 21T147 19M-101 28Q-53 24 -13 28M85 28L124 26"/>
          <path d="M29 24Q50 17 61 24Q48 29 29 24Z"/>
        </g>
        <path d="M-185 21Q-184 31 -174 31H175" fill="none" stroke="#ffaf66" stroke-width="2" opacity=".52"/>
        ${screw(-168,21,.95,-21)}${screw(168,21,.95,-44)}`);
    case 'drum':
      return group(`
        ${[-72,72].map(x => `<rect x="${x-14}" y="67" width="28" height="23" rx="10" fill="url(#pr-maple)" stroke="#432938" stroke-width="4"/>`).join('')}
        <rect x="-97" y="9" width="194" height="63" rx="13" fill="url(#pr-red)" stroke="#562638" stroke-width="5"/>
        <path d="M-91 21H91V58H79V28H-91Z" fill="#99203b" opacity=".46"/>
        <path d="M-85 30V53" stroke="#ffb57d" stroke-width="5" opacity=".58"/>
        <path d="M-87 60L-65 18 -43 60 -21 18 0 60 21 18 43 60 65 18 87 60" fill="none" stroke="#aa3b33" stroke-width="9"/>
        <path d="M-87 58L-65 16 -43 58 -21 16 0 58 21 16 43 58 65 16 87 58" fill="none" stroke="#ffd573" stroke-width="6"/>
        <rect x="-101" y="56" width="202" height="18" rx="9" fill="url(#pr-gold)" stroke="#632d30" stroke-width="4"/>
        <rect x="-105" y="2" width="210" height="20" rx="10" fill="url(#pr-gold)" stroke="#632d30" stroke-width="4"/>
        <path d="M-97 7H97" stroke="#fff1bc" stroke-width="8"/>
        <path d="M-92 60H91" stroke="#ffe795" stroke-width="2.5"/>
        ${repeat(5,i => `<circle cx="${(i-2)*43}" cy="66" r="3.1" fill="#ab4b27"/><circle cx="${(i-2)*43-1}" cy="65" r="1.7" fill="#ffe893"/>`)}`);
    case 'ball':
      return group(`
        <circle r="28" fill="url(#pr-ruby)" stroke="#70263a" stroke-width="4"/>
        <path d="M-18 17Q1 32 19 13" fill="none" stroke="#ff7956" stroke-width="2.4" opacity=".62"/>
        <ellipse cx="-11" cy="-13" rx="9" ry="5.6" transform="rotate(-36 -11 -13)" fill="#fff5c8"/>
        <circle cx="2" cy="-18" r="2.2" fill="#ffe9ae"/>`);
    case 'heavy':
      return group(`
        <circle r="32" fill="url(#pr-iron)" stroke="#141c31" stroke-width="4"/>
        <path d="M-30 -3A30 30 0 0 1 4 -30M13 27Q25 21 28 10" fill="none" stroke="#aec4cf" stroke-width="2" opacity=".8"/>
        <g transform="rotate(-21)">
          <path d="M-31 -6Q0 3 31 -6V5Q1 16 -31 5Z" fill="url(#pr-copper)" stroke="#231f32" stroke-width="3"/>
          <path d="M-27 -4Q0 3 27 -4" fill="none" stroke="#ffd58d" stroke-width="2"/>
          ${[-20,0,20].map(x=>`<circle cx="${x}" cy="${x ? 3 : 5}" r="2.6" fill="#68343a"/><circle cx="${x-.6}" cy="${x ? 2 : 4}" r="1.6" fill="#ffdf92"/>`).join('')}
        </g>
        <path d="M-18 -14Q-14 -20 -6 -21" fill="none" stroke="#d7ece6" stroke-width="5"/>
        <path d="M-11 13v9m11 -9v9m11 -9v9" stroke="#fff1bc" stroke-width="5"/>`);
    case 'light':
      return group(`
        <circle r="16.5" fill="none" stroke="${ink}" stroke-width="15"/>
        <circle r="16.5" fill="none" stroke="url(#pr-mint)" stroke-width="9"/>
        <path d="M-15 -9Q-11 -16 -4 -17M3 13Q10 11 12 6" fill="none" stroke="#ffffc2" stroke-width="3.6"/>
        <path d="M0 12v9" stroke="#14364b" stroke-width="9"/><path d="M0 12v9" stroke="#fff1bc" stroke-width="5"/>`);
    case 'orange':
      return group(`
        <circle cy="2" r="26.2" transform="scale(1.0714 1)" fill="url(#pr-peel)" stroke="#783529" stroke-width="3.6"/>
        <path d="M-7 -16Q-3 -14 5 -19M-2 -17Q-1 -24 -6 -28" fill="none" stroke="#864728" stroke-width="3.8"/>
        <path d="M0 -20Q9 -33 26 -25Q17 -9 0 -20Z" fill="url(#pr-mint)" stroke="#294333" stroke-width="3"/>
        <path d="M3 -20L16 -23" stroke="#d2ee83" stroke-width="2"/>
        <path d="M-17 -5Q-16 -9 -12 -11" stroke="#fff2a1" stroke-width="5" fill="none"/>
        <path d="M7 12h.2M12 16h.2M15 8h.2M19 3h.2M3 19h.2M-16 9h.2M-12 15h.2" stroke="#a73e1c" stroke-width="3" opacity=".55"/>`);
    case 'basket':
      return group(`
        <path d="M-99 8Q-84 60 -35 60H35Q84 60 99 8Z" fill="url(#pr-maple)" stroke="${wood}" stroke-width="4"/>
        <path d="M-92 16Q0 35 92 16L86 26Q0 44 -86 26Z" fill="#6c2e2a" opacity=".62"/>
        <g fill="none">
          <path d="M-74 17L-58 52M-38 20L-30 56M0 21V56M38 20L30 56M74 17L58 52" stroke="#813d26" stroke-width="9"/>
          <path d="M-74 18L-58 52M-39 20L-32 56M-2 23V56M36 22L28 56M72 20L56 52" stroke="#df853c" stroke-width="3"/>
          <path d="M-81 32Q0 48 81 32" stroke="#743324" stroke-width="12"/>
          <path d="M-81 31Q0 47 81 31" stroke="#ffbd60" stroke-width="8"/>
          <path d="M-81 29Q0 45 81 29" stroke="#ffe189" stroke-width="2.4"/>
          <path d="M-94.5 10.5Q0 24 94.5 10.5" stroke="${wood}" stroke-width="21"/>
          <path d="M-94.5 10.5Q0 24 94.5 10.5" stroke="#f9aa4c" stroke-width="13"/>
          <path d="M-94.5 7.5Q0 21 94.5 7.5" stroke="#ffe593" stroke-width="5"/>
          ${repeat(9,i=>`<path d="M-2 5L2 -5" transform="translate(${(i-4)*21} ${17-.35*(i-4)**2})" stroke="#ad5426" stroke-width="3" opacity=".64"/>`)}
        </g>
        <rect x="-38" y="52" width="76" height="8" rx="4" fill="url(#pr-gold)" stroke="#722f24" stroke-width="2"/>`);
    case 'feather':
      return group(`
        <path d="M0 5L-1 27" stroke="#ffd074" stroke-width="6"/>
        <path d="M0 10Q-31 16 -26 48L-17 46 -24 54 -19 66 -11 61 -15 72Q-9 82 1 88Q18 73 21 62L14 56 24 57Q31 36 20 24L13 25 16 19Q8 11 0 10Z" fill="url(#pr-mint)" stroke="${ink}" stroke-width="4"/>
        <path d="M-1 12Q8 19 10 32L6 29Q12 43 4 60Q12 43 22 40Q22 32 16 28L18 35Q10 15 -1 12" fill="#bdffc0"/>
        <path d="M-15 26Q-20 33 -20 40L-9 46Q-14 40 -15 26M-12 58L-4 68Q-3 74 1 83Q-10 73 -12 58" fill="#218688"/>
        <path d="M0 6Q-8 43 1 81M-3 40L-15 31M-3 58L10 43M-2 67L-9 60" stroke="#fff8c5" stroke-width="3.5" fill="none"/>
        ${screw(0,7.5,.714)}`);
    case 'wheel': {
      const papers = ['red','lemon','mint','paper'];
      const folds = ['#b52e48','#ec8137','#16847f','#ce8a50'];
      return group(`
        ${radial(4,i=>`
          <path d="M0 0L-69 -62Q9 -82 25 -37Z" fill="url(#pr-${papers[i]})" stroke="${ink}" stroke-width="3.6"/>
          <path d="M-56 -61Q-25 -67 -9 -62L-29 -59Z" fill="#ffffd9" opacity=".58"/>
          <path d="M-54 -53L-15 -18 -8 -29Z" fill="#932842" opacity=".16"/>
          <path d="M0 0Q-30 -48 25 -37Q35 -6 0 0Z" fill="${folds[i]}" stroke="${ink}" stroke-width="3.6"/>
          <path d="M-5 -29Q-2 -37 14 -35" fill="none" stroke="#fff4b1" stroke-width="3" opacity=".55"/>`)}
        ${screw(0,0,1.15)}`);
    }
    case 'fan':
      return group(`
        <circle r="62.6" fill="url(#pr-teal)" stroke="${ink}" stroke-width="4.8"/>
        <circle r="54" fill="#172f47" stroke="#153046" stroke-width="3"/>
        <circle r="55" fill="none" stroke="url(#pr-brass)" stroke-width="4"/>
        <g fill="none" stroke="#4b8b94" stroke-width="3" opacity=".65">
          <circle r="38"/>
          ${radial(8,()=>'<path d="M0 -9V-52"/>')}
        </g>
        <path d="M-54 -24A59 59 0 0 1 -13 -58M-4 -59H8" stroke="#c3ffe0" stroke-width="3" fill="none"/>
        ${radial(4,()=>screw(0,59,.55))}`);
    case 'blades':
      return group(`
        <g transform="scale(.99)">
        ${radial(3,()=>`
          <path d="M-8 -4C-39 -31 -16 -54 8 -50C28 -47 33 -34 22 -24Q5 -15 7 -4Z" fill="url(#pr-mint)" stroke="${ink}" stroke-width="3.5"/>
          <path d="M-4 -9Q-19 -37 7 -45Q-26 -45 -12 -15Z" fill="#d0ffc4"/>
          <path d="M-1 -8Q-4 -22 20 -30Q9 -22 6 -10Z" fill="#227e7e"/>`)}
        </g>
        <circle r="15" fill="url(#pr-copper)" stroke="${ink}" stroke-width="3.5"/>
        ${screw(0,0)}`);
    case 'seesaw':
      return group(`
        <rect x="-119" y="-6" width="238" height="17" rx="8" fill="url(#pr-maple)" stroke="${wood}" stroke-width="4"/>
        <path d="M-88 -2H88" stroke="#ffe293" stroke-width="4"/>
        <path d="M-64 5L-28 4M20 5L72 4" stroke="#8e3927" stroke-width="2"/>
        ${[-106,106].map(x=>`
          <g transform="translate(${x} 0)">
            <path d="M-32 -11Q0 -1 32 -11Q29 11 8 11H-8Q-29 11 -32 -11Z" fill="url(#pr-copper)" stroke="${wood}" stroke-width="4"/>
            <path d="M-29 -9Q0 1 29 -9" fill="none" stroke="#ffd574" stroke-width="4"/>
            ${screw(0,4,.65)}
          </g>`).join('')}
        ${screw(0,0,1.22)}`);
    case 'toaster':
      return group(`
        <path d="M-47 41V49M47 41V49" stroke="#392b39" stroke-width="12"/>
        <rect x="-76" y="-53" width="152" height="100" rx="25" fill="url(#pr-copper)" stroke="${wood}" stroke-width="4"/>
        <rect x="-70" y="-42" width="140" height="82" rx="19" fill="url(#pr-mint)" stroke="${wood}" stroke-width="3"/>
        <rect x="-59" y="-46" width="118" height="18" rx="9" fill="#3a2330" stroke="#ffda90" stroke-width="4"/>
        <path d="M-51 -34H51" stroke="#a4442b" stroke-width="4"/>
        <path d="M-62 16V-11Q-62 -19 -55 -20M-46 -20H13" stroke="#e0ffc0" stroke-width="5" fill="none" opacity=".76"/>
        <path d="M-58 30Q-56 34 -43 34H45" stroke="#1b7473" stroke-width="4" fill="none"/>
        <rect x="41" y="-17" width="15" height="47" rx="7.5" fill="#3c2b33" stroke="#ffd476" stroke-width="3"/>
        <rect x="32" y="-11" width="33" height="14" rx="7" fill="url(#pr-red)" stroke="#692931" stroke-width="3"/>
        <path d="M39 -7H55" stroke="#ffb57d" stroke-width="3"/>
        <g transform="translate(-10 8)">
          <circle r="19" fill="url(#pr-brass)" stroke="${wood}" stroke-width="3"/>
          <circle r="13" fill="url(#pr-red)" stroke="#782e30" stroke-width="2.5"/>
          <path d="M-5 -7L0 0" stroke="#fff6c1" stroke-width="4"/>
        </g>
        <path d="M-49 3H-37M-48 12H-38M17 3H25M18 12H24" stroke="#21575b" stroke-width="4"/>`);
    case 'toast':
      return group(`
        <path d="M-33 -5C-48.5 -17 -38 -39 -16 -39H16C38 -39 48.5 -17 33 -5L33 27Q33 39 22 39H-22Q-33 39 -33 27Z" fill="url(#pr-baked)" stroke="#682d28" stroke-width="4"/>
        <path d="M-25 -9C-42 -18 -30 -31 -14 -31H14C30 -31 42 -18 25 -9V26Q25 30 20 30H-20Q-25 30 -25 26Z" fill="url(#pr-crumb)" stroke="#ad4925" stroke-width="3"/>
        <path d="M-27 -20Q-25 -25 -15 -25H5" fill="none" stroke="#fff7c0" stroke-width="4"/>
        <path d="M-17 1h.1M-10 15h.1M15 19h.1M19 11h.1M18 -17h.1M-16 -13h.1M-16 21h.1" stroke="#d68133" stroke-width="4"/>
        <g transform="rotate(-16)">
          <rect x="-11" y="-10" width="25" height="22" rx="6" fill="#dc7d24"/>
          <rect x="-11" y="-12" width="25" height="20" rx="5" fill="url(#pr-lemon)" stroke="#eda630" stroke-width="2"/>
          <path d="M-7 0V-7H7" fill="none" stroke="#fffcc6" stroke-width="3"/>
        </g>`);
    case 'bun':
      return group(`
        <path d="M-54 3Q-50 -34 5 -34Q52 -34 54.85 5Q56.3 34 3 34Q-61.7 34 -54 3Z" fill="url(#pr-baked)" stroke="${wood}" stroke-width="4"/>
        <path d="M-48 -2C-53 28 40 31 43 -2C47 -35 -35 -38 -36 -6C-37 14 24 15 24 -4C24 -18 -16 -20 -15 -7Q-15 -1 -4 -3" stroke="#863420" stroke-width="6" fill="none"/>
        <path d="M-47 -5C-46 22 41 25 43 -7C42 -35 -36 -42 -36 -11C-36 9 23 10 23 -8C23 -22 -12 -22 -15 -11" stroke="#ffd880" stroke-width="4" fill="none"/>
        <path d="M-40 0Q-35 7 -22 8M-30 -18Q-22 -26 -7 -25M10 14L18 13M29 -19L34 -15" fill="none" stroke="#fff1ba" stroke-width="5"/>
        <path d="M-36 21L-32 23M21 25L27 23M-11 0L-7 1M9 -23L13 -22M45 10L47 7" stroke="#ffe1a3" stroke-width="3.5"/>`);
    case 'lid':
      return group(`
        <circle cy="-34" r="10" stroke="${wood}" stroke-width="4" fill="url(#pr-gold)"/>
        <path d="M-67 30C-65 -50 65 -50 67 30Z" fill="url(#pr-silver)" stroke="${ink}" stroke-width="4.5"/>
        <path d="M-64 24Q0 13 64 24L61 29H-64Z" fill="#26446b" opacity=".52"/>
        <path d="M-48 6Q-42 -7 -27 -13M-51 15L-50 13" fill="none" stroke="#ffffea" stroke-width="6"/>
        <path d="M31 -11Q50 1 51 18" stroke="#a8d7e1" fill="none" stroke-width="4"/>
        <rect x="-76" y="27" width="152" height="17" rx="8.5" fill="url(#pr-gold)" stroke="${wood}" stroke-width="4"/>
        <path d="M-66 32H27" stroke="#fff2b0" stroke-width="3"/>`);
    case 'jug':
      return group(`
        <path d="M-21 -31C-63 -56 -60.5 15 -31 17" fill="none" stroke="${ink}" stroke-width="18"/>
        <path d="M-21 -31C-63 -56 -60.5 15 -31 17" fill="none" stroke="#92d7df" stroke-width="10"/>
        <path d="M-40 -32Q-48 -29 -48 -17" fill="none" stroke="#fffde0" stroke-width="3"/>
        <path d="M-32 -50Q-14 -28 -33 -4Q-52 35 -19 53Q-9 57.75 13 57.75Q38 57.75 46 36Q52 16 38 -10Q23 -31 59.7 -51Q50 -55 32 -52Q0 -64 -32 -50Z" fill="url(#pr-china)" stroke="${ink}" stroke-width="4.5"/>
        <path d="M-29 -50Q-2 -60 32 -50L58 -51Q24 -35 -29 -50Z" fill="#32638a" stroke="${ink}" stroke-width="2.5"/>
        <path d="M-26 -48Q12 -38 54 -50" stroke="#fffedf" fill="none" stroke-width="3"/>
        <path d="M-23 -36Q-2 -29 30 -35M-20 47Q0 54 28 47" fill="none" stroke="#2e759f" stroke-width="5"/>
        <path d="M-28 19Q-30 6 -19 -7M-22 34L-25 30" fill="none" stroke="#ffffe9" stroke-width="6"/>
        <g transform="translate(6 14)" fill="none" stroke="#286493" stroke-width="3.5">
          ${radial(6,()=>'<path d="M0 -21V0M-5 -16L0 -11 5 -16"/>')}
        </g>`);
    case 'drop':
      return group(`
        <path d="M0 -14.5Q11.5 -2 11.5 4A11.5 10.5 0 1 1 -11.5 4Q-11.5 -2 0 -14.5Z" stroke="#dbfff6" stroke-width="3" fill="url(#pr-water)"/>
        <path d="M-6 4Q-6 1 -3 -2" stroke="white" fill="none" stroke-width="3.5"/>`);
    case 'mirror':
      return group(`
        <rect x="-75" y="-9" width="150" height="18" rx="8" fill="url(#pr-brass)" stroke="${wood}" stroke-width="4"/>
        <rect x="-62" y="-8" width="124" height="14" rx="3" fill="url(#pr-glass)" stroke="#255879" stroke-width="2.5"/>
        <path d="M-50 2L-41 -6H-27L-36 2ZM-31 2L-22 -6H-17L-26 2ZM19 2L28 -6H37L28 2Z" fill="#fcffeb"/>
        ${screw(-69,0,.60)}${screw(69,0,.60)}`);
    case 'cloud': {
      const puff = 'M-56 49C-96.7 48 -95.7 -14 -58 -14Q-53 -41 -28 -35C-9 -63.8 33 -53.6 39 -22Q67 -24 68 3C97 12 90 49 58 49Z';
      return group(`
        <path d="${puff}" transform="translate(0 3)" fill="#47729b" stroke="${ink}" stroke-width="4"/>
        <path d="${puff}" fill="url(#pr-puff)" stroke="#234764" stroke-width="4"/>
        <path d="${puff}" transform="scale(.915 .87)" fill="none" stroke="#598eab" stroke-width="2.8" stroke-dasharray="5 6"/>
        <path d="M-15 -28Q3 -44 20 -22M-71 11Q-68 1 -56 0" fill="none" stroke="#fffcea" stroke-width="6"/>
        <path d="M-57 32Q-30 34 -21 19Q-13 30 1 31Q25 33 37 15Q43 30 61 29Q39 42 21 32Q-6 44 -24 30Q-41 41 -57 32Z" fill="#749ec2" opacity=".5"/>`);
    }
    case 'cord': {
      const coil = 'M-32.9 33Q-12 26 7 28C45.5 30 39.2 -33 0 -33C-42 -33 -43 19 -6 19C26 19 29 -21 0 -21C-26 -21 -26 7 -5 7Q9 7 7 -6';
      return group(`
        <g fill="none">
          <path d="${coil}" stroke="${wood}" stroke-width="12"/>
          <path d="${coil}" stroke="#eca02f" stroke-width="7.5"/>
          <path d="${coil}" stroke="#ffe078" stroke-width="6" stroke-dasharray="3 7"/>
          <path d="${coil}" stroke="#fff3ac" stroke-width="2" transform="translate(0 -1.5)"/>
        </g>
        <rect x="-9" y="12" width="16" height="23" rx="5" transform="rotate(-5)" fill="url(#pr-red)" stroke="${wood}" stroke-width="3"/>
        <path d="M-3 16L-2 28" stroke="#ffac74" stroke-width="3"/>`);
    }
    case 'hook': {
      const bend = 'M4 -1V2C4 13.35 -11 13.35 -11 4';
      return group(`
        <path d="${bend}" fill="none" stroke="${wood}" stroke-width="10"/>
        <path d="${bend}" fill="none" stroke="#f6a63a" stroke-width="6"/>
        <path d="${bend}" transform="translate(-.6 -1)" fill="none" stroke="#fff1a3" stroke-width="2.5"/>
        <circle cx="7" cy="-7" r="9" fill="${wood}"/>
        <circle cx="7" cy="-7" r="6" fill="none" stroke="#ffce59" stroke-width="3"/>`);
    }
    case 'pulley':
      return group(`
        <circle r="20" fill="url(#pr-maple)" stroke="${wood}" stroke-width="4"/>
        <circle r="14" fill="#79302b" stroke="#ffd679" stroke-width="3"/>
        ${radial(4,()=>'<path d="M0 -12V-5" stroke="#dc7c36" stroke-width="6"/>')}
        ${screw(0,0,.88)}`);
    default: return '';
  }
}
