const DEMOS = (() => {
  const svg = (body, h = 150) => `<svg viewBox="0 0 360 ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;
  const d = (s) => `style="--d:${s}s"`;
  const dt = (s, t) => `style="--d:${s}s;--t:${t}s"`;
  const fadeDown = (id, cls) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="${cls}" stop-opacity="0.34"/><stop offset="1" class="${cls}" stop-opacity="0"/></linearGradient></defs>`;

  const spikes = (y, xs, cls, delay) => `<g class="a a-fade" ${d(delay)}>${xs.map((x) => `<line x1="${x}" y1="${y - 9}" x2="${x}" y2="${y}" class="${cls} w2 round"/>`).join("")}</g>`;
  const base = [116, 131, 149, 162, 184, 199, 213, 228, 247, 262, 301, 318, 334];
  const burstAt = (x) => [x, x + 4, x + 8, x + 12, x + 16, x + 21];

  return {
    kisho: {
      cap: "Ki, sho, ten, ketsu. The twist shows the verb in a new light, and the end joins both views.",
      alt: "Four panels. A verb is introduced, grows, is seen in a new context, and the last panel joins both views.",
      svg: svg(`
<g class="a a-slide" ${d(0.1)}><rect x="8" y="22" width="80" height="96" rx="10" class="f-panel s-line"/><text x="48" y="14" text-anchor="middle" class="t">ki</text><circle cx="48" cy="68" r="11" class="f-wheat"/><text x="48" y="138" text-anchor="middle">show a verb</text></g>
<g class="a a-slide" ${d(0.7)}><rect x="96" y="22" width="80" height="96" rx="10" class="f-panel s-line"/><text x="136" y="14" text-anchor="middle" class="t">sho</text><circle cx="118" cy="58" r="9" class="f-wheat"/><circle cx="154" cy="58" r="9" class="f-wheat"/><circle cx="136" cy="86" r="13" class="f-wheat"/><text x="136" y="138" text-anchor="middle">grow it</text></g>
<g class="a a-slide" ${d(1.3)}><rect x="184" y="22" width="80" height="96" rx="10" class="f-plum-soft s-plum w2"/><text x="224" y="14" text-anchor="middle" class="t f-plum">ten</text><circle cx="224" cy="68" r="11" class="f-wheat"/><path d="M200 46 a 22 22 0 0 0 0 44 a 16 16 0 0 1 0 -44" class="f-plum" opacity="0.6"/><text x="224" y="138" text-anchor="middle" class="f-plum">new context</text></g>
<g class="a a-slide" ${d(1.9)}><rect x="272" y="22" width="80" height="96" rx="10" class="f-panel s-moss w2"/><text x="312" y="14" text-anchor="middle" class="t f-moss">ketsu</text><circle cx="302" cy="70" r="12" class="f-wheat"/><circle cx="322" cy="70" r="12" class="f-plum" opacity="0.85"/><text x="312" y="138" text-anchor="middle" class="f-moss">join both</text></g>
<g class="s-muted w2 round f-none"><path d="M89 66 l5 4 l-5 4" class="a a-fade" ${d(0.6)}/><path d="M177 66 l5 4 l-5 4" class="a a-fade" ${d(1.2)}/><path d="M265 66 l5 4 l-5 4" class="a a-fade" ${d(1.8)}/></g>`)
    },

    mice: {
      cap: "Open the threads in order and close them in reverse. The last thread to open closes first.",
      alt: "Four threads of a quest chain as bars. Milieu opens first and closes last. Event opens last and closes first.",
      svg: svg(`
<line x1="70" y1="126" x2="345" y2="126" class="ax"/><text x="70" y="142">quest 1</text><text x="345" y="142" text-anchor="end">quest 8</text>
<text x="8" y="31" class="t f-sky">milieu</text><text x="8" y="55" class="t f-wheat">inquiry</text><text x="8" y="79" class="t f-plum">character</text><text x="8" y="103" class="t f-coral">event</text>
<rect x="70" y="20" width="270" height="14" rx="7" class="f-sky a a-grow" style="--d:0s;--t:1.8s;animation-timing-function:linear"/>
<rect x="100" y="44" width="210" height="14" rx="7" class="f-wheat a a-grow" style="--d:0.2s;--t:1.4s;animation-timing-function:linear"/>
<rect x="130" y="68" width="150" height="14" rx="7" class="f-plum a a-grow" style="--d:0.4s;--t:1s;animation-timing-function:linear"/>
<rect x="160" y="92" width="90" height="14" rx="7" class="f-coral a a-grow" style="--d:0.6s;--t:0.6s;animation-timing-function:linear"/>
<text x="250" y="120" text-anchor="middle" class="t a a-pop" ${d(1.2)}>1st</text>
<text x="280" y="96" text-anchor="middle" class="t a a-pop" ${d(1.4)}>2nd</text>
<text x="310" y="72" text-anchor="middle" class="t a a-pop" ${d(1.6)}>3rd</text>
<text x="340" y="48" text-anchor="middle" class="t a a-pop" ${d(1.8)}>4th</text>`)
    },

    tryfail: {
      cap: "Each try ends in “yes, but” or “no, and” until the last try lands.",
      alt: "A line climbs toward a goal with two setbacks labeled yes but and no and, then reaches the goal.",
      svg: svg(`
<line x1="20" y1="132" x2="345" y2="132" class="ax"/><line x1="20" y1="20" x2="345" y2="20" class="s-moss dash" opacity="0.7"/><text x="345" y="13" text-anchor="end" class="t f-moss">goal</text>
<polyline points="24,122 80,72 100,96 160,58 182,104 250,44 272,62 334,22" pathLength="1" class="s-sea w3 round f-none a a-draw" style="--t:2.4s"/>
<text x="80" y="62" text-anchor="middle" class="t f-wheat a a-pop" ${d(0.6)}>yes, but</text>
<text x="182" y="122" text-anchor="middle" class="t f-coral a a-pop" ${d(1.25)}>no, and</text>
<text x="262" y="35" text-anchor="middle" class="t f-wheat a a-pop" ${d(1.9)}>yes, but</text>
<circle cx="334" cy="22" r="6" class="f-moss a a-pop" ${d(2.4)}/>`)
    },

    interest: {
      cap: "An interest curve: a strong hook, rising peaks, one climax and a short resolution.",
      alt: "A flat line of tasks next to an interest curve with an early hook, rising peaks, a climax and a short fall.",
      svg: svg(`${fadeDown("g-interest", "st-wheat")}
<line x1="20" y1="132" x2="345" y2="132" class="ax"/><text x="345" y="147" text-anchor="end">time</text><text x="20" y="147">start</text>
<path d="M20,118 C30,70 34,40 42,40 C52,40 60,92 75,92 C92,92 100,70 115,70 C126,70 130,88 140,88 C156,88 166,55 180,55 C192,55 196,75 205,75 C232,75 255,22 275,22 C300,22 315,90 345,96 L345,132 L20,132 Z" fill="url(#g-interest)" class="a a-fade" ${d(2.2)}/>
<line x1="20" y1="98" x2="345" y2="98" pathLength="1" class="s-muted dash a a-draw" style="--t:1.2s"/><text x="100" y="114" text-anchor="middle" class="a a-fade" ${d(1.1)}>a list of tasks</text>
<path d="M20,118 C30,70 34,40 42,40 C52,40 60,92 75,92 C92,92 100,70 115,70 C126,70 130,88 140,88 C156,88 166,55 180,55 C192,55 196,75 205,75 C232,75 255,22 275,22 C300,22 315,90 345,96" pathLength="1" class="s-wheat w3 round f-none a a-draw" style="--d:0.3s;--t:2.4s"/>
<text x="42" y="31" text-anchor="middle" class="t a a-pop" ${d(0.6)}>hook</text>
<text x="275" y="13" text-anchor="middle" class="t a a-pop" ${d(2.1)}>climax</text>
<text x="318" y="120" text-anchor="middle" class="a a-pop" ${d(2.6)}>resolve</text>`)
    },

    flow: {
      cap: "Raise the challenge just after the skill grows. Too hard brings anxiety, and too easy brings boredom.",
      alt: "A diagonal flow channel between anxiety above and boredom below, with a staircase path that stays inside it.",
      svg: svg(`
<line x1="30" y1="135" x2="345" y2="135" class="ax"/><line x1="30" y1="135" x2="30" y2="6" class="ax"/>
<text x="345" y="149" text-anchor="end">skill</text><text x="36" y="14">challenge</text>
<polygon points="30,117 340,8.5 340,44.5 81,135 30,135" class="f-sea" opacity="0.16"/>
<text x="292" y="62" text-anchor="middle" class="t f-sea" transform="rotate(-19.3 292 62)">flow</text>
<text x="46" y="44" class="t f-coral">anxiety</text><text x="262" y="120" class="t f-muted">boredom</text>
<polyline points="40,130 45,112 95,112 100,94 150,94 155,76 205,76 210,58 260,58 265,40 320,40" pathLength="1" class="s-wheat w3 round f-none a a-draw" style="--t:2.6s"/>
<circle cx="320" cy="40" r="5" class="f-wheat a a-pop" ${d(2.6)}/>
<path d="M100 94 L128 34" pathLength="1" class="s-coral dash w2 f-none a a-draw" style="--d:0.9s;--t:0.6s"/>
<path d="M150 94 L230 112" pathLength="1" class="s-muted dash w2 f-none a a-draw" style="--d:1.3s;--t:0.6s"/>`)
    },

    curiosity: {
      cap: "Curiosity peaks when the player knows a little: not nothing, and not everything.",
      alt: "An inverted U curve of curiosity against how sure the player is of the answer, with the peak in the middle.",
      svg: svg(`${fadeDown("g-curiosity", "st-plum")}
<line x1="30" y1="130" x2="340" y2="130" class="ax"/><line x1="30" y1="130" x2="30" y2="10" class="ax"/>
<text x="340" y="145" text-anchor="end">how sure of the answer</text><text x="36" y="16">curiosity</text>
<path d="M32,126 C120,126 130,26 185,26 C240,26 250,126 338,126 L338,130 L32,130 Z" fill="url(#g-curiosity)" class="a a-fade" ${d(1.4)}/>
<path d="M32,126 C120,126 130,26 185,26 C240,26 250,126 338,126" pathLength="1" class="s-plum w3 round f-none a a-draw" style="--t:1.8s"/>
<circle cx="40" cy="126" r="4.5" class="f-muted a a-pop" ${d(0.3)}/><text x="40" y="104" class="a a-fade" ${d(0.3)}>no idea</text>
<circle cx="185" cy="26" r="6" class="f-plum a a-pop" ${d(1)}/><text x="197" y="22" class="t a a-fade" ${d(1)}>half sure: the itch</text>
<circle cx="330" cy="126" r="4.5" class="f-muted a a-pop" ${d(1.7)}/><text x="338" y="92" text-anchor="end" class="a a-fade" ${d(1.7)}><tspan x="338">already</tspan><tspan x="338" dy="14">knows</tspan></text>`)
    },

    gradient: {
      cap: "Both cards need 8 more stamps. The card with 2 free stamps gets finished more often.",
      alt: "Two loyalty cards. Card A needs 8 stamps from zero. Card B needs 10 stamps with 2 already given. Stamps fill faster near the end.",
      svg: svg(`
<text x="14" y="22" class="t">Card A: 8 stamps, none free</text>
${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="${28 + i * 30}" cy="44" r="10.5" class="f-panel s-line"/>`).join("")}
${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="${28 + i * 30}" cy="44" r="7" class="f-sea a a-pop" ${d([0.2, 0.9, 1.4, 1.8, 2.1, 2.35, 2.55, 2.7][i])}/>`).join("")}
<text x="14" y="86" class="t">Card B: 10 stamps, 2 free</text>
${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<circle cx="${28 + i * 30}" cy="108" r="10.5" class="f-panel s-line"/>`).join("")}
<circle cx="28" cy="108" r="7" class="f-wheat"/><circle cx="58" cy="108" r="7" class="f-wheat"/>
${[2, 3, 4, 5, 6, 7, 8, 9].map((i, k) => `<circle cx="${28 + i * 30}" cy="108" r="7" class="f-sea a a-pop" ${d([0.2, 0.9, 1.4, 1.8, 2.1, 2.35, 2.55, 2.7][k])}/>`).join("")}
<text x="14" y="142" class="a a-fade" ${d(2.9)}>Stamps come faster near the goal.</text>`)
    },

    peakend: {
      cap: "Memory keeps the peak and the end. The length barely counts.",
      alt: "Two quest curves with the same peak. Quest A ends on a low chore. Quest B ends warm. Bars show B remembered as better.",
      svg: svg(`
<line x1="20" y1="128" x2="250" y2="128" class="ax"/><text x="250" y="143" text-anchor="end">time</text>
<path d="M20,118 C50,110 70,30 100,26 C130,24 140,90 170,104 L200,112" pathLength="1" class="s-coral w3 round f-none a a-draw" style="--t:1.6s"/>
<path d="M20,118 C50,110 70,30 100,26 C130,24 140,90 170,96 C195,100 210,52 240,46" pathLength="1" class="s-sea w3 round f-none a a-draw" style="--d:0.4s;--t:1.8s"/>
<text x="196" y="124" text-anchor="middle" class="t f-coral a a-fade" ${d(1.5)}>A ends on a chore</text>
<text x="236" y="37" text-anchor="end" class="t f-sea a a-fade" ${d(2.1)}>B ends warm</text>
<text x="302" y="16" text-anchor="middle" class="t">remembered</text>
<line x1="268" y1="128" x2="340" y2="128" class="ax"/>
<rect x="276" y="73" width="22" height="55" rx="3" class="f-coral a a-rise" ${d(2.2)}/><text x="287" y="143" text-anchor="middle" class="t f-coral">A</text>
<rect x="306" y="40" width="22" height="88" rx="3" class="f-sea a a-rise" ${d(2.5)}/><text x="317" y="143" text-anchor="middle" class="t f-sea">B</text>`)
    },

    rpe: {
      cap: "Dopamine cells fire for a surprise, move to the cue after learning, and dip when a promised reward fails to come.",
      alt: "Three rows of spikes. A surprise reward gives a burst at the reward. A learned cue moves the burst to the cue. A missing reward gives a pause at the reward time.",
      svg: svg(`
<line x1="170" y1="8" x2="170" y2="132" class="s-sky dash" opacity="0.6"/><line x1="284" y1="8" x2="284" y2="132" class="s-wheat dash" opacity="0.6"/>
<text x="170" y="147" text-anchor="middle" class="t f-sky">cue</text><text x="284" y="147" text-anchor="middle" class="t f-wheat">reward time</text>
<text x="8" y="36" class="t">surprise reward</text><line x1="112" y1="38" x2="345" y2="38" class="ax"/>
${spikes(38, base.filter((x) => x < 280 || x > 305), "s-muted", 0.1)}${spikes(38, burstAt(284), "s-wheat", 0.5)}
<text x="8" y="80" class="t">learned cue</text><line x1="112" y1="82" x2="345" y2="82" class="ax"/>
${spikes(82, base.filter((x) => x < 166 || x > 190), "s-muted", 0.9)}${spikes(82, burstAt(170), "s-sky", 1.2)}
<text x="8" y="124" class="t">reward missing</text><line x1="112" y1="126" x2="345" y2="126" class="ax"/>
${spikes(126, base.filter((x) => (x < 166 || x > 190) && (x < 280 || x > 330)), "s-muted", 1.6)}${spikes(126, burstAt(170), "s-sky", 1.9)}
<text x="306" y="118" text-anchor="middle" class="t f-coral a a-pop" ${d(2.3)}>dip</text>`)
    },

    uncertainty: {
      cap: "A slower signal grows with uncertainty and peaks at a 50 percent chance.",
      alt: "Bars of sustained dopamine activity for reward chances of 0, 25, 50, 75 and 100 percent form an inverted U. Dots for the response at the cue rise with the chance.",
      svg: svg(`
<line x1="30" y1="122" x2="340" y2="122" class="ax"/>
${[0, 25, 50, 75, 100].map((p, i) => `<text x="${60 + i * 60}" y="137" text-anchor="middle">${p}%</text>`).join("")}<text x="340" y="150" text-anchor="end">chance of reward</text>
${[8, 58, 92, 58, 8].map((h, i) => `<rect x="${44 + i * 60}" y="${122 - h}" width="32" height="${h}" rx="4" class="f-sea a a-rise" ${d(0.15 * i)} opacity="0.85"/>`).join("")}
<polyline points="60,112 120,94 180,76 240,58 300,40" pathLength="1" class="s-wheat w2 f-none a a-draw" style="--d:0.9s;--t:1.2s"/>
${[112, 94, 76, 58, 40].map((y, i) => `<circle cx="${60 + i * 60}" cy="${y}" r="4.5" class="f-wheat a a-pop" ${d(0.9 + 0.24 * i)}/>`).join("")}
<rect x="20" y="5" width="10" height="10" rx="2" class="f-sea"/><text x="35" y="14">sustained: peaks at 50%</text>
<circle cx="208" cy="10" r="4.5" class="f-wheat"/><text x="217" y="14">cue: rises with odds</text>`)
    },

    schedules: {
      cap: "Fixed ratio: a pause after each reward. Variable ratio: a steady run with no pause.",
      alt: "Two cumulative response records. The fixed ratio record is a staircase with flat pauses. The variable ratio record is a steady steep line.",
      svg: svg(`
<text x="20" y="14" class="t">fixed ratio</text><line x1="20" y1="132" x2="170" y2="132" class="ax"/><line x1="20" y1="132" x2="20" y2="22" class="ax"/>
<polyline points="22,130 44,104 58,104 80,78 94,78 116,52 130,52 152,26 166,26" pathLength="1" class="s-coral w3 round f-none a a-draw" style="--t:2.2s"/>
${[[44, 104], [80, 78], [116, 52], [152, 26]].map(([x, y], i) => `<line x1="${x}" y1="${y}" x2="${x + 5}" y2="${y + 6}" class="s-wheat w2 round a a-fade" ${d(0.55 * (i + 1))}/>`).join("")}
<text x="62" y="120" class="a a-fade" ${d(0.8)}>pause</text>
<text x="190" y="14" class="t">variable ratio</text><line x1="190" y1="132" x2="345" y2="132" class="ax"/><line x1="190" y1="132" x2="190" y2="22" class="ax"/>
<polyline points="192,130 340,22" pathLength="1" class="s-sea w3 round f-none a a-draw" style="--t:2.2s"/>
${[0.12, 0.2, 0.43, 0.51, 0.77, 0.92].map((f, i) => { const x = 192 + 148 * f, y = 130 - 108 * f; return `<line x1="${x}" y1="${y}" x2="${x + 5}" y2="${y + 6}" class="s-wheat w2 round a a-fade" ${d(2.2 * f)}/>`; }).join("")}
<text x="300" y="120" text-anchor="middle" class="a a-fade" ${d(1.6)}>no pause</text>
<text x="345" y="148" text-anchor="end">time</text><text x="20" y="148">each tick marks a reward</text>`)
    },

    hedonic: {
      cap: "The same reward fades with repeats. Vary its kind, not only its size.",
      alt: "Six bars for the same reward shrink with each repeat. Six bars for varied rewards stay high.",
      svg: svg(`
<text x="20" y="14" class="t">same reward, 6 times</text><line x1="20" y1="126" x2="165" y2="126" class="ax"/>
${[92, 68, 52, 42, 35, 30].map((h, i) => `<rect x="${24 + i * 24}" y="${126 - h}" width="16" height="${h}" rx="3" class="f-coral a a-rise" ${d(0.25 * i)}/>`).join("")}
<text x="195" y="14" class="t">varied rewards</text><line x1="195" y1="126" x2="345" y2="126" class="ax"/>
${[[92, "f-sea"], [80, "f-wheat"], [88, "f-plum"], [76, "f-moss"], [86, "f-sky"], [82, "f-sea"]].map(([h, c], i) => `<rect x="${199 + i * 24}" y="${126 - h}" width="16" height="${h}" rx="3" class="${c} a a-rise" ${d(0.25 * i)}/>`).join("")}
<text x="20" y="143">delight per reward</text><text x="345" y="143" text-anchor="end">repeat 1 to 6</text>`)
    },

    iceberg: {
      cap: "Show one fact of eight. The hidden seven make the shown one feel true.",
      alt: "An iceberg with a small tip above the water labeled shown, one fact, and a large mass below labeled hidden, seven facts.",
      svg: svg(`
<rect x="0" y="46" width="360" height="104" class="f-water"/>
<path d="M0 46 Q 30 42 60 46 T 120 46 T 180 46 T 240 46 T 300 46 T 360 46" class="s-sea w2 f-none"/>
<polygon points="168,14 188,46 148,46" class="f-ice s-sky w2 a a-pop" ${d(0.2)} stroke-linejoin="round"/>
<polygon points="150,46 186,46 238,70 248,108 206,140 140,136 112,104 120,72" class="f-sky a a-fade" ${d(0.7)} opacity="0.26"/>
<text x="198" y="26" class="t a a-fade" ${d(0.4)}>shown: 1 fact</text>
<text x="180" y="96" text-anchor="middle" class="t a a-fade" ${d(1.1)}>hidden: 7 facts</text>
<text x="180" y="112" text-anchor="middle" class="ink a a-fade" ${d(1.3)}>they shape the word choice</text>
<text x="14" y="36">on screen</text><text x="14" y="68">in the truth file</text>`)
    },

    salience: {
      cap: "Score each line by the facts that it matches. The most specific line plays.",
      alt: "World facts raining, at the harbor and tired. Four candidate lines match 0, 1, 2 and 3 facts. The line that matches 3 facts plays.",
      svg: svg(`
<text x="10" y="17">world facts</text>
<g class="a a-pop" ${d(0.1)}><rect x="84" y="4" width="62" height="18" rx="9" class="f-panel s-sky"/><text x="115" y="17" text-anchor="middle" class="t f-sky">raining</text></g>
<g class="a a-pop" ${d(0.25)}><rect x="152" y="4" width="96" height="18" rx="9" class="f-panel s-sky"/><text x="200" y="17" text-anchor="middle" class="t f-sky">at the harbor</text></g>
<g class="a a-pop" ${d(0.4)}><rect x="254" y="4" width="50" height="18" rx="9" class="f-panel s-sky"/><text x="279" y="17" text-anchor="middle" class="t f-sky">tired</text></g>
${[["“Hello there.”", 0], ["“Wet one today.”", 1], ["“No boats go out in this rain.”", 2], ["“Tired? Wet? Sit by the harbor fire.”", 3]].map(([line, n], i) => {
        const y = 33 + i * 29, win = n === 3;
        return `<g class="a a-slide" ${d(0.6 + 0.25 * i)}><rect x="10" y="${y}" width="340" height="24" rx="7" class="${win ? "f-sea-soft s-sea w2" : "f-panel s-line"}"/><text x="20" y="${y + 16}" class="${win ? "t" : ""}">${line}</text><text x="340" y="${y + 16}" text-anchor="end" class="${win ? "t f-sea" : ""}">${n} ${n === 1 ? "fact" : "facts"}${win ? ": plays" : ""}</text></g>`;
      }).join("")}`)
    },

    bottleneck: {
      cap: "Choices spread out, then meet at fixed beats. The game state remembers what each branch changed.",
      alt: "A graph that branches into three paths, joins at a bottleneck, branches into two, and joins again before the end.",
      svg: svg(`
${[["20,75", "80,30"], ["20,75", "80,75"], ["20,75", "80,120"], ["80,30", "150,75"], ["80,75", "150,75"], ["80,120", "150,75"], ["150,75", "215,40"], ["150,75", "215,110"], ["215,40", "280,75"], ["215,110", "280,75"], ["280,75", "340,75"]].map(([a, b], i) => `<path d="M${a} L${b}" pathLength="1" class="s-muted w2 round f-none a a-draw" style="--d:${[0, 0, 0, 0.5, 0.5, 0.5, 1, 1, 1.5, 1.5, 2][i]}s;--t:0.5s"/>`).join("")}
<circle cx="20" cy="75" r="7" class="f-text"/>
${[[80, 30], [80, 75], [80, 120], [215, 40], [215, 110]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6.5" class="f-sea a a-pop" ${d(i < 3 ? 0.4 : 1.4)}/>`).join("")}
<circle cx="150" cy="75" r="10" class="f-wheat a a-pop" ${d(0.95)}/><circle cx="280" cy="75" r="10" class="f-wheat a a-pop" ${d(1.95)}/>
<circle cx="340" cy="75" r="7" class="f-moss a a-pop" ${d(2.4)}/>
<text x="150" y="103" text-anchor="middle" class="t f-wheat">bottleneck</text><text x="280" y="103" text-anchor="middle" class="t f-wheat">bottleneck</text>
<text x="80" y="145" text-anchor="middle">branch</text><text x="215" y="145" text-anchor="middle">branch</text><text x="340" y="101" text-anchor="middle" class="t f-moss">end</text>`)
    },

    rested: {
      cap: "Same progress, two frames. Players hated the penalty and liked the bonus.",
      alt: "Two identical experience bars. The top one calls the slow part a tired penalty. The bottom one calls the fast part a rested bonus.",
      svg: svg(`
<text x="14" y="18" class="t">penalty frame</text>
<rect x="14" y="26" width="150" height="22" rx="5" class="f-sea a a-grow" ${dt(0.1, 0.9)}/><rect x="166" y="26" width="118" height="22" rx="5" class="f-coral a a-grow" ${dt(1, 0.9)}/>
<text x="89" y="41" text-anchor="middle" class="on-fill">normal: 100%</text><text x="225" y="41" text-anchor="middle" class="on-fill">tired: 50%</text>
<text x="14" y="84" class="t">bonus frame</text>
<rect x="14" y="92" width="150" height="22" rx="5" class="f-moss a a-grow" ${dt(0.1, 0.9)}/><rect x="166" y="92" width="118" height="22" rx="5" class="f-sea a a-grow" ${dt(1, 0.9)}/>
<text x="89" y="107" text-anchor="middle" class="on-fill">rested: 200%</text><text x="225" y="107" text-anchor="middle" class="on-fill">normal: 100%</text>
<text x="320" y="76" text-anchor="middle" class="big a a-pop" ${d(2)}>=</text><text x="320" y="93" text-anchor="middle" class="a a-fade" ${d(2.1)}>same XP</text>
<text x="14" y="142">Progress per hour is the same. Only the word changed.</text>`)
    },

    clues: {
      cap: "For each conclusion that the player must reach, plant at least three clues.",
      alt: "Three clues point to one conclusion. One clue is missed, and the conclusion is still reached.",
      svg: svg(`
${[[30, "clue 1", false], [75, "clue 2: missed", true], [120, "clue 3", false]].map(([y, label, missed], i) => `<g class="a a-fade" ${d(0.3 * i)}><circle cx="70" cy="${y}" r="8" class="${missed ? "s-muted dash f-none" : "f-sky"}"/><text x="84" y="${y + 4}" class="${missed ? "" : "t"}">${label}</text></g><path d="M${missed ? 180 : 132} ${y} L234 75" pathLength="1" class="${missed ? "s-muted dash" : "s-sky w2"} round f-none a a-draw" style="--d:${1 + 0.3 * i}s;--t:0.6s"/>`).join("")}
<circle cx="262" cy="75" r="24" class="f-wheat a a-pop" ${d(2)}/><text x="262" y="79" text-anchor="middle" class="on-fill">found</text>
<text x="262" y="118" text-anchor="middle" class="t a a-fade" ${d(2.2)}>the conclusion</text>
<text x="262" y="133" text-anchor="middle" class="a a-fade" ${d(2.3)}>is still reached</text>`)
    }
  };
})();
