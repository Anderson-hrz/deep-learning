(function () {
    "use strict";
    const h = (id, t) => '<h2 id="' + id + '">' + t + '</h2>';
    const p = s => '<p>' + s + '</p>';
    const eq = s => '<div class="math-block"><math display="block"><mrow>' + s + '</mrow></math></div>';
    const mi = s => '<mi>' + s + '</mi>', mn = s => '<mn>' + s + '</mn>', mo = s => '<mo>' + s + '</mo>';
    const sub = (s, i) => '<msub>' + mi(s) + '<mrow>' + i + '</mrow></msub>';
    const power = (s, i) => '<msup>' + mi(s) + '<mrow>' + i + '</mrow></msup>';
    const layer = (s, l) => power(s, mo('(') + l + mo(')'));
    const sum = (i, n) => '<munderover><mo>∑</mo><mrow>' + mi(i) + mo('=') + mn(1) + '</mrow>' + n + '</munderover>';
    const frac = (a, b) => '<mfrac><mrow>' + a + '</mrow><mrow>' + b + '</mrow></mfrac>';
    const mat = rows => mo('[') + '<mtable>' + rows.map(r => '<mtr>' + r.map(v => '<mtd>' + mn(v) + '</mtd>').join('') + '</mtr>').join('') + '</mtable>' + mo(']');
    const fn = (n, s) => mi(n) + mo('(') + s + mo(')');
    const lab = id => '<div class="lab-mount" data-lab="' + id + '"></div>';
    const esc = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
    const quiz = (id, q, opts, correct, explanation) => '<form class="quiz" data-correct="' + correct + '" data-explanation="' + esc(explanation) + '"><p>' + q + '</p>' + opts.map((x, i) => '<label><input required type="radio" name="' + id + '" value="' + i + '"><span>' + x + '</span></label>').join('') + '<button class="secondary" type="submit">Verificar resposta</button><p class="feedback" aria-live="polite"></p></form>';
    const table = (heads, rows, cls) => '<div class="table-wrap"><table' + (cls ? ' class="' + cls + '"' : '') + '><thead><tr>' + heads.map(t => '<th>' + t + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(t => '<td>' + t + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
    const neuronDiagram = () => '<figure class="diagram-card"><svg viewBox="0 0 760 296" role="img" aria-label="Diagrama clássico de um neurônio artificial: entradas x multiplicadas pelos pesos w e somadas ao viés b no nó Sigma para formar a pré-ativação z, que passa pela função de ativação fi para gerar a saída a"><defs><marker id="nd-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--ink)"/></marker></defs>' +
        '<rect x="170" y="10" width="72" height="232" rx="12" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="5 4"/>' +
        '<line x1="98" y1="76" x2="184" y2="76" stroke="var(--blue)" stroke-width="1.8"/>' +
        '<line x1="98" y1="136" x2="184" y2="136" stroke="var(--blue)" stroke-width="1.8"/>' +
        '<line x1="98" y1="212" x2="184" y2="212" stroke="var(--blue)" stroke-width="1.8"/>' +
        '<line x1="226" y1="36" x2="367" y2="121" stroke="var(--orange)" stroke-width="1.7" stroke-dasharray="5 3"/>' +
        '<line x1="228" y1="76" x2="365" y2="128" stroke="var(--ink)" stroke-width="1.6"/>' +
        '<line x1="228" y1="136" x2="364" y2="136" stroke="var(--ink)" stroke-width="1.6"/>' +
        '<line x1="228" y1="212" x2="366" y2="145" stroke="var(--ink)" stroke-width="1.6"/>' +
        '<line x1="417" y1="136" x2="521" y2="136" stroke="var(--ink)" stroke-width="2" marker-end="url(#nd-arrow)"/>' +
        '<line x1="579" y1="136" x2="660" y2="136" stroke="var(--ink)" stroke-width="2" marker-end="url(#nd-arrow)"/>' +
        '<circle cx="76" cy="76" r="21" fill="var(--soft)" stroke="var(--blue)" stroke-width="2"/>' +
        '<circle cx="76" cy="136" r="21" fill="var(--soft)" stroke="var(--blue)" stroke-width="2"/>' +
        '<circle cx="76" cy="212" r="21" fill="var(--soft)" stroke="var(--blue)" stroke-width="2"/>' +
        '<text x="76" y="177" text-anchor="middle" fill="var(--muted)" font-size="20">⋮</text>' +
        '<text x="76" y="81" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-style="italic" font-size="17">x<tspan dy="4" font-size="12" font-style="normal">1</tspan></text>' +
        '<text x="76" y="141" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-style="italic" font-size="17">x<tspan dy="4" font-size="12" font-style="normal">2</tspan></text>' +
        '<text x="76" y="217" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-style="italic" font-size="17">x<tspan dy="4" font-size="12">n</tspan></text>' +
        '<circle cx="206" cy="36" r="19" fill="var(--soft)" stroke="var(--orange)" stroke-width="2"/>' +
        '<circle cx="206" cy="76" r="21" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.7"/>' +
        '<circle cx="206" cy="136" r="21" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.7"/>' +
        '<circle cx="206" cy="212" r="21" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.7"/>' +
        '<text x="206" y="177" text-anchor="middle" fill="var(--muted)" font-size="20">⋮</text>' +
        '<text x="206" y="42" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-style="italic" font-size="17">b</text>' +
        '<text x="206" y="81" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-style="italic" font-size="17">w<tspan dy="4" font-size="12" font-style="normal">1</tspan></text>' +
        '<text x="206" y="141" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-style="italic" font-size="17">w<tspan dy="4" font-size="12" font-style="normal">2</tspan></text>' +
        '<text x="206" y="217" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-style="italic" font-size="17">w<tspan dy="4" font-size="12">n</tspan></text>' +
        '<circle cx="390" cy="136" r="26" fill="var(--accent-light)" stroke="var(--accent)" stroke-width="2.2"/>' +
        '<text x="390" y="144" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-size="24">∑</text>' +
        '<text x="470" y="122" text-anchor="middle" fill="var(--accent)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-style="italic" font-weight="700" font-size="19">z</text>' +
        '<circle cx="552" cy="136" r="26" fill="var(--accent-light)" stroke="var(--accent)" stroke-width="2.2"/>' +
        '<text x="552" y="142" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-style="italic" font-size="22">φ</text>' +
        '<text x="682" y="142" text-anchor="middle" fill="var(--accent)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-style="italic" font-weight="700" font-size="21">a</text>' +
        '<text x="76" y="264" text-anchor="middle" fill="var(--muted)" font-size="13" font-weight="600">Entradas</text>' +
        '<text x="76" y="284" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-weight="700" font-size="15">x</text>' +
        '<text x="206" y="264" text-anchor="middle" fill="var(--muted)" font-size="13" font-weight="600">Pesos e viés</text>' +
        '<text x="206" y="284" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-size="15"><tspan font-weight="700">w</tspan>, <tspan font-style="italic">b</tspan></text>' +
        '<text x="390" y="202" text-anchor="middle" fill="var(--muted)" font-size="13" font-weight="600">Soma ponderada</text>' +
        '<text x="390" y="220" text-anchor="middle" fill="var(--muted)" font-size="12">(pré-ativação)</text>' +
        '<text x="390" y="244" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-size="15"><tspan font-style="italic">z</tspan> = <tspan font-weight="700">w</tspan><tspan dy="-5" font-size="10">T</tspan><tspan dy="5" font-weight="700">x</tspan> + <tspan font-style="italic">b</tspan></text>' +
        '<text x="552" y="202" text-anchor="middle" fill="var(--muted)" font-size="13" font-weight="600">Função de</text>' +
        '<text x="552" y="220" text-anchor="middle" fill="var(--muted)" font-size="13" font-weight="600">ativação</text>' +
        '<text x="552" y="244" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-style="italic" font-size="15">φ(z)</text>' +
        '<text x="682" y="202" text-anchor="middle" fill="var(--muted)" font-size="13" font-weight="600">Saída</text>' +
        '<text x="682" y="220" text-anchor="middle" fill="var(--muted)" font-size="12">(ou ŷ no fim)</text>' +
        '<text x="682" y="244" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-style="italic" font-size="15">a = φ(z)</text>' +
        '</svg><figcaption>Anatomia matemática do neurônio artificial: os dados de entrada <strong>x</strong> encontram os parâmetros ajustáveis (<strong>w</strong> e <i>b</i>), formam a soma ponderada <i>z</i> e passam pela função de ativação φ para produzir a saída <i>a</i>.</figcaption></figure>';
    const note = (t, s) => '<div class="note"><strong>' + t + '</strong>' + s + '</div>';
    const deep = (t, s) => '<details><summary>Aprofundamento: ' + t + '</summary>' + s + '</details>';
    const flow = arr => '<div class="chain-example">' + arr.map((v, i) => (i ? '<span aria-hidden="true">→</span>' : '') + '<span><small>' + v[0] + '</small><b>' + v[1] + '</b></span>').join('') + '</div>';
    const anim = id => '<div class="anim-mount" data-anim="' + id + '"></div>';
    const activationGallery = () => {
        const cards = [
            { name: "Identidade", sub: "φ(z) = z", img: "Imagem: ℝ", col: "var(--muted)", ymin: -3, ymax: 3, asym: [], f: z => z },
            { name: "ReLU", sub: "max(0, z)", img: "Imagem: [0, +∞)", col: "var(--accent)", ymin: -1, ymax: 3, asym: [0], f: z => Math.max(0, z) },
            { name: "Sigmoide (σ)", sub: "1 / (1 + e⁻ᶻ)", img: "Imagem: (0, 1)", col: "var(--blue)", ymin: -0.35, ymax: 1.35, asym: [0, 1], f: z => 1 / (1 + Math.exp(-z)) },
            { name: "tanh", sub: "(eᶻ − e⁻ᶻ)/(eᶻ + e⁻ᶻ)", img: "Imagem: (−1, 1)", col: "var(--orange)", ymin: -1.35, ymax: 1.35, asym: [-1, 1], f: z => Math.tanh(z) }
        ];
        const panels = cards.map((c, idx) => {
            const ox = 10 + idx * 188, oy = 10, pw = 178, ph = 182, gx = ox + 24, gy = oy + 42, gw = 138, gh = 96;
            const X = z => gx + (z + 3) / 6 * gw, Y = y => gy + (c.ymax - y) / (c.ymax - c.ymin) * gh;
            let pts = "";
            for (let k = 0; k <= 36; k++) {
                const z = -3 + 6 * k / 36, y = c.f(z);
                pts += (k ? " L " : "M ") + X(z).toFixed(1) + " " + Y(y).toFixed(1);
            }
            const asym = c.asym.map(a => '<line x1="' + gx + '" y1="' + Y(a).toFixed(1) + '" x2="' + (gx + gw) + '" y2="' + Y(a).toFixed(1) + '" stroke="var(--muted)" stroke-width="1" stroke-dasharray="3 3" opacity="0.55"/><text x="' + (gx - 5) + '" y="' + (Y(a) + 3.5).toFixed(1) + '" text-anchor="end" fill="var(--muted)" font-size="9.5">' + a + '</text>').join("");
            return '<rect x="' + ox + '" y="' + oy + '" width="' + pw + '" height="' + ph + '" rx="10" fill="var(--soft)" stroke="var(--line)" stroke-width="1.2"/>' +
                '<text x="' + (ox + pw / 2) + '" y="' + (oy + 19) + '" text-anchor="middle" fill="var(--ink)" font-size="13" font-weight="700">' + c.name + '</text>' +
                '<text x="' + (ox + pw / 2) + '" y="' + (oy + 34) + '" text-anchor="middle" fill="var(--muted)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-size="11.5">' + c.sub + '</text>' +
                '<line x1="' + gx + '" y1="' + Y(0).toFixed(1) + '" x2="' + (gx + gw) + '" y2="' + Y(0).toFixed(1) + '" stroke="var(--line)" stroke-width="1.2"/>' +
                '<line x1="' + X(0).toFixed(1) + '" y1="' + gy + '" x2="' + X(0).toFixed(1) + '" y2="' + (gy + gh) + '" stroke="var(--line)" stroke-width="1.2"/>' +
                asym +
                '<path d="' + pts + '" fill="none" stroke="' + c.col + '" stroke-width="2.6" stroke-linecap="round"/>' +
                '<circle cx="' + X(0).toFixed(1) + '" cy="' + Y(c.f(0)).toFixed(1) + '" r="3.4" fill="' + c.col + '" stroke="var(--paper)" stroke-width="1.3"/>' +
                '<text x="' + (ox + pw / 2) + '" y="' + (oy + 161) + '" text-anchor="middle" fill="var(--muted)" font-size="11">z = 0 → ' + String(c.f(0)).replace(".", ",") + '</text>' +
                '<text x="' + (ox + pw / 2) + '" y="' + (oy + 178) + '" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="600">' + c.img + '</text>';
        }).join("");
        return '<figure class="diagram-card"><svg viewBox="0 0 760 202" role="img" aria-label="Comparação visual das quatro funções de ativação: Identidade, ReLU, Sigmoide e tangente hiperbólica">' + panels + '</svg><figcaption>Formato geométrico das quatro funções para entradas <i>z</i> entre −3 e +3: observe quais curvas dobram, quais saturam em limites tracejados e onde cada uma passa quando <i>z</i> = 0.</figcaption></figure>';
    };
    const logicGatesDiagram = () => {
        const specs = [
            { title: "AND (“E” lógico)", note: "1 reta separa ✓", sub: "x₁ + x₂ − 1,5 = 0", pts: [0, 0, 0, 1], lines: [[[0.3, 1.2], [1.2, 0.3], "var(--accent)"]] },
            { title: "OR (“OU” inclusivo)", note: "1 reta separa ✓", sub: "x₁ + x₂ − 0,5 = 0", pts: [0, 1, 1, 1], lines: [[[-0.2, 0.7], [0.7, -0.2], "var(--accent)"]] },
            { title: "XOR (“OU exclusivo”)", note: "1 reta falha × · 2 dobras ✓", sub: "Cantos opostos têm mesma classe", pts: [0, 1, 1, 0], band: true, lines: [[[-0.2, 0.7], [0.7, -0.2], "var(--blue)"], [[0.3, 1.2], [1.2, 0.3], "var(--blue)"]] }
        ];
        const coords = [[0, 0], [0, 1], [1, 0], [1, 1]];
        const panels = specs.map((sp, idx) => {
            const ox = 14 + idx * 248, oy = 10, pw = 236, ph = 208;
            const gx = ox + 54, gy = oy + 44, sz = 114;
            const X = u => gx + (u + 0.2) / 1.4 * sz, Y = v => gy + (1.2 - v) / 1.4 * sz;
            const grid = [0, 1].map(k =>
                '<line x1="' + X(k).toFixed(1) + '" y1="' + gy + '" x2="' + X(k).toFixed(1) + '" y2="' + (gy + sz) + '" stroke="var(--line)" stroke-width="1.1"/>' +
                '<line x1="' + gx + '" y1="' + Y(k).toFixed(1) + '" x2="' + (gx + sz) + '" y2="' + Y(k).toFixed(1) + '" stroke="var(--line)" stroke-width="1.1"/>' +
                '<text x="' + X(k).toFixed(1) + '" y="' + (gy + sz + 14) + '" text-anchor="middle" fill="var(--muted)" font-size="10">' + k + '</text>' +
                '<text x="' + (gx - 10) + '" y="' + (Y(k) + 3.5).toFixed(1) + '" text-anchor="end" fill="var(--muted)" font-size="10">' + k + '</text>'
            ).join("");
            const band = sp.band ? '<polygon points="' + [[-0.2, 0.7], [0.7, -0.2], [1.2, -0.2], [1.2, 0.3], [0.3, 1.2], [-0.2, 1.2]].map(([u, v]) => X(u).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ') + '" fill="var(--blue)" opacity="0.11"/>' : '';
            const lns = sp.lines.map(([a, b, col]) => '<line x1="' + X(a[0]).toFixed(1) + '" y1="' + Y(a[1]).toFixed(1) + '" x2="' + X(b[0]).toFixed(1) + '" y2="' + Y(b[1]).toFixed(1) + '" stroke="' + col + '" stroke-width="2" stroke-dasharray="5 3"/>').join("");
            const dots = coords.map(([u, v], k) => {
                const one = sp.pts[k] === 1, col = one ? "var(--blue)" : "var(--orange)";
                return '<circle cx="' + X(u).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="10.5" fill="' + col + '" stroke="var(--paper)" stroke-width="2"/>' +
                    '<text x="' + X(u).toFixed(1) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="middle" fill="var(--paper)" font-size="11" font-weight="700">' + sp.pts[k] + '</text>';
            }).join("");
            return '<rect x="' + ox + '" y="' + oy + '" width="' + pw + '" height="' + ph + '" rx="10" fill="var(--soft)" stroke="var(--line)" stroke-width="1.2"/>' +
                '<text x="' + (ox + pw / 2) + '" y="' + (oy + 20) + '" text-anchor="middle" fill="var(--ink)" font-size="13" font-weight="700">' + sp.title + '</text>' +
                '<text x="' + (ox + pw / 2) + '" y="' + (oy + 35) + '" text-anchor="middle" fill="var(--muted)" font-size="10.5">' + sp.sub + '</text>' +
                band + grid + lns + dots +
                '<text x="' + (gx + sz + 10) + '" y="' + (gy + sz + 14) + '" fill="var(--muted)" font-size="10" font-style="italic">x₁</text>' +
                '<text x="' + (gx - 8) + '" y="' + (gy - 3) + '" text-anchor="end" fill="var(--muted)" font-size="10" font-style="italic">x₂</text>' +
                '<text x="' + (ox + pw / 2) + '" y="' + (oy + 196) + '" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="650">' + sp.note + '</text>';
        }).join("");
        return '<figure class="diagram-card"><svg viewBox="0 0 760 228" role="img" aria-label="Geometria das operações lógicas AND, OR e XOR no plano x1 por x2: AND e OR são separados por uma única reta, enquanto XOR tem classes iguais em cantos opostos e exige uma faixa não linear">' + panels + '</svg><figcaption>Os quatro pares de bits (<i>x</i>₁, <i>x</i>₂) vistos como pontos no plano (azul = saída 1; laranja = saída 0): <strong>AND</strong> e <strong>OR</strong> são separáveis por uma única reta, enquanto o <strong>XOR</strong> coloca os dois 1s em cantos diagonalmente opostos.</figcaption></figure>';
    };
    const mlpAnatomyDiagram = () =>
        '<figure class="diagram-card"><svg viewBox="0 0 760 258" role="img" aria-label="Arquitetura da rede multicamadas 2 para 2 para 1: camada de entrada sem parâmetros próprios, camada oculta com 4 pesos e 2 vieses, e camada de saída com 2 pesos e 1 viés, somando 9 parâmetros">' +
        '<rect x="44" y="34" width="128" height="174" rx="12" fill="var(--soft)" stroke="var(--line)" stroke-width="1.2"/>' +
        '<rect x="316" y="34" width="136" height="174" rx="12" fill="var(--soft)" stroke="var(--line)" stroke-width="1.2"/>' +
        '<rect x="588" y="34" width="128" height="174" rx="12" fill="var(--soft)" stroke="var(--line)" stroke-width="1.2"/>' +
        '<line x1="129" y1="92" x2="363" y2="92" stroke="var(--blue)" stroke-width="1.8"/>' +
        '<line x1="129" y1="92" x2="363" y2="156" stroke="var(--blue)" stroke-width="1.8"/>' +
        '<line x1="129" y1="156" x2="363" y2="92" stroke="var(--blue)" stroke-width="1.8"/>' +
        '<line x1="129" y1="156" x2="363" y2="156" stroke="var(--blue)" stroke-width="1.8"/>' +
        '<line x1="405" y1="92" x2="631" y2="124" stroke="var(--accent)" stroke-width="2"/>' +
        '<line x1="405" y1="156" x2="631" y2="124" stroke="var(--accent)" stroke-width="2"/>' +
        '<circle cx="108" cy="92" r="21" fill="var(--paper)" stroke="var(--blue)" stroke-width="2"/>' +
        '<circle cx="108" cy="156" r="21" fill="var(--paper)" stroke="var(--blue)" stroke-width="2"/>' +
        '<text x="108" y="97" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-style="italic" font-size="16">x<tspan dy="4" font-size="11" font-style="normal">1</tspan></text>' +
        '<text x="108" y="161" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-style="italic" font-size="16">x<tspan dy="4" font-size="11" font-style="normal">2</tspan></text>' +
        '<circle cx="384" cy="92" r="21" fill="var(--accent-light)" stroke="var(--accent)" stroke-width="2.1"/>' +
        '<circle cx="384" cy="156" r="21" fill="var(--accent-light)" stroke="var(--accent)" stroke-width="2.1"/>' +
        '<text x="384" y="97" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-style="italic" font-size="15">a<tspan dy="4" font-size="10" font-style="normal">1</tspan><tspan dy="-9" font-size="10" font-style="normal">(1)</tspan></text>' +
        '<text x="384" y="161" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-style="italic" font-size="15">a<tspan dy="4" font-size="10" font-style="normal">2</tspan><tspan dy="-9" font-size="10" font-style="normal">(1)</tspan></text>' +
        '<circle cx="652" cy="124" r="22" fill="var(--accent-light)" stroke="var(--accent)" stroke-width="2.2"/>' +
        '<text x="652" y="129" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,STIX Two Math,Georgia,serif" font-style="italic" font-size="16">ŷ</text>' +
        '<text x="108" y="22" text-anchor="middle" fill="var(--ink)" font-size="12.5" font-weight="700">Entrada (l = 0)</text>' +
        '<text x="384" y="22" text-anchor="middle" fill="var(--ink)" font-size="12.5" font-weight="700">Camada oculta (l = 1)</text>' +
        '<text x="652" y="22" text-anchor="middle" fill="var(--ink)" font-size="12.5" font-weight="700">Camada de saída (l = 2)</text>' +
        '<text x="108" y="55" text-anchor="middle" fill="var(--muted)" font-size="11">Largura n₀ = 2</text>' +
        '<text x="384" y="55" text-anchor="middle" fill="var(--muted)" font-size="11">Largura n₁ = 2 (+ 2 vieses)</text>' +
        '<text x="652" y="55" text-anchor="middle" fill="var(--muted)" font-size="11">Largura n₂ = 1 (+ 1 viés)</text>' +
        '<text x="244" y="72" text-anchor="middle" fill="var(--blue)" font-size="12" font-weight="700">W⁽¹⁾ (2 × 2) = 4 pesos</text>' +
        '<text x="518" y="88" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">W⁽²⁾ (1 × 2) = 2 pesos</text>' +
        '<text x="108" y="196" text-anchor="middle" fill="var(--muted)" font-size="11">0 parâmetros</text>' +
        '<text x="384" y="196" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="650">4 + 2 = 6 parâmetros</text>' +
        '<text x="652" y="196" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="650">2 + 1 = 3 parâmetros</text>' +
        '<text x="380" y="238" text-anchor="middle" fill="var(--muted)" font-size="12">Profundidade L = 2 camadas parametrizadas · Total P = 6 + 3 = <tspan fill="var(--ink)" font-weight="700">9 parâmetros ajustáveis</tspan></text>' +
        '</svg><figcaption>Nossa rede-base 2 → 2 → 1 como um grafo em camadas densas: cada seta é um peso em <strong>W</strong><sup>(<i>l</i>)</sup> e cada neurônio das camadas <i>l</i> = 1 e <i>l</i> = 2 possui também seu próprio viés em <strong>b</strong><sup>(<i>l</i>)</sup>.</figcaption></figure>';
    const forwardPipelineDiagram = () =>
        '<figure class="diagram-card"><svg viewBox="0 0 760 248" role="img" aria-label="Mapa completo da propagação direta na rede 2 para 2 para 1 mostrando separadamente z da camada 1, a da camada 1, z da camada 2 e a predição y chapéu">' +
        '<defs><marker id="fp-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--accent)"/></marker></defs>' +
        '<rect x="196" y="28" width="248" height="176" rx="12" fill="var(--soft)" stroke="var(--line)" stroke-width="1.2"/>' +
        '<rect x="498" y="28" width="244" height="176" rx="12" fill="var(--soft)" stroke="var(--line)" stroke-width="1.2"/>' +
        '<text x="64" y="19" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="700">Entrada (l = 0)</text>' +
        '<text x="320" y="19" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="700">Camada oculta (l = 1)</text>' +
        '<text x="620" y="19" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="700">Camada de saída (l = 2)</text>' +
        '<line x1="92" y1="84" x2="232" y2="84" stroke="var(--blue)" stroke-width="1.6"/>' +
        '<line x1="92" y1="84" x2="232" y2="154" stroke="var(--blue)" stroke-width="1.6"/>' +
        '<line x1="92" y1="154" x2="232" y2="84" stroke="var(--blue)" stroke-width="1.6"/>' +
        '<line x1="92" y1="154" x2="232" y2="154" stroke="var(--blue)" stroke-width="1.6"/>' +
        '<line x1="286" y1="84" x2="352" y2="84" stroke="var(--accent)" stroke-width="1.9" marker-end="url(#fp-arrow)"/>' +
        '<line x1="286" y1="154" x2="352" y2="154" stroke="var(--accent)" stroke-width="1.9" marker-end="url(#fp-arrow)"/>' +
        '<line x1="412" y1="84" x2="532" y2="119" stroke="var(--blue)" stroke-width="1.8"/>' +
        '<line x1="412" y1="154" x2="532" y2="119" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="4 3"/>' +
        '<line x1="588" y1="119" x2="658" y2="119" stroke="var(--accent)" stroke-width="2" marker-end="url(#fp-arrow)"/>' +
        '<circle cx="64" cy="84" r="25" fill="var(--paper)" stroke="var(--blue)" stroke-width="2"/>' +
        '<circle cx="64" cy="154" r="25" fill="var(--paper)" stroke="var(--blue)" stroke-width="2"/>' +
        '<text x="64" y="80" text-anchor="middle" fill="var(--blue)" font-size="11" font-weight="700">x₁</text><text x="64" y="95" text-anchor="middle" fill="var(--ink)" font-size="13" font-weight="700">1</text>' +
        '<text x="64" y="150" text-anchor="middle" fill="var(--blue)" font-size="11" font-weight="700">x₂</text><text x="64" y="165" text-anchor="middle" fill="var(--ink)" font-size="13" font-weight="700">2</text>' +
        '<circle cx="259" cy="84" r="26" fill="var(--paper)" stroke="var(--blue)" stroke-width="2"/>' +
        '<circle cx="259" cy="154" r="26" fill="var(--paper)" stroke="var(--blue)" stroke-width="2"/>' +
        '<text x="259" y="79" text-anchor="middle" fill="var(--blue)" font-size="11.5" font-weight="700">z₁⁽¹⁾</text><text x="259" y="95" text-anchor="middle" fill="var(--ink)" font-size="12.5" font-weight="700">1,5</text>' +
        '<text x="259" y="149" text-anchor="middle" fill="var(--blue)" font-size="11.5" font-weight="700">z₂⁽¹⁾</text><text x="259" y="165" text-anchor="middle" fill="var(--ink)" font-size="12.5" font-weight="700">−0,5</text>' +
        '<text x="319" y="74" text-anchor="middle" fill="var(--accent)" font-size="10.5" font-weight="700">ReLU</text>' +
        '<text x="319" y="144" text-anchor="middle" fill="var(--accent)" font-size="10.5" font-weight="700">ReLU</text>' +
        '<circle cx="384" cy="84" r="26" fill="var(--accent-light)" stroke="var(--accent)" stroke-width="2.1"/>' +
        '<circle cx="384" cy="154" r="26" fill="var(--paper)" stroke="var(--muted)" stroke-width="1.7"/>' +
        '<text x="384" y="79" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="700">a₁⁽¹⁾</text><text x="384" y="95" text-anchor="middle" fill="var(--ink)" font-size="12.5" font-weight="700">1,5</text>' +
        '<text x="384" y="149" text-anchor="middle" fill="var(--muted)" font-size="11.5" font-weight="700">a₂⁽¹⁾</text><text x="384" y="165" text-anchor="middle" fill="var(--muted)" font-size="12.5" font-weight="700">0</text>' +
        '<circle cx="560" cy="119" r="26" fill="var(--paper)" stroke="var(--blue)" stroke-width="2"/>' +
        '<text x="560" y="114" text-anchor="middle" fill="var(--blue)" font-size="11.5" font-weight="700">z⁽²⁾</text><text x="560" y="130" text-anchor="middle" fill="var(--ink)" font-size="12.5" font-weight="700">1</text>' +
        '<text x="623" y="108" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="700">σ</text>' +
        '<circle cx="690" cy="119" r="28" fill="var(--accent-light)" stroke="var(--accent)" stroke-width="2.3"/>' +
        '<text x="690" y="114" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">ŷ = a⁽²⁾</text><text x="690" y="130" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="700">0,7311</text>' +
        '<text x="150" y="54" text-anchor="middle" fill="var(--blue)" font-size="11" font-weight="650">W⁽¹⁾, b⁽¹⁾</text>' +
        '<text x="470" y="72" text-anchor="middle" fill="var(--blue)" font-size="11" font-weight="650">W⁽²⁾, b⁽²⁾</text>' +
        '<text x="380" y="230" text-anchor="middle" fill="var(--muted)" font-size="11.5">Como ler cada endereço: <tspan fill="var(--ink)" font-weight="700">em cima (l) = camada</tspan> · <tspan fill="var(--ink)" font-weight="700">embaixo j = neurônio daquela camada</tspan></text>' +
        '</svg><figcaption>Mapa completo da propagação direta para <strong>x</strong> = (1; 2)<sup>T</sup>: separamos visualmente a pré-ativação <i>z</i> e a ativação <i>a</i> dentro de cada camada para que você veja onde cada índice mora.</figcaption></figure>';
    const outputHeadsDiagram = () =>
        '<figure class="diagram-card"><svg viewBox="0 0 760 220" role="img" aria-label="Comparação visual das três arquiteturas de camada de saída: regressão com 1 neurônio identidade, classificação binária com 1 neurônio sigmoide e limiar, e classificação multiclasse com C neurônios passando juntos pela softmax">' +
        '<defs><marker id="oh-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.8" markerHeight="5.8" orient="auto-start-reverse"><path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--ink)"/></marker></defs>' +
        // Panel 1: Regressão
        '<rect x="12" y="10" width="236" height="200" rx="10" fill="var(--soft)" stroke="var(--line)" stroke-width="1.2"/>' +
        '<text x="130" y="30" text-anchor="middle" fill="var(--ink)" font-size="13" font-weight="700">1. Regressão escalar</text>' +
        '<text x="130" y="46" text-anchor="middle" fill="var(--muted)" font-size="10.5">1 saída contínua livre em ℝ</text>' +
        '<circle cx="48" cy="112" r="18" fill="var(--paper)" stroke="var(--blue)" stroke-width="1.8"/><text x="48" y="116" text-anchor="middle" fill="var(--blue)" font-size="12" font-weight="700">z</text>' +
        '<line x1="67" y1="112" x2="106" y2="112" stroke="var(--ink)" stroke-width="1.7" marker-end="url(#oh-arrow)"/>' +
        '<rect x="110" y="92" width="58" height="40" rx="8" fill="var(--paper)" stroke="var(--muted)" stroke-width="1.7"/><text x="139" y="110" text-anchor="middle" fill="var(--ink)" font-size="10.5" font-weight="650">Ident.</text><text x="139" y="124" text-anchor="middle" fill="var(--muted)" font-size="10">φ(z)=z</text>' +
        '<line x1="169" y1="112" x2="198" y2="112" stroke="var(--ink)" stroke-width="1.7" marker-end="url(#oh-arrow)"/>' +
        '<text x="219" y="116" text-anchor="middle" fill="var(--accent)" font-size="14" font-weight="700">ŷ ∈ ℝ</text>' +
        '<text x="130" y="182" text-anchor="middle" fill="var(--muted)" font-size="10.5">Ex.: z = −2,5 → ŷ = −2,5 °C</text>' +
        '<text x="130" y="198" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="650">Sem limiar de classe</text>' +
        // Panel 2: Binária
        '<rect x="262" y="10" width="236" height="200" rx="10" fill="var(--soft)" stroke="var(--line)" stroke-width="1.2"/>' +
        '<text x="380" y="30" text-anchor="middle" fill="var(--ink)" font-size="13" font-weight="700">2. Classificação binária</text>' +
        '<text x="380" y="46" text-anchor="middle" fill="var(--muted)" font-size="10.5">1 logit → probabilidade p → classe</text>' +
        '<circle cx="292" cy="112" r="17" fill="var(--paper)" stroke="var(--blue)" stroke-width="1.8"/><text x="292" y="116" text-anchor="middle" fill="var(--blue)" font-size="12" font-weight="700">z</text>' +
        '<line x1="310" y1="112" x2="335" y2="112" stroke="var(--ink)" stroke-width="1.7" marker-end="url(#oh-arrow)"/>' +
        '<circle cx="356" cy="112" r="19" fill="var(--accent-light)" stroke="var(--accent)" stroke-width="1.9"/><text x="356" y="117" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,Georgia,serif" font-style="italic" font-size="16">σ</text>' +
        '<line x1="376" y1="112" x2="412" y2="112" stroke="var(--ink)" stroke-width="1.7" marker-end="url(#oh-arrow)"/>' +
        '<text x="394" y="101" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="700">p</text>' +
        '<rect x="416" y="93" width="44" height="38" rx="7" fill="var(--paper)" stroke="var(--orange)" stroke-width="1.7"/><text x="438" y="110" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="650">p ≥ τ</text><text x="438" y="123" text-anchor="middle" fill="var(--muted)" font-size="9.5">0 ou 1</text>' +
        '<line x1="461" y1="112" x2="478" y2="112" stroke="var(--ink)" stroke-width="1.6" marker-end="url(#oh-arrow)"/>' +
        '<text x="488" y="116" text-anchor="middle" fill="var(--ink)" font-size="13" font-weight="700">ĉ</text>' +
        '<text x="380" y="182" text-anchor="middle" fill="var(--muted)" font-size="10.5">p ∈ (0, 1) para a classe 1</text>' +
        '<text x="380" y="198" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="650">ĉ ∈ {0, 1} depende de τ</text>' +
        // Panel 3: Multiclasse
        '<rect x="512" y="10" width="236" height="200" rx="10" fill="var(--soft)" stroke="var(--line)" stroke-width="1.2"/>' +
        '<text x="630" y="30" text-anchor="middle" fill="var(--ink)" font-size="13" font-weight="700">3. Multiclasse exclusiva</text>' +
        '<text x="630" y="46" text-anchor="middle" fill="var(--muted)" font-size="10.5">C logits acoplados pela Softmax</text>' +
        '<circle cx="542" cy="78" r="14" fill="var(--paper)" stroke="var(--blue)" stroke-width="1.7"/><text x="542" y="82" text-anchor="middle" fill="var(--blue)" font-size="10.5" font-weight="700">z₁</text>' +
        '<circle cx="542" cy="112" r="14" fill="var(--paper)" stroke="var(--blue)" stroke-width="1.7"/><text x="542" y="116" text-anchor="middle" fill="var(--blue)" font-size="10.5" font-weight="700">z₂</text>' +
        '<circle cx="542" cy="146" r="14" fill="var(--paper)" stroke="var(--blue)" stroke-width="1.7"/><text x="542" y="150" text-anchor="middle" fill="var(--blue)" font-size="10.5" font-weight="700">z₃</text>' +
        '<line x1="557" y1="78" x2="584" y2="78" stroke="var(--ink)" stroke-width="1.5" marker-end="url(#oh-arrow)"/>' +
        '<line x1="557" y1="112" x2="584" y2="112" stroke="var(--ink)" stroke-width="1.5" marker-end="url(#oh-arrow)"/>' +
        '<line x1="557" y1="146" x2="584" y2="146" stroke="var(--ink)" stroke-width="1.5" marker-end="url(#oh-arrow)"/>' +
        '<rect x="588" y="62" width="60" height="100" rx="9" fill="var(--accent-light)" stroke="var(--accent)" stroke-width="2"/><text x="618" y="109" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="700">Softmax</text><text x="618" y="124" text-anchor="middle" fill="var(--muted)" font-size="9.5">∑ pₖ = 1</text>' +
        '<line x1="649" y1="78" x2="676" y2="78" stroke="var(--ink)" stroke-width="1.5" marker-end="url(#oh-arrow)"/>' +
        '<line x1="649" y1="112" x2="676" y2="112" stroke="var(--ink)" stroke-width="1.5" marker-end="url(#oh-arrow)"/>' +
        '<line x1="649" y1="146" x2="676" y2="146" stroke="var(--ink)" stroke-width="1.5" marker-end="url(#oh-arrow)"/>' +
        '<text x="708" y="82" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="700">p₁ = 0,67</text>' +
        '<text x="708" y="116" text-anchor="middle" fill="var(--ink)" font-size="10.5">p₂ = 0,24</text>' +
        '<text x="708" y="150" text-anchor="middle" fill="var(--ink)" font-size="10.5">p₃ = 0,09</text>' +
        '<text x="630" y="182" text-anchor="middle" fill="var(--muted)" font-size="10.5">Ativação coletiva sobre os C logits</text>' +
        '<text x="630" y="198" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="650">ĉ = argmax pₖ (maior escore)</text>' +
        '</svg><figcaption>Três desenhos clássicos da última camada: repare que na multiclasse a caixa <strong>Softmax</strong> abraça todos os <i>C</i> logits ao mesmo tempo para que as saídas <i>p</i>₁, …, <i>p</i><sub><i>C</i></sub> somem 1.</figcaption></figure>';
    const lessons = [
        {
            id: "neuronio", chapter: "04", status: "complete", title: "O neurônio artificial", time: "25 min", subtitle: "Como pesos, viés e uma ativação transformam um conjunto de entradas em uma resposta.",
            goals: ["Interpretar cada entrada, peso, viés e pré-ativação.", "Calcular a saída de um neurônio com um exemplo numérico.", "Reconhecer a equivalência entre a forma explícita e o produto escalar."],
            body:
                h("motivacao", "1. Uma unidade de cálculo") +
                p("No Módulo I aprendemos três ferramentas essenciais: agrupar atributos em um vetor <strong>x</strong>, somar contribuições ponderadas com o produto escalar e encadear operações por composição de funções. O <strong>neurônio artificial</strong> (<i>artificial neuron</i>) reúne exatamente essas três ideias em uma única unidade de cálculo. Apesar do nome histórico inspirado na biologia, aqui ele não pretende imitar um neurônio real do cérebro: trata-se de uma operação matemática bem definida.") +
                p("Antes de escrevermos as fórmulas, acompanhe da esquerda para a direita a representação visual clássica de um neurônio artificial com <i>n</i> entradas:") +
                neuronDiagram() +
                p("Cada parte do desenho acima corresponde diretamente a um objeto matemático que aparecerá nas equações a seguir:") +
                '<ul>' +
                '<li><strong>Entradas (<i>x</i>₁, <i>x</i>₂, …, <i>x</i>ₙ):</strong> à esquerda, os círculos azuis representam os números observados do exemplo (os atributos reunidos no vetor <strong>x</strong>);</li>' +
                '<li><strong>Pesos e viés (<i>w</i>₁, …, <i>w</i>ₙ e <i>b</i>, na caixa tracejada):</strong> são os <strong>parâmetros ajustáveis</strong> do neurônio. Cada conexão possui um peso <i>w</i>ᵢ que multiplica sua respectiva entrada <i>x</i>ᵢ, enquanto o viés <i>b</i> entra diretamente na soma como um ajuste independente das entradas;</li>' +
                '<li><strong>Nó somador (∑) e o sinal <i>z</i>:</strong> o círculo com a letra grega sigma maiúscula (∑) soma todas as parcelas <i>w</i>ᵢ<i>x</i>ᵢ junto com o viés <i>b</i>. O número único que sai desse somador , indicado pela letra <strong><i>z</i></strong> sobre a seta central , é chamado de <strong>pré-ativação</strong> (<i>pre-activation</i>);</li>' +
                '<li><strong>Função de ativação (φ) e saída (<i>a</i>):</strong> o sinal <i>z</i> entra no segundo círculo, onde a função de ativação φ transforma esse número para produzir a saída <strong><i>a</i> = φ(<i>z</i>)</strong>. <em>Nota sobre notação:</em> quando um único neurônio já entrega a decisão final do modelo (por exemplo, usando a função sigmoide σ), muitos livros escrevem σ no círculo e <strong>ŷ = σ(<i>z</i>)</strong> na saída; como em uma rede neural a saída de um neurônio geralmente alimenta a próxima camada, usamos os símbolos gerais φ e <i>a</i>.</li>' +
                '</ul>' +
                h("equacao", "2. A pré-ativação e a ativação") +
                p("Agora vamos traduzir as duas etapas da figura em equações. A primeira etapa vai das entradas até a seta <strong><i>z</i></strong> logo após o somador ∑: multiplicamos cada entrada <i>x</i>ᵢ pelo seu peso <i>w</i>ᵢ, somamos todas essas contribuições de <i>i</i> = 1 até <i>n</i> e acrescentamos o viés <i>b</i>:") +
                eq(mi('z') + mo('=') + sum('i', mi('n')) + sub('w', mi('i')) + sub('x', mi('i')) + mo('+') + mi('b')) +
                p("<strong>Como ler a primeira equação:</strong> “<i>z</i> é igual ao somatório, de <i>i</i> igual a 1 até <i>n</i>, de <i>w</i> índice <i>i</i> vezes <i>x</i> índice <i>i</i>, mais <i>b</i>”.") +
                p("A segunda etapa corresponde à passagem da seta <strong><i>z</i></strong> pelo círculo <strong>φ</strong> até a ponta direita da figura: aplicamos a função de ativação escolhida sobre o valor de <i>z</i> para obter a saída <i>a</i> do neurônio:") +
                eq(mi('a') + mo('=') + fn('φ', mi('z'))) +
                p("<strong>Como ler a segunda equação:</strong> “<i>a</i> é igual a fi de <i>z</i>” (φ é a letra grega <strong>fi</strong>). Reunindo todos os símbolos da figura e das duas fórmulas:") +
                table(["Símbolo", "Como ler", "Papel na figura e no cálculo"], [
                    ["<i>n</i>", "ene", "Quantidade total de atributos de entrada que chegam ao neurônio."],
                    ["<i>x</i>ᵢ", "x índice i", "Valor do <i>i</i>-ésimo atributo de entrada (círculos azuis à esquerda)."],
                    ["<i>w</i>ᵢ", "w índice i", "Peso (<i>weight</i>) da conexão ligada a <i>x</i>ᵢ; gradua quanto essa entrada contribui para a soma."],
                    ["<i>b</i>", "bê (viés / <i>bias</i>)", "Termo constante somado em ∑ mesmo quando todas as entradas valem zero."],
                    ["∑", "somatório (sigma)", "Nó que acumula todas as multiplicações <i>w</i>ᵢ<i>x</i>ᵢ junto com o viés <i>b</i>."],
                    ["<i>z</i>", "zê (pré-ativação)", "Resultado da soma ponderada na seta entre ∑ e φ, antes da ativação."],
                    ["φ", "fi (letra grega)", "Função de ativação aplicada sobre <i>z</i> (como ReLU, sigmoide σ ou tanh)."],
                    ["<i>a</i>", "a (ativação)", "Saída final entregada pelo neurônio após passar por φ (vira ŷ se for a saída final do modelo)."]
                ], "notation-table") +
                p("Repare que o neurônio executa exatamente uma <strong>composição de funções</strong>, como vimos no Capítulo 3: cada produto <i>w</i>ᵢ<i>x</i>ᵢ é apenas uma contribuição individual, <i>z</i> reúne toda a etapa afim e φ(<i>z</i>) produz a resposta <i>a</i>.") +
                h("exemplo", "3. Exemplo numérico") +
                p("Para ver os números percorrendo a figura, vamos usar o <strong>primeiro neurônio oculto</strong> da rede-base 2 → 2 → 1 que nos acompanhará até o fim do curso. Temos <i>n</i> = 2 entradas (<i>x</i>₁ = 1 e <i>x</i>₂ = 2), pesos <i>w</i>₁ = 0,5 e <i>w</i>₂ = 0,5, viés <i>b</i> = 0 e função de ativação φ = ReLU (que mantém números positivos e zera números negativos):") +
                flow([["1º produto w₁x₁", "0,5 × 1 = 0,5"], ["2º produto w₂x₂", "0,5 × 2 = 1,0"], ["Seta z (soma + b)", "1,5"], ["Saída a = ReLU(z)", "1,5"]]) +
                p("Substituindo esses valores na equação da pré-ativação <i>z</i> e, em seguida, aplicando a ReLU para obter <i>a</i>:") +
                eq(mi('z') + mo('=') + mn('0,5') + mo('×') + mn(1) + mo('+') + mn('0,5') + mo('×') + mn(2) + mo('+') + mn(0) + mo('=') + mn('1,5')) +
                eq(mi('a') + mo('=') + fn('ReLU', mn('1,5')) + mo('=') + mn('1,5')) +
                p("Compare agora com o <strong>segundo neurônio oculto</strong> da mesma rede: ele recebe exatamente as mesmas entradas (<i>x</i>₁ = 1 e <i>x</i>₂ = 2), mas possui outros parâmetros na caixa tracejada: <i>w</i>₁ = −1, <i>w</i>₂ = 0,5 e <i>b</i> = −0,5. Na seta central obtemos <i>z</i> = (−1) × 1 + 0,5 × 2 − 0,5 = <strong>−0,5</strong>, e após passar por φ = ReLU a saída torna-se <i>a</i> = ReLU(−0,5) = <strong>0</strong>. Esse contraste mostra duas coisas: <i>z</i> e <i>a</i> não são o mesmo valor, e neurônios com pesos diferentes extraem sinais diferentes da mesma entrada.") +
                h("laboratorio", "4. Laboratório: acompanhe cada operação") +
                p("No simulador abaixo você vê a mesma estrutura da figura (entradas → ∑ → seta <i>z</i> → φ → saída <i>a</i>) funcionando ao vivo. Reinicie ou reproduza os passos, altere um controle por vez e experimente criar um <i>z</i> negativo para ver como cada função de ativação reage:") +
                lab("neuron") +
                note("O que observar", " Se xᵢ é positivo, aumentar wᵢ faz a pré-ativação z crescer; se xᵢ é negativo, ocorre o oposto. Já o viés b desloca z diretamente por uma constante, mesmo quando x₁ = 0 e x₂ = 0.") +
                h("vetores", "5. A mesma operação em notação vetorial") +
                p("Quando um neurônio possui muitas entradas, escrever <i>w</i>₁<i>x</i>₁ + <i>w</i>₂<i>x</i>₂ + … + <i>w</i>ₙ<i>x</i>ₙ termo a termo fica longo. Felizmente, já conhecemos no Capítulo 2 a operação que multiplica pares correspondentes e soma tudo em um único escalar: o <strong>produto escalar</strong> <strong>w</strong><sup>T</sup><strong>x</strong>. Agrupando os pesos e as entradas do nosso exemplo em vetores-coluna de dimensão <i>n</i> = 2:") +
                eq(mi('𝐰') + mo('=') + mat([['0,5'], ['0,5']]) + mo(',') + mi('𝐱') + mo('=') + mat([[1], [2]])) +
                p("Com isso, toda a soma ponderada que aparece abaixo do nó ∑ na figura inicial escreve-se de forma compacta , valendo tanto para 2 entradas quanto para 1.000 entradas , como:") +
                eq(mi('z') + mo('=') + power('𝐰', mi('T')) + mi('𝐱') + mo('+') + mi('b')) +
                p("<strong>Como ler:</strong> “<i>z</i> é igual a <strong>w</strong> transposto vezes <strong>x</strong>, mais <i>b</i>”. Confira a compatibilidade das dimensões em cada etapa da conta:") +
                '<div class="dimension-flow"><span><b>wᵀ</b><small>1 × n</small></span><b>×</b><span><b>x</b><small>n × 1</small></span><b>+</b><span><b>b</b><small>1 × 1</small></span><b>=</b><span><b>z</b><small>escalar</small></span></div>' +
                p("Lembre sempre da separação de papéis que vimos na figura: <strong>x</strong> vem dos dados observados de cada exemplo, enquanto <strong>w</strong> e <i>b</i> são os <strong>parâmetros do modelo</strong>. Durante uma predição (inferência), <strong>w</strong> e <i>b</i> permanecem fixos; durante o treinamento, serão ajustados automaticamente a partir dos dados.") +
                deep("transformação linear ou afim?", p("A função z = wᵀx + b é afim. No sentido matemático estrito, é linear quando b = 0. O termo “camada linear” é frequentemente usado em bibliotecas mesmo quando existe viés.")) +
                h("verificar", "6. Verifique sua compreensão") +
                quiz("a4q1", "Com x₁=2, x₂=3, w₁=1, w₂=−1 e b=2, qual é z?", ["−1", "1", "3"], 1, "z = 1×2 − 1×3 + 2 = 1.") +
                quiz("a4q2", "Se x e w são mantidos fixos e b aumenta 0,5, como z muda?", ["Aumenta 0,5.", "Multiplica por 0,5.", "Não muda."], 0, "O viés é aditivo; a pré-ativação aumenta exatamente 0,5. Já a ativação depende de φ.") +
                quiz("a4q3", "Se z = −0,5 e φ é ReLU, qual é a saída?", ["−0,5", "0", "0,5"], 1, "ReLU(z)=max(0,z). A pré-ativação e a saída não são a mesma quantidade.") +
                note("Síntese", " O neurônio calcula uma combinação afim seguida por uma ativação. O próximo capítulo estudará como diferentes funções de ativação transformam essa mesma soma.")
        },
        {
            id: "ativacoes", chapter: "05", status: "complete", title: "Funções de ativação", time: "30 min", subtitle: "Compare identidade, ReLU, sigmoide e tanh e compreenda o papel da não linearidade.",
            goals: ["Interpretar a saída de quatro funções de ativação.", "Relacionar o intervalo de uma ativação com seu uso comum.", "Investigar saturação e efeitos de entradas negativas sem exigir cálculo diferencial."],
            body:
                h("motivacao", "1. Por que não retornar sempre z?") +
                p("No capítulo anterior vimos que o somador ∑ do neurônio entrega um número real <strong><i>z</i> = <strong>w</strong><sup>T</sup><strong>x</strong> + <i>b</i></strong> (a pré-ativação) e logo o envia para o círculo <strong>φ</strong>, que calcula a saída <strong><i>a</i> = φ(<i>z</i>)</strong>. Como <i>z</i> pode assumir qualquer valor em ℝ , muito negativo, zero ou muito positivo , surge uma pergunta natural: por que precisamos do bloco φ em vez de usar o próprio <i>z</i> como saída?") +
                p("Existem dois motivos fundamentais em redes neurais:") +
                '<ul>' +
                '<li><strong>Quebrar a linearidade nas camadas internas:</strong> como vimos no Capítulo 3, encadear apenas contas afins (<i>wx</i> + <i>b</i>) produz apenas outra conta afim. É a escolha de uma função φ <strong>não linear</strong> que permite à rede dobrar e curvar suas representações;</li>' +
                '<li><strong>Adequar o intervalo da resposta final:</strong> em certas tarefas queremos um número livre em ℝ (como prever temperatura), mas em outras precisamos comprimir <i>z</i> para um intervalo controlado, como (0, 1) para representar um escore de probabilidade.</li>' +
                '</ul>' +
                p("Antes de estudarmos cada fórmula individualmente, compare lado a lado o desenho das quatro funções de ativação mais importantes deste curso:") +
                activationGallery() +
                h("funcoes", "2. Quatro funções fundamentais") +
                '<h3>2.1. Identidade (sem transformação)</h3>' +
                p("A escolha mais simples para φ é devolver exatamente o mesmo número real que chegou na seta <i>z</i>, sem alterá-lo:") +
                eq(fn('φ', mi('z')) + mo('=') + mi('z')) +
                p("<strong>Como ler e quando usar:</strong> “fi de <i>z</i> é igual a <i>z</i>”. Seu gráfico é uma reta a 45° que percorre todos os reais (imagem ℝ). Por não introduzir nenhuma curvatura ou dobra, ela não acrescenta poder às camadas ocultas, mas é muito útil no <strong>último neurônio de problemas de regressão</strong>, quando a predição precisa assumir qualquer valor real positivo ou negativo.") +
                '<h3>2.2. ReLU , Unidade Linear Retificada (<i>Rectified Linear Unit</i>)</h3>' +
                p("A ReLU funciona como uma válvula seletiva: ela bloqueia completamente qualquer pré-ativação negativa (transformando-a em zero) e deixa passar intactos os valores positivos. Matematicamente, escrevemos essa regra escolhendo o maior valor entre 0 e <i>z</i>:") +
                eq(fn('ReLU', mi('z')) + mo('=') + fn('max', mn(0) + mo(',') + mi('z'))) +
                p("<strong>Como ler e interpretar <code>max(0, z)</code>:</strong> “ReLU de <i>z</i> é igual ao máximo (o maior número) entre 0 e <i>z</i>”. Por exemplo, se <i>z</i> = −2, o maior entre 0 e −2 é <strong>0</strong>; se <i>z</i> = 1,5, o maior entre 0 e 1,5 é <strong>1,5</strong>. Embora seja formada por duas semirretas coladas em <i>z</i> = 0, essa “dobra” no zero faz com que a função inteira <strong>seja não linear</strong>. Por ser simples e não achatar valores positivos, tornou-se a escolha padrão para <strong>camadas ocultas</strong>.") +
                '<h3>2.3. Sigmoide logística (σ)</h3>' +
                p("Quando precisamos converter qualquer pré-ativação real <i>z</i> (aqui frequentemente chamada de <strong>logit</strong>) em um número estritamente contido entre 0 e 1, utilizamos a função sigmoide logística, cujo gráfico tem formato de “S”:") +
                eq(fn('σ', mi('z')) + mo('=') + frac(mn(1), mn(1) + mo('+') + power('e', mo('−') + mi('z')))) +
                p("<strong>Como ler e entender cada símbolo:</strong> “sigma de <i>z</i> é igual a 1 dividido por 1 mais <i>e</i> elevado a menos <i>z</i>”.") +
                '<ul>' +
                '<li><strong>σ</strong> (letra grega <i>sigma</i> minúscula): nome tradicional da sigmoide logística;</li>' +
                '<li><strong><i>e</i> ≈ 2,71828:</strong> número de Euler, constante matemática positiva que serve de base para a função exponencial;</li>' +
                '<li><strong><i>e</i><sup>−<i>z</i></sup>:</strong> como uma potência de <i>e</i> é <em>sempre positiva</em>, o denominador 1 + <i>e</i><sup>−<i>z</i></sup> é sempre maior do que 1 , o que garante que a fração fique sempre presa no intervalo <strong>(0, 1)</strong>: quando <i>z</i> = 0, temos <i>e</i>⁰ = 1 e σ(0) = 1/(1 + 1) = <strong>0,5</strong>; quando <i>z</i> é muito positivo, <i>e</i><sup>−<i>z</i></sup> fica próximo de 0 e σ(<i>z</i>) aproxima-se de <strong>1</strong>; quando <i>z</i> é muito negativo, <i>e</i><sup>−<i>z</i></sup> fica enorme e σ(<i>z</i>) aproxima-se de <strong>0</strong>.</li>' +
                '</ul>' +
                p("Matematicamente, para qualquer <i>z</i> finito a sigmoide nunca atinge exatamente 0 nem 1 (embora no computador valores extremos possam arredondar para 0 ou 1). É a escolha clássica para a <strong>saída de classificação binária</strong>.") +
                '<h3>2.4. Tangente hiperbólica (tanh)</h3>' +
                p("A tangente hiperbólica também desenha uma curva suave em formato de “S”, mas esticada para o intervalo <strong>(−1, 1)</strong> e centrada em zero , permitindo que o neurônio emita ativações tanto negativas quanto positivas:") +
                eq(fn('tanh', mi('z')) + mo('=') + frac(power('e', mi('z')) + mo('−') + power('e', mo('−') + mi('z')), power('e', mi('z')) + mo('+') + power('e', mo('−') + mi('z')))) +
                p("<strong>Como ler e enxergar seu comportamento:</strong> “tangente hiperbólica de <i>z</i> é igual a (<i>e</i> elevado a <i>z</i> menos <i>e</i> elevado a menos <i>z</i>) dividido por (<i>e</i> elevado a <i>z</i> mais <i>e</i> elevado a menos <i>z</i>)”. Em <i>z</i> = 0, como <i>e</i>⁰ = 1, o numerador vira 1 − 1 = 0 e obtemos <strong>tanh(0) = 0</strong>. Para <i>z</i> muito positivo, <i>e</i><sup><i>z</i></sup> domina a conta e a fração aproxima-se de <strong>+1</strong>; para <i>z</i> muito negativo, <i>e</i><sup>−<i>z</i></sup> domina e a fração aproxima-se de <strong>−1</strong>.") +
                h("comparacao", "3. Compare os resultados para a mesma entrada z") +
                p("Na animação abaixo, escolha um valor de pré-ativação <i>z</i> (incluindo os dois valores <i>z</i> = 1,5 e <i>z</i> = −0,5 da nossa rede-base) e acompanhe como cada uma das quatro funções transforma exatamente o mesmo número:") +
                anim("activation-step") +
                p("Confira também nas duas tabelas de referência a comparação numérica para <i>z</i> = −2, 0 e 2 e o resumo do intervalo de saída (imagem) de cada ativação:") +
                table(["Entrada z", "Identidade: z", "ReLU: max(0, z)", "Sigmoide: σ(z)", "tanh(z)"], [["−2", "−2", "0", "0,1192", "−0,9640"], ["0", "0", "0", "0,5000", "0"], ["2", "2", "2", "0,8808", "0,9640"]]) +
                table(["Ativação", "O que faz com z", "Imagem (saídas)", "Uso comum na rede"], [
                    ["Identidade", "Mantém o número original inalterado", "ℝ", "Saída de regressão"],
                    ["ReLU", "Zera negativos e preserva positivos", "[0, +∞)", "Camadas ocultas"],
                    ["Sigmoide (σ)", "Comprime ℝ em escore entre 0 e 1", "(0, 1)", "Saída de classificação binária"],
                    ["tanh", "Comprime ℝ entre −1 e 1 (centrada em 0)", "(−1, 1)", "Camadas ocultas limitadas"]
                ], "notation-table") +
                p("Esses usos são escolhas frequentes na prática, não regras rígidas: a decisão depende sempre da tarefa, da função de perda e da arquitetura escolhida.") +
                h("laboratorio", "4. Laboratório: observe a curva e a saída") +
                p("No simulador abaixo, compare as quatro curvas sobrepostas ou isole uma função específica. Arraste a pré-ativação <i>z</i> (ou clique em <strong>Reproduzir</strong> para varrer de −5 a +5) e acompanhe os valores calculados em tempo real. A opção <em>Mostrar tangente local</em> antecipa visualmente a inclinação da curva, conceito que formalizaremos no Capítulo 11 (Derivadas):") +
                lab("activation") +
                h("saturacao", "5. Saturação e passagem de informação") +
                p("Observe no gráfico acima o que acontece nas pontas da sigmoide e da tanh quando <i>z</i> fica muito afastado de zero (por exemplo, <i>z</i> = 4 ou <i>z</i> = −4): a curva torna-se quase horizontal. Dizemos que a função entrou em uma <strong>região de saturação</strong> , mudanças consideráveis em <i>z</i> provocam alterações minúsculas na saída <i>a</i> (por exemplo, passar de <i>z</i> = 4 para <i>z</i> = 5 muda σ(<i>z</i>) apenas de 0,9820 para 0,9933).") +
                p("A ReLU comporta-se de modo diferente nos dois lados: na região positiva (<i>z</i> &gt; 0) sua inclinação é constante igual a 1 e ela <strong>não satura</strong>; já na região negativa (<i>z</i> &lt; 0) sua saída fica constante em <strong>0</strong>, silenciando aquele neurônio para aquela entrada. No Módulo III veremos como tanto a saturação das curvas em “S” quanto a região zerada da ReLU influenciam diretamente a passagem dos sinais de aprendizado.") +
                note("Volte à nossa rede-base 2 → 2 → 1", " Para a entrada x = (1; 2)ᵀ, o 1º neurônio oculto calcula z₁ = 1,5 e entrega ReLU(1,5) = 1,5; já o 2º neurônio oculto calcula z₂ = −0,5 e entrega ReLU(−0,5) = 0. A função de ativação decide qual sinal avança para a camada seguinte.") +
                deep("inclinação e derivadas (prévia do capítulo 11)", p("A sigmoide tem derivada σ(z)[1−σ(z)] e tanh tem derivada 1−tanh²(z). A ReLU tem derivada 0 para z &lt; 0 e 1 para z &gt; 0. Em z=0, ela não é diferenciável; muitos programas adotam uma convenção para o cálculo automático. As fórmulas serão interpretadas com calma no Módulo III.")) +
                h("verificar", "6. Verifique sua compreensão") +
                quiz("a5q1", "Quais funções podem produzir valores negativos?", ["Sigmoide e ReLU.", "Identidade e tanh.", "Todas as quatro."], 1, "Identidade preserva entradas negativas; tanh também produz saídas negativas para entradas negativas.") +
                quiz("a5q2", "Qual é a saída de ReLU quando z = −3?", ["−3", "0", "3"], 1, "ReLU(z)=max(0,z).") +
                quiz("a5q3", "O que ocorre com a sigmoide quando z se torna muito positivo?", ["Aproxima-se de 1.", "Cresce ilimitadamente.", "Torna-se negativa."], 0, "A sigmoide tem assíntota superior em 1.") +
                note("Síntese", " Uma ativação não linear modifica a família de funções que a rede pode representar. Veremos exatamente por quê no desafio XOR.")
        },
        {
            id: "nao-linearidade", chapter: "06", status: "complete", title: "Limitações dos modelos lineares", time: "35 min", subtitle: "Entenda o que uma reta pode separar e por que uma rede com não linearidades resolve relações mais complexas.",
            goals: ["Interpretar uma fronteira de decisão afim.", "Compreender as operações lógicas AND, OR e XOR da ciência da computação.", "Demonstrar uma solução construída para XOR e distinguir capacidade de treinamento."],
            body:
                h("fronteira", "1. Um classificador como fronteira de decisão") +
                p("Quando um único neurônio recebe dois atributos numéricos (<i>x</i>₁ e <i>x</i>₂), sua combinação afim calcula uma pontuação real , chamada aqui de <strong>escore <i>s</i></strong> , antes de tomar a decisão de classe:") +
                eq(mi('s') + mo('=') + sub('w', mn(1)) + sub('x', mn(1)) + mo('+') + sub('w', mn(2)) + sub('x', mn(2)) + mo('+') + mi('b')) +
                p("Em seguida, convertemos esse escore em uma <strong>classe prevista ĉ</strong> (lê-se “<i>c</i> com chapéu”, seguindo a convenção de circunflexo para estimativas do modelo) comparando <i>s</i> com o limiar zero:") +
                eq(mi('ĉ') + mo('=') + mo('{') + '<mtable columnalign="left"><mtr><mtd><mn>1</mn></mtd><mtd><mtext>se</mtext><mspace width="0.4em"></mspace><mi>s</mi><mo>≥</mo><mn>0</mn></mtd></mtr><mtr><mtd><mn>0</mn></mtd><mtd><mtext>caso contrário</mtext></mtd></mtr></mtable>') +
                p("<strong>Qual é o significado geométrico dessa regra?</strong> No plano cartesiano (<i>x</i>₁, <i>x</i>₂), quando pelo menos um dos pesos (<i>w</i>₁ ou <i>w</i>₂) é diferente de zero, o conjunto de todos os pontos onde o escore empata em zero (<i>w</i>₁<i>x</i>₁ + <i>w</i>₂<i>x</i>₂ + <i>b</i> = 0) desenha exatamente uma <strong>reta</strong>, chamada <strong>fronteira de decisão</strong> (<i>decision boundary</i>). Essa reta divide o plano em dois semiplanos: de um lado ficam todos os pontos classificados como 1 (<i>s</i> ≥ 0) e, do outro, todos os classificados como 0 (<i>s</i> &lt; 0). (Se ambos os pesos fossem zero, <i>s</i> = <i>b</i> seria constante e não haveria reta separadora; em 3 ou mais entradas, essa fronteira plana recebe o nome geral de <strong>hiperplano</strong>.)") +
                h("logica", "2. O que são AND, OR e XOR na Ciência da Computação?") +
                p("Para enxergar com total clareza o que uma única reta consegue , e o que ela <em>jamais</em> consegue , separar, a inteligência artificial tomou emprestadas três operações fundamentais da <strong>ciência da computação</strong> e da eletrônica digital.") +
                p("Nos computadores, toda informação elementar é representada por <strong>bits</strong> (<i>binary digits</i>), que assumem apenas dois estados: <strong>0</strong> (<em>falso</em>, desligado, ausente) ou <strong>1</strong> (<em>verdadeiro</em>, ligado, presente). Tanto os circuitos físicos de um processador (as chamadas <strong>portas lógicas</strong>) quanto as condições <code>if</code> de um programa tomam decisões combinando dois bits de entrada (<i>x</i>₁ e <i>x</i>₂) por meio de operadores lógicos:") +
                '<ul>' +
                '<li><strong>AND (“E” lógico , conjunção):</strong> exige que <strong>ambas</strong> as entradas sejam verdadeiras simultaneamente. A saída só vale 1 quando <i>x</i>₁ = 1 <strong>e</strong> <i>x</i>₂ = 1 <em>(exemplo: um cofre com duas fechaduras que só abre se as duas chaves forem acionadas juntas)</em>;</li>' +
                '<li><strong>OR (“OU” inclusivo , disjunção):</strong> exige que <strong>pelo menos uma</strong> entrada seja verdadeira. A saída vale 1 se <i>x</i>₁ = 1, se <i>x</i>₂ = 1 <strong>ou</strong> se ambas forem 1 <em>(exemplo: um alerta que dispara se a porta ou a janela , ou as duas , estiverem abertas)</em>;</li>' +
                '<li><strong>XOR (<i>eXclusive OR</i> , “OU exclusivo”):</strong> exige que <strong>exatamente uma</strong> entrada seja verdadeira , isto é, retorna 1 quando os dois bits são <strong>diferentes entre si</strong>, mas retorna <strong>0</strong> tanto quando ambos estão desligados (0, 0) quanto quando ambos estão ligados (1, 1) <em>(exemplo: dois interruptores paralelos nas pontas de um corredor controlando a mesma lâmpada, além de circuitos somadores de bits, paridade e criptografia)</em>.</li>' +
                '</ul>' +
                p("Na computação, resumimos todas as combinações possíveis de entradas e saídas em uma <strong>tabela-verdade</strong> (<i>truth table</i>):") +
                table(["Entrada x₁", "Entrada x₂", "AND (“E”)", "OR (“OU”)", "XOR (“OU exclusivo”)"], [[0, 0, 0, 0, 0], [0, 1, 0, 1, 1], [1, 0, 0, 1, 1], [1, 1, 1, 1, 0]]) +
                p("Agora acontece algo revelador quando desenhamos as quatro linhas da tabela-verdade como os quatro cantos de um quadrado no plano (<i>x</i>₁, <i>x</i>₂):") +
                logicGatesDiagram() +
                p("Para o <strong>AND</strong>, basta usar o escore afim <i>s</i> = <i>x</i>₁ + <i>x</i>₂ − 1,5 (uma única reta isola o canto (1, 1)). Para o <strong>OR</strong>, basta deslocar o viés para <i>s</i> = <i>x</i>₁ + <i>x</i>₂ − 0,5 (uma única reta isola o canto (0, 0)). Já no <strong>XOR</strong>, os dois exemplos positivos (0, 1) e (1, 0) moram em <strong>cantos diagonalmente opostos</strong>, enquanto (0, 0) e (1, 1) cruzam a outra diagonal: é geometricamente impossível traçar uma única reta que deixe os dois pontos azuis de um lado e os dois laranjas do outro! <em>(Historicamente, esse resultado , destacado por Minsky e Papert em 1969 , provou que um único neurônio linear não bastava e impulsionou o estudo de redes com camadas ocultas não lineares.)</em>") +
                h("laboratorio", "3. Laboratório: tente separar com uma reta") +
                p("Selecione <strong>AND</strong> ou <strong>OR</strong> e ajuste os controles para encontrar uma reta que acerte 4/4 pontos. Em seguida, mude para <strong>XOR</strong> no modo <em>Classificador afim manual</em> e tente girá-la ou deslocá-la: no máximo 3 de 4 pontos ficarão corretos. Por fim, mude o seletor <em>Modelo</em> para <strong>Solução construída</strong> e acompanhe passo a passo como uma pequena rede com ReLU cria a faixa azul central e acerta os 4 pontos:") +
                lab("xor") +
                note("Capacidade de representação versus treinamento", " Quando a fórmula escolhida simplesmente não consegue desenhar a fronteira necessária (como uma reta tentando separar o XOR), treinar por mais tempo nunca resolverá o problema. Note também que a solução construída neste capítulo usa pesos escolhidos manualmente para provar que a arquitetura tem capacidade , o aprendizado automático desses pesos virá no Módulo III.") +
                h("construcao", "4. Uma solução explícita para o XOR com dois neurônios ReLU") +
                p("Como a pequena rede do laboratório conseguiu isolar a diagonal do XOR? Combinando <strong>dois neurônios ocultos com ativação ReLU</strong> (<i>h</i>₁ e <i>h</i>₂) antes de calcular o escore final <i>s</i> , ou seja, formando uma MLP 2 → 2 → 1:") +
                '<ul>' +
                '<li>O primeiro neurônio oculto soma os dois bits e aplica ReLU, medindo quantas entradas estão ativas:</li>' +
                '</ul>' +
                eq(sub('h', mn(1)) + mo('=') + fn('ReLU', sub('x', mn(1)) + mo('+') + sub('x', mn(2)))) +
                '<ul>' +
                '<li>O segundo neurônio oculto subtrai 1 antes da ReLU, de modo que ele permanece zerado quando há 0 ou 1 entrada ativa e <strong>só desperta quando ambas valem 1</strong>:</li>' +
                '</ul>' +
                eq(sub('h', mn(2)) + mo('=') + fn('ReLU', sub('x', mn(1)) + mo('+') + sub('x', mn(2)) + mo('−') + mn(1))) +
                '<ul>' +
                '<li>Na camada de saída, subtraímos duas vezes <i>h</i>₂ de <i>h</i>₁ (descontando o caso em que ambos os bits estavam ligados!) e ajustamos o viés em −0,5 para classificar por <i>s</i> ≥ 0:</li>' +
                '</ul>' +
                eq(mi('s') + mo('=') + sub('h', mn(1)) + mo('−') + mn(2) + sub('h', mn(2)) + mo('−') + mn('0,5')) +
                p("Acompanhe na tabela como cada par (<i>x</i>₁, <i>x</i>₂) é transformado pelos dois neurônios ocultos até acertar todas as quatro saídas do XOR:") +
                table(["Entrada (x₁, x₂)", "Soma x₁ + x₂", "h₁ = ReLU(x₁+x₂)", "h₂ = ReLU(x₁+x₂−1)", "Escore s = h₁−2h₂−0,5", "Classe (s ≥ 0)"], [["(0, 0)", 0, 0, 0, "−0,5", 0], ["(0, 1)", 1, 1, 0, "+0,5", 1], ["(1, 0)", 1, 1, 0, "+0,5", 1], ["(1, 1)", 2, 2, 1, "−0,5", 0]]) +
                p("As duas dobras da ReLU (em soma = 0 e soma = 1) permitiram subir o escore quando apenas um bit vale 1 e dobrá-lo de volta para baixo quando os dois bits valem 1!") +
                h("composicao", "5. O que acontece se empilharmos camadas sem não linearidades?") +
                p("Será que bastava empilhar duas camadas de pesos e vieses, mesmo <em>sem</em> usar uma função não linear como a ReLU entre elas? Vamos testar algebricamente: suponha que a primeira camada calcule apenas <strong>h</strong> = <strong>W</strong>₁<strong>x</strong> + <strong>b</strong>₁ (sem ativação não linear) e entregue esse vetor diretamente para uma segunda camada afim <strong>z</strong> = <strong>W</strong>₂<strong>h</strong> + <strong>b</strong>₂. Substituindo <strong>h</strong> na segunda equação:") +
                eq(mi('z') + mo('=') + sub('W', mn(2)) + mo('(') + sub('W', mn(1)) + mi('x') + mo('+') + sub('b', mn(1)) + mo(')') + mo('+') + sub('b', mn(2))) +
                p("Distribuindo a multiplicação por <strong>W</strong>₂ e agrupando quem multiplica <strong>x</strong> e quem é termo constante:") +
                eq(mi('z') + mo('=') + mo('(') + sub('W', mn(2)) + sub('W', mn(1)) + mo(')') + mi('x') + mo('+') + mo('(') + sub('W', mn(2)) + sub('b', mn(1)) + mo('+') + sub('b', mn(2)) + mo(')')) +
                p("Se chamarmos o produto de matrizes <strong>W</strong>₂<strong>W</strong>₁ de uma nova matriz <strong>W′</strong> e a soma constante <strong>W</strong>₂<strong>b</strong>₁ + <strong>b</strong>₂ de um novo viés <strong>b′</strong>, toda a rede de duas camadas reduz-se a <strong>z</strong> = <strong>W′x</strong> + <strong>b′</strong> , isto é, <strong>volta a ser uma única camada afim</strong> (uma única reta ou hiperplano), continuando incapaz de resolver o XOR! Quando inserimos uma função não linear φ (como a ReLU) entre as camadas , <strong>W</strong>₂φ(<strong>W</strong>₁<strong>x</strong> + <strong>b</strong>₁) + <strong>b</strong>₂ , não podemos tirar <strong>W</strong>₁<strong>x</strong> de dentro de φ, impedindo esse colapso e ampliando genuinamente a classe de funções que a rede consegue representar.") +
                deep("por que XOR é incompatível com uma única reta?", p("Para o ponto (0,0) ser classe 0, precisamos b&lt;0. Para (1,0) e (0,1) serem classe 1, w₁+b≥0 e w₂+b≥0. Somando, obtemos w₁+w₂+2b≥0. Como b&lt;0, segue w₁+w₂+b≥−b&gt;0; mas (1,1) precisaria de escore negativo. As condições são incompatíveis.")) +
                h("verificar", "6. Verifique sua compreensão") +
                quiz("a6q1", "Qual problema não pode ser separado por uma única fronteira afim?", ["AND.", "OR.", "XOR."], 2, "Os casos positivos do XOR ocupam posições opostas e as desigualdades entram em contradição.") +
                quiz("a6q2", "Com a solução construída, quais são h₁,h₂ e s para (1,1)?", ["2, 1, −0,5.", "2, 0, 1,5.", "1, 1, 0,5."], 0, "h₁=2, h₂=1 e s=2−2×1−0,5=−0,5.") +
                quiz("a6q3", "Duas transformações afins consecutivas sem não linearidade são equivalentes a quê?", ["Uma terceira camada necessariamente não linear.", "Uma única transformação afim.", "Uma sigmoide."], 1, "A substituição agrupa os produtos de matrizes e os vieses em uma única combinação afim.") +
                note("Síntese", " Não basta empilhar camadas de combinações afins para representar novas fronteiras. Na próxima lição, construiremos camadas com vários neurônios e analisaremos suas dimensões.")
        },
        {
            id: "camadas", chapter: "07", status: "complete", title: "Camadas e redes multicamadas", time: "30 min", subtitle: "Construa uma MLP e compreenda como as dimensões, conexões e vieses determinam seu número de parâmetros.",
            goals: ["Identificar entrada, camadas ocultas e saída.", "Mapear as conexões de um neurônio para uma linha de W.", "Calcular as dimensões das matrizes e a contagem de parâmetros."],
            body:
                h("arquitetura", "1. De um neurônio a uma camada") +
                p("No desafio do XOR vimos como dois neurônios trabalhando lado a lado sobre as mesmas entradas (<i>x</i>₁ e <i>x</i>₂) criaram duas ativações intermediárias que um terceiro neurônio combinou na saída. Quando organizamos vários neurônios em paralelo , de modo que <strong>cada neurônio receba todas as saídas da etapa anterior</strong>, mas tenha seus próprios pesos e seu próprio viés , formamos uma <strong>camada densa</strong> (<i>dense layer</i> ou <i>fully connected layer</i>).") +
                p("Ao encadearmos camadas densas em sequência, obtemos um <strong>perceptron multicamadas</strong> (<strong>MLP</strong>, <i>multilayer perceptron</i>), dividido em três papéis:") +
                '<ul>' +
                '<li><strong>Camada de entrada (<i>l</i> = 0):</strong> não realiza contas nem possui pesos; apenas entrega o vetor de atributos observado <strong>a</strong><sup>(0)</sup> = <strong>x</strong> (com <i>n</i>₀ componentes);</li>' +
                '<li><strong>Camadas ocultas (<i>hidden layers</i>):</strong> camadas intermediárias cujas ativações são representações internas construídas pela rede (chamadas “ocultas” porque não são nem a entrada bruta fornecida nem a resposta final exibida);</li>' +
                '<li><strong>Camada de saída (<i>l</i> = <i>L</i>):</strong> última camada parametrizada, responsável por produzir a predição final do modelo.</li>' +
                '</ul>' +
                mlpAnatomyDiagram() +
                p("Duas palavras descrevem o formato dessa estrutura: a <strong>largura</strong> (<i>width</i>, <i>n</i>ₗ) é a quantidade de unidades em uma camada vertical; já a <strong>profundidade</strong> (<i>depth</i>, <i>L</i>) conta, na convenção deste curso, apenas as <strong>camadas que possuem parâmetros ajustáveis</strong> (excluindo a entrada). Assim, a rede 2 → 2 → 1 acima tem larguras <i>n</i>₀ = 2, <i>n</i>₁ = 2, <i>n</i>₂ = 1 e profundidade <strong><i>L</i> = 2</strong>.") +
                h("matriz", "2. Uma linha de W para cada neurônio de destino") +
                p("Como calculamos uma camada inteira de uma só vez sem escrever uma fórmula separada para cada neurônio? Reutilizando a <strong>multiplicação matriz-vetor</strong> do Capítulo 2! Empilhamos os pesos do 1º neurônio na 1ª linha de uma matriz <strong>W</strong><sup>(<i>l</i>)</sup>, os pesos do 2º neurônio na 2ª linha, e assim até a linha <i>n</i>ₗ, enquanto guardamos os vieses no vetor-coluna <strong>b</strong><sup>(<i>l</i>)</sup>:") +
                eq(layer('𝐳', mi('l')) + mo('=') + layer('𝐖', mi('l')) + layer('𝐚', mi('l') + mo('−') + mn(1)) + mo('+') + layer('𝐛', mi('l'))) +
                '<figure class="diagram-card"><svg viewBox="0 0 760 240" role="img" aria-label="Uma camada com três ativações de entrada, dois neurônios de destino e a linha destacada da matriz W que calcula z j da camada l e depois a j da camada l"><defs><marker id="layer-row-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L8 5 L0 9 Z" fill="var(--orange)"/></marker></defs><text x="90" y="24" text-anchor="middle" fill="var(--blue)" font-size="13" font-weight="700">a⁽ˡ⁻¹⁾ · entradas</text><text x="380" y="24" text-anchor="middle" fill="var(--orange)" font-size="13" font-weight="700">linha j de W⁽ˡ⁾</text><text x="665" y="24" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">neurônio j</text><circle cx="90" cy="70" r="22" fill="var(--paper)" stroke="var(--blue)" stroke-width="2"/><circle cx="90" cy="120" r="22" fill="var(--paper)" stroke="var(--blue)" stroke-width="2"/><circle cx="90" cy="170" r="22" fill="var(--paper)" stroke="var(--blue)" stroke-width="2"/><text x="90" y="75" text-anchor="middle" fill="var(--ink)" font-size="13">a₁</text><text x="90" y="125" text-anchor="middle" fill="var(--ink)" font-size="13">a₂</text><text x="90" y="175" text-anchor="middle" fill="var(--ink)" font-size="13">a₃</text><rect x="290" y="45" width="180" height="150" rx="10" fill="var(--soft)" stroke="var(--orange)" stroke-width="2"/><text x="380" y="72" text-anchor="middle" fill="var(--orange)" font-size="13" font-weight="700">W⁽ˡ⁾</text><text x="380" y="103" text-anchor="middle" fill="var(--ink)" font-size="15">wⱼ₁  wⱼ₂  wⱼ₃</text><line x1="310" y1="120" x2="450" y2="120" stroke="var(--line)"/><text x="380" y="148" text-anchor="middle" fill="var(--muted)" font-size="12">uma linha por destino</text><text x="380" y="174" text-anchor="middle" fill="var(--ink)" font-size="13">+ bⱼ</text><line x1="115" y1="70" x2="290" y2="95" stroke="var(--orange)" stroke-width="2" marker-end="url(#layer-row-arrow)"/><line x1="115" y1="120" x2="290" y2="120" stroke="var(--orange)" stroke-width="2" marker-end="url(#layer-row-arrow)"/><line x1="115" y1="170" x2="290" y2="145" stroke="var(--orange)" stroke-width="2" marker-end="url(#layer-row-arrow)"/><line x1="470" y1="120" x2="615" y2="120" stroke="var(--accent)" stroke-width="2.5" marker-end="url(#layer-row-arrow)"/><circle cx="665" cy="120" r="35" fill="var(--accent-light)" stroke="var(--accent)" stroke-width="2.5"/><text x="665" y="113" text-anchor="middle" fill="var(--accent)" font-size="14" font-weight="700">zⱼ⁽ˡ⁾</text><text x="665" y="132" text-anchor="middle" fill="var(--ink)" font-size="12">φ → aⱼ⁽ˡ⁾</text><text x="380" y="225" text-anchor="middle" fill="var(--muted)" font-size="12">zⱼ⁽ˡ⁾ = wⱼ₁a₁ + wⱼ₂a₂ + wⱼ₃a₃ + bⱼ</text></svg><figcaption>A linha <strong>j</strong> reúne todos os pesos que chegam ao neurônio de destino <strong>j</strong>. O produto com <strong>a⁽ˡ⁻¹⁾</strong> e a soma do viés produzem <strong>zⱼ⁽ˡ⁾</strong>; só depois a ativação φ produz <strong>aⱼ⁽ˡ⁾</strong>.</figcaption></figure>' +
                p("Logo após encontrar o vetor de pré-ativações <strong>z</strong><sup>(<i>l</i>)</sup>, aplicamos a função de ativação φ<sup>(<i>l</i>)</sup> a cada neurônio da camada para obter o vetor de saídas <strong>a</strong><sup>(<i>l</i>)</sup> (que servirá de entrada para a camada seguinte <i>l</i> + 1):") +
                eq(layer('𝐚', mi('l')) + mo('=') + layer('φ', mi('l')) + mo('(') + layer('𝐳', mi('l')) + mo(')')) +
                p("<strong>Como ler e interpretar os índices:</strong> “o vetor <strong>z</strong> da camada <i>l</i> é igual à matriz <strong>W</strong> da camada <i>l</i> vezes o vetor <strong>a</strong> da camada <i>l</i> menos 1, mais o viés <strong>b</strong> da camada <i>l</i>”. Confira o significado de cada símbolo:") +
                table(["Símbolo", "Como ler", "Dimensão e significado"], [
                    ["(<i>l</i>)", "camada l", "Índice entre parênteses no sobrescrito identificando a camada (<i>l</i> = 1, …, <i>L</i>). <strong>Não é uma potência!</strong>"],
                    ["<strong>a</strong><sup>(<i>l</i>−1)</sup>", "ativação da camada l − 1", "Vetor-coluna (<i>n</i><sub><i>l</i>−1</sub> × 1) com os valores que saíram da etapa anterior (para <i>l</i> = 1, <strong>a</strong><sup>(0)</sup> = <strong>x</strong>)."],
                    ["<strong>W</strong><sup>(<i>l</i>)</sup>", "matriz de pesos da camada l", "Matriz (<i>n</i>ₗ × <i>n</i><sub><i>l</i>−1</sub>): possui <strong>uma linha para cada neurônio de destino</strong> e uma coluna para cada entrada recebida."],
                    ["<i>w</i><sup>(<i>l</i>)</sup><sub><i>ji</i></sub>", "peso destino j, origem i", "Elemento da linha <i>j</i> e coluna <i>i</i> de <strong>W</strong><sup>(<i>l</i>)</sup>: conecta a unidade <i>i</i> (anterior) ao neurônio <i>j</i> (atual)."],
                    ["<strong>b</strong><sup>(<i>l</i>)</sup>", "vetor de vieses da camada l", "Vetor-coluna (<i>n</i>ₗ × 1), com um viés <i>b</i><sub><i>j</i></sub> para cada neurônio de destino."],
                    ["<strong>z</strong><sup>(<i>l</i>)</sup> e <strong>a</strong><sup>(<i>l</i>)</sup>", "pré-ativações e ativações", "Vetores-coluna (<i>n</i>ₗ × 1) antes e depois de aplicar a função de ativação φ<sup>(<i>l</i>)</sup>."]
                ], "notation-table") +
                '<div class="dimension-flow"><span><b>W⁽ˡ⁾</b><small>nₗ × nₗ₋₁</small></span><b>×</b><span><b>a⁽ˡ⁻¹⁾</b><small>nₗ₋₁ × 1</small></span><b>+</b><span><b>b⁽ˡ⁾</b><small>nₗ × 1</small></span><b>=</b><span><b>z⁽ˡ⁾</b><small>nₗ × 1</small></span></div>' +
                p("Para nunca confundir a ordem dos índices em <i>w</i><sub><i>ji</i></sub> (destino <i>j</i> primeiro, origem <i>i</i> depois), acompanhe na animação abaixo uma camada retangular com <strong>3 entradas e 2 neurônios</strong> (3 → 2), onde a matriz <strong>W</strong> tem <strong>2 linhas × 3 colunas</strong>:") +
                anim("layer-matrix-map") +
                '<figure class="diagram-card"><svg viewBox="0 0 760 190" role="img" aria-label="Visão da camada densa inteira com quatro neurônios de destino apagados e o neurônio j destacado"><text x="90" y="22" text-anchor="middle" fill="var(--blue)" font-size="13" font-weight="700">a⁽ˡ⁻¹⁾</text><text x="665" y="22" text-anchor="middle" fill="var(--muted)" font-size="13" font-weight="700">camada l</text><g stroke="var(--line)" stroke-width="1.5" opacity="0.45"><path d="M115 48 L620 42 M115 48 L620 82 M115 48 L620 122 M115 48 L620 162 M115 95 L620 42 M115 95 L620 82 M115 95 L620 122 M115 95 L620 162 M115 142 L620 42 M115 142 L620 82 M115 142 L620 122 M115 142 L620 162"/></g><g fill="var(--paper)" stroke="var(--blue)" stroke-width="2"><circle cx="90" cy="48" r="21"/><circle cx="90" cy="95" r="21"/><circle cx="90" cy="142" r="21"/></g><g fill="var(--paper)" stroke="var(--muted)" stroke-width="1.5" opacity="0.3"><circle cx="665" cy="42" r="25"/><circle cx="665" cy="122" r="25"/><circle cx="665" cy="162" r="25"/></g><circle cx="665" cy="82" r="30" fill="var(--accent-light)" stroke="var(--accent)" stroke-width="2.5"/><text x="90" y="53" text-anchor="middle" fill="var(--ink)" font-size="12">a₁</text><text x="90" y="100" text-anchor="middle" fill="var(--ink)" font-size="12">a₂</text><text x="90" y="147" text-anchor="middle" fill="var(--ink)" font-size="12">a₃</text><text x="665" y="77" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">zⱼ⁽ˡ⁾</text><text x="665" y="94" text-anchor="middle" fill="var(--ink)" font-size="11">φ → aⱼ</text><text x="665" y="47" text-anchor="middle" fill="var(--muted)" font-size="11">z₁</text><text x="665" y="127" text-anchor="middle" fill="var(--muted)" font-size="11">zₖ</text><text x="665" y="167" text-anchor="middle" fill="var(--muted)" font-size="11">zₘ</text><text x="380" y="184" text-anchor="middle" fill="var(--muted)" font-size="12">Todas as entradas chegam a todos os destinos; destacamos apenas o cálculo de j.</text></svg><figcaption>A camada possui vários neurônios de destino. Os círculos apagados representam os outros cálculos, enquanto o neurônio <strong>j</strong> fica em destaque para acompanhar a linha correspondente de <strong>W⁽ˡ⁾</strong>.</figcaption></figure>' +
                h("contagem", "3. Quantos parâmetros existem na rede?") +
                p("Saber contar quantos parâmetros treináveis uma arquitetura possui ajuda a medir o tamanho do modelo. Na camada <i>l</i>, cada um dos <i>n</i>ₗ neurônios recebe <i>n</i><sub><i>l</i>−1</sub> conexões de peso <strong>mais 1 viés próprio</strong> , ou seja, cada neurônio carrega (<i>n</i><sub><i>l</i>−1</sub> + 1) parâmetros. Multiplicando pelos <i>n</i>ₗ neurônios da camada e somando da camada <i>l</i> = 1 até <i>L</i>, obtemos o total <i>P</i>:") +
                eq(mi('P') + mo('=') + sum('l', mi('L')) + sub('n', mi('l')) + mo('(') + sub('n', mi('l') + mo('−') + mn(1)) + mo('+') + mn(1) + mo(')')) +
                p("<strong>Como ler a fórmula:</strong> “o total de parâmetros <i>P</i> é igual ao somatório, da camada <i>l</i> = 1 até <i>L</i>, de <i>n</i>ₗ vezes (<i>n</i><sub><i>l</i>−1</sub> mais 1)”. Aplicando à nossa rede-base <strong>2 → 2 → 1</strong> (<i>n</i>₀ = 2, <i>n</i>₁ = 2, <i>n</i>₂ = 1):") +
                table(["Camada l", "Dimensão de W⁽ˡ⁾", "Dimensão de b⁽ˡ⁾", "Pesos (nₗ × nₗ₋₁)", "Vieses (nₗ)", "Subtotal nₗ(nₗ₋₁ + 1)"], [
                    ["1 · Oculta (2 → 2)", "2 × 2", "2 × 1", 4, 2, "2 × (2 + 1) = <strong>6</strong>"],
                    ["2 · Saída (2 → 1)", "1 × 2", "1 × 1", 2, 1, "1 × (2 + 1) = <strong>3</strong>"],
                    ["<strong>Total da rede</strong>", ",", ",", "<strong>6</strong>", "<strong>3</strong>", "<strong>9 parâmetros</strong>"]
                ]) +
                p("Note que funções de ativação fixas como ReLU, sigmoide e tanh não acrescentam parâmetros treináveis. Além disso, diferencie sempre as decisões: escolher as larguras (<i>n</i>ₗ) e a profundidade (<i>L</i>) define a <strong>arquitetura</strong> (hiperparâmetros definidos antes do treino); os números guardados dentro de <strong>W</strong><sup>(<i>l</i>)</sup> e <strong>b</strong><sup>(<i>l</i>)</sup> são os <strong>parâmetros ajustáveis</strong> pelo aprendizado.") +
                h("laboratorio", "4. Laboratório: construtor de arquitetura") +
                p("Monte redes de 1 a 4 camadas parametrizadas e altere a quantidade de entradas e neurônios. Escolha qualquer camada e neurônio de destino para ver suas conexões acenderem no grafo ao mesmo tempo em que sua linha é destacada na matriz <strong>W</strong> (experimente montar <strong>3 → 4 → 2</strong> e conferir os 26 parâmetros):") +
                lab("architecture") +
                h("interpretacao", "5. Capacidade de representação e tamanho") +
                p("Aumentar largura ou profundidade amplia a família de funções que uma MLP pode expressar , por exemplo, passar de 2 → 2 → 1 (9 parâmetros) para 3 → 4 → 2 (26 parâmetros). Porém, <strong>arquitetura não é rede treinada</strong>: ter mais parâmetros não garante que o algoritmo de otimização encontrará bons pesos nem assegura bom desempenho em dados novos (como estudaremos em generalização e <i>overfitting</i> no Módulo IV).") +
                deep("a camada de entrada possui pesos?", p("Nesta convenção, a entrada é apenas a representação inicial x, sem matriz própria. Os pesos da primeira camada conectam x aos primeiros neurônios de destino. Redes com outros tipos de operação podem ter regras de contagem diferentes; este capítulo trata apenas de camadas densas com viés.")) +
                h("verificar", "6. Verifique sua compreensão") +
                quiz("a7q1", "Qual a dimensão de W para uma camada que recebe 3 valores e possui 4 neurônios?", ["3 × 4", "4 × 3", "4 × 4"], 1, "Cada neurônio de destino tem uma linha contendo os 3 pesos das entradas.") +
                quiz("a7q2", "Quantos parâmetros há em 3 → 4 → 2, incluindo vieses?", ["20", "24", "26"], 2, "4(3+1)+2(4+1)=16+10=26.") +
                quiz("a7q3", "O que significa selecionar uma linha j de W?", ["Selecionar os pesos que chegam ao neurônio de destino j.", "Selecionar todos os neurônios da entrada.", "Selecionar a taxa de aprendizado."], 0, "A linha j reúne os pesos das conexões que chegam à unidade j da camada atual.") +
                note("Síntese", " Uma MLP possui camadas com dimensões consistentes. A notação matricial permite calcular todas as ativações de uma camada de uma vez.")
        },
        // AQUI
        {
            id: "propagacao",
            chapter: "08",
            status: "complete",
            title: "Propagação direta (forward pass)",
            time: "40 min",
            subtitle: "Execute os cálculos de uma rede 2 → 2 → 1 e conecte cada valor escalar à expressão matricial.",
            goals: [
                "Executar a propagação direta por camada.",
                "Identificar pré-ativações, ativações e o logit de saída.",
                "Inspecionar cada conexão e verificar a equivalência entre cálculo escalar e matricial."
            ],
            body:
                h("passagem", "1. O fluxo de uma predição e a leitura dos índices") +
                p("Na <strong>propagação direta</strong> (<i>forward pass</i>), os dados avançam da esquerda para a direita com pesos e vieses fixos: partimos de <strong>a</strong><sup>(0)</sup> = <strong>x</strong> e repetimos, camada a camada, soma ponderada e ativação até <strong>ŷ</strong>:") +
                eq(layer('𝐳', mi('l')) + mo('=') + layer('𝐖', mi('l')) + layer('𝐚', mi('l') + mo('−') + mn(1)) + mo('+') + layer('𝐛', mi('l'))) +
                eq(layer('𝐚', mi('l')) + mo('=') + layer('φ', mi('l')) + mo('(') + layer('𝐳', mi('l')) + mo(')')) +
                p("Use a animação abaixo para acompanhar o mapa de índices antes de entrar nos cálculos:") +
                anim("forward-notation") +
                p("Cada símbolo funciona como um <strong>endereço com dois campos</strong>:") +
                '<ul>' +
                '<li><strong>Sobrescrito <code>(l)</code>:</strong> camada atual (<code>(1)</code> = oculta, <code>(2)</code> = saída).</li>' +
                '<li><strong>Subscrito <code>j</code>:</strong> neurônio dentro da camada (ex.: <i>z</i>₁<sup>(1)</sup> e <i>z</i>₂<sup>(1)</sup> na camada 1; <i>z</i><sup>(2)</sup> no neurônio único da camada 2).</li>' +
                '</ul>' +
                forwardPipelineDiagram() +
                p("Encadeando as camadas de dentro para fora, a rede inteira equivale a uma única função composta:") +
                eq(mi('ŷ') + mo('=') + fn('σ', layer('𝐖', mn(2)) + fn('ReLU', layer('𝐖', mn(1)) + mi('𝐱') + mo('+') + layer('𝐛', mn(1))) + mo('+') + layer('b', mn(2)))) +

                h("parametros", "2. Rede-base: 9 parâmetros fixos e entrada") +
                p("Camada oculta com ReLU e saída com sigmoide (σ). Para <strong>x</strong> = (1; 2)<sup>T</sup>:") +
                eq(mi('𝐱') + mo('=') + mat([[1], [2]]) + mo(',') + layer('𝐖', mn(1)) + mo('=') + mat([['0,5', '0,5'], ['−1', '0,5']]) + mo(',') + layer('𝐛', mn(1)) + mo('=') + mat([[0], ['−0,5']])) +
                eq(layer('𝐖', mn(2)) + mo('=') + mat([['0,8', '−0,4']]) + mo(',') + layer('b', mn(2)) + mo('=') + mo('−') + mn('0,2')) +
                table(["Camada", "Parâmetro", "Papel na rede", "Valores"], [
                    ["(1) Oculta", "Linha 1 de <strong>W</strong><sup>(1)</sup>, <i>b</i>₁<sup>(1)</sup>", "Gera <i>z</i>₁<sup>(1)</sup>", "<i>w</i>₁₁<sup>(1)</sup> = 0,5 · <i>w</i>₁₂<sup>(1)</sup> = 0,5 · <i>b</i>₁<sup>(1)</sup> = 0"],
                    ["(1) Oculta", "Linha 2 de <strong>W</strong><sup>(1)</sup>, <i>b</i>₂<sup>(1)</sup>", "Gera <i>z</i>₂<sup>(1)</sup>", "<i>w</i>₂₁<sup>(1)</sup> = −1 · <i>w</i>₂₂<sup>(1)</sup> = 0,5 · <i>b</i>₂<sup>(1)</sup> = −0,5"],
                    ["(2) Saída", "Linha de <strong>W</strong><sup>(2)</sup>, <i>b</i><sup>(2)</sup>", "Gera <i>z</i><sup>(2)</sup> a partir de <strong>a</strong><sup>(1)</sup>", "<i>w</i>₁₁<sup>(2)</sup> = 0,8 · <i>w</i>₁₂<sup>(2)</sup> = −0,4 · <i>b</i><sup>(2)</sup> = −0,2"]
                ], "notation-table") +

                h("calculos", "3. Propagação camada por camada") +
                '<h3>3.1 Camada oculta (l = 1): z⁽¹⁾ e a⁽¹⁾</h3>' +
                p("Calculamos <strong>z</strong><sup>(1)</sup> = <strong>W</strong><sup>(1)</sup><strong>x</strong> + <strong>b</strong><sup>(1)</sup> e aplicamos ReLU componente a componente:") +
                eq(layer('𝐳', mn(1)) + mo('=') + mat([['0,5', '0,5'], ['−1', '0,5']]) + mat([[1], [2]]) + mo('+') + mat([[0], ['−0,5']]) + mo('=') + mat([['1,5'], ['−0,5']])) +
                eq(layer('𝐚', mn(1)) + mo('=') + fn('ReLU', mat([['1,5'], ['−0,5']])) + mo('=') + mat([['1,5'], [0]])) +
                anim("forward-layer1") +
                '<h3>3.2 Camada de saída (l = 2): z⁽²⁾ e ŷ</h3>' +
                p("A camada 2 recebe apenas <strong>a</strong><sup>(1)</sup> = [1,5; 0]<sup>T</sup> (não acessa <strong>x</strong> nem <strong>z</strong><sup>(1)</sup>):") +
                eq(mi('z') + power('', mn(2)) + mo('=') + mn('0,8') + mo('×') + mn('1,5') + mo('+') + mo('(') + mo('−') + mn('0,4') + mo(')') + mo('×') + mn(0) + mo('+') + mo('(') + mo('−') + mn('0,2') + mo(')') + mo('=') + mn(1)) +
                eq(mi('ŷ') + mo('=') + layer('a', mn(2)) + mo('=') + fn('σ', mn(1)) + mo('=') + frac(mn(1), mn(1) + mo('+') + power('e', mo('−') + mn(1))) + mo('≈') + mn('0,7310585786')) +
                anim("forward-layer2") +
                table(["Símbolo", "Onde fica", "Dimensão", "Valor"], [
                    ["<strong>a</strong><sup>(0)</sup> = <strong>x</strong>", "Entrada (camada 0)", "2 × 1", "(1; 2)<sup>T</sup>"],
                    ["<strong>z</strong><sup>(1)</sup>", "Pré-ativação oculta", "2 × 1", "(1,5; −0,5)<sup>T</sup>"],
                    ["<strong>a</strong><sup>(1)</sup>", "Pós-ReLU oculta", "2 × 1", "(1,5; 0)<sup>T</sup>"],
                    ["<i>z</i><sup>(2)</sup>", "Logit de saída", "1 × 1", "1"],
                    ["<strong>ŷ</strong> = <i>a</i><sup>(2)</sup>", "Saída σ(<i>z</i><sup>(2)</sup>)", "1 × 1", "0,7311 (≈ 73,11%)"]
                ], "notation-table") +

                h("laboratorio", "4. Laboratório interativo") +
                p("Varie <i>x</i>₁ e <i>x</i>₂ mantendo os 9 parâmetros fixos e compare o cálculo escalar com o matricial:") +
                lab("forward") +
                note("Predição não altera parâmetros", "Avaliar ŷ ≈ 0,7311 não modifica pesos nem vieses; o ajuste ocorre apenas no treino.") +

                h("inferencias", "5. Colapso de entradas distintas") +
                p("Compare <strong>x</strong> = (1; 2)<sup>T</sup> e <strong>x</strong> = (2; 1)<sup>T</sup>:") +
                table(["Etapa", "x = (1; 2)ᵀ", "x = (2; 1)ᵀ", "Leitura"], [
                    ["<i>z</i>₁<sup>(1)</sup>", "1,5", "1,5", "Pesos simétricos (0,5 e 0,5) mantêm a soma."],
                    ["<i>z</i>₂<sup>(1)</sup>", "−0,5", "−2,0", "Ambos negativos; mudam antes da ReLU."],
                    ["<strong>a</strong><sup>(1)</sup>", "(1,5; 0)<sup>T</sup>", "(1,5; 0)<sup>T</sup>", "ReLU zera valores negativos e unifica o estado."],
                    ["<i>z</i><sup>(2)</sup> / <strong>ŷ</strong>", "1 / ≈ 0,7311", "1 / ≈ 0,7311", "Mesma ativação oculta produz a mesma saída."]
                ], "notation-table") +
                deep("lotes em forma matricial", p("Com X ∈ ℝⁿ×ᴮ (exemplos nas colunas), Z = W X + b 1ᵀ repete o viés em todas as B colunas via broadcasting.")) +

                h("verificar", "6. Verificação") +
                quiz("a8q1", "Para x=(1,2)ᵀ, qual é z do segundo neurônio oculto?", ["−0,5", "0", "1,5"], 0, "z₂ = −1×1 + 0,5×2 − 0,5 = −0,5; após ReLU, vira 0.") +
                quiz("a8q2", "Para z⁽²⁾=1, a sigmoide produz aproximadamente:", ["1", "0,7311", "0,5"], 1, "σ(1) = 1/(1 + e⁻¹) ≈ 0,7311.") +
                quiz("a8q3", "Em um forward isolado ao mudar x, o que ocorre?", ["Pesos são ajustados.", "Arquitetura muda.", "Ativações podem mudar; parâmetros ficam fixos."], 2, "Forward apenas avalia a função com parâmetros fixos.") +
                note("Síntese", "Próximo capítulo: interpretar a saída em regressão, classificação binária e multiclasse.")
        },
        {
            id: "saidas", chapter: "09", status: "complete", title: "Saídas: regressão e classificação", time: "35 min", subtitle: "Escolha o tipo de saída de uma rede conforme a tarefa e aprenda a interpretar identidade, sigmoide e softmax.",
            goals: ["Distinguir regressão, classificação binária e multiclasse exclusiva.", "Calcular a sigmoide, alterar limiares e interpretar logits.", "Calcular softmax estável e identificar a classe de maior escore."],
            body:
                h("tarefas", "1. O que desejamos predizer?") +
                p("Nas camadas ocultas, a rede constrói representações internas dos dados. Quando chegamos à <strong>última camada</strong> (<i>l</i> = <i>L</i>), porém, o formato da saída precisa conversar diretamente com a pergunta do problema: queremos estimar uma medida numérica contínua, decidir entre duas categorias ou escolher uma entre várias classes mutuamente exclusivas?") +
                p("Compare no diagrama abaixo como o desenho da última camada muda em cada uma dessas três tarefas:") +
                outputHeadsDiagram() +
                table(["Tarefa", "Neurônios na saída", "Pré-ativação final", "Ativação de saída", "O que o modelo entrega"], [
                    ["Regressão escalar", "1 neurônio", "1 escalar <i>z</i> ∈ ℝ", "Identidade", "Um número real ŷ na escala do problema"],
                    ["Classificação binária", "1 neurônio", "1 logit <i>z</i> ∈ ℝ", "Sigmoide (σ)", "Escore <i>p</i> ∈ (0, 1) da classe 1 (e classe ĉ via limiar τ)"],
                    ["Multiclasse exclusiva", "<i>C</i> neurônios", "Vetor de <i>C</i> logits <strong>z</strong>", "Softmax", "<i>C</i> escores positivos (<i>p</i>₁, …, <i>p</i><sub><i>C</i></sub>) cuja soma é 1"]
                ], "notation-table") +
                h("regressao", "2. Regressão: prevendo uma quantidade contínua") +
                p("Quando o alvo é um valor numérico contínuo , como temperatura em graus Celsius, preço ou distância , não queremos esmagar a resposta entre 0 e 1. Por isso é comum usar um único neurônio na camada final com ativação <strong>identidade</strong>, devolvendo diretamente a pré-ativação <i>z</i> = <i>z</i><sup>(<i>L</i>)</sup>:") +
                eq(mi('ŷ') + mo('=') + mi('z')) +
                p("<strong>Como interpretar:</strong> se a última combinação afim resultar em <i>z</i> = −2,5, a predição é ŷ = −2,5 (por exemplo, −2,5 °C), preservando sinal e magnitude. <em>(Observação: quando o problema físico exige saídas estritamente positivas, pode-se escolher outra transformação apropriada ao domínio.)</em>") +
                h("binaria", "3. Classificação binária: logit, escore probabilístico e classe") +
                p("Em classificação binária existem apenas duas classes possíveis (0 ou 1). Basta <strong>um único neurônio de saída</strong>, mas precisamos separar três conceitos que costumam ser confundidos: o <strong>logit <i>z</i></strong>, o <strong>escore probabilístico <i>p</i></strong> e a <strong>classe prevista ĉ</strong>.") +
                p("Primeiro, a sigmoide logística transforma o logit real <i>z</i> (que pode ser qualquer número negativo ou positivo) em um escore contínuo <i>p</i> = ŷ ∈ (0, 1) associado à classe 1:") +
                eq(mi('p') + mo('=') + mi('ŷ') + mo('=') + fn('σ', mi('z')) + mo('=') + frac(mn(1), mn(1) + mo('+') + power('e', mo('−') + mi('z')))) +
                p("Depois , e fora da rede neural propriamente dita , escolhemos um <strong>limiar de decisão τ</strong> (<i>threshold</i>, como 0,5) para converter o número contínuo <i>p</i> em uma decisão discreta ĉ ∈ {0, 1}:") +
                eq(mi('ĉ') + mo('=') + mo('{') + '<mtable columnalign="left"><mtr><mtd><mn>1</mn></mtd><mtd><mtext>se</mtext><mspace width="0.4em"></mspace><mi>p</mi><mo>≥</mo><mi>τ</mi></mtd></mtr><mtr><mtd><mn>0</mn></mtd><mtd><mtext>caso contrário</mtext></mtd></mtr></mtable>') +
                flow([["1. Logit bruto z", "1"], ["2. Sigmoide p = σ(1)", "0,7311"], ["3. Regra p ≥ τ (τ = 0,5)", "ĉ = classe 1"]]) +
                p("Veja o efeito prático na nossa rede-base, em que <i>z</i><sup>(2)</sup> = 1 e <i>p</i> ≈ 0,7311: com o limiar padrão τ = 0,5, como 0,7311 ≥ 0,5, o modelo decide <strong>ĉ = 1</strong>. Se o problema exigir muita cautela antes de afirmar a classe 1 e subirmos o limiar para τ = 0,8, a decisão muda para <strong>ĉ = 0</strong> , mas repare que <strong>nem o logit <i>z</i> = 1, nem o escore <i>p</i> ≈ 0,7311, nem os pesos da rede mudaram</strong>; mudou apenas a régua de corte τ.") +
                h("multiclasse", "4. Classificação multiclasse exclusiva com Softmax") +
                p("E quando precisamos escolher <strong>exatamente uma</strong> entre <i>C</i> classes concorrentes (por exemplo, classificar uma imagem entre <i>C</i> = 3 categorias: gato, cão ou pássaro)? Nesse caso colocamos <strong><i>C</i> neurônios na camada de saída</strong>, produzindo um vetor de <i>C</i> logits brutos <strong>z</strong> = (<i>z</i>₁, <i>z</i>₂, …, <i>z</i><sub><i>C</i></sub>)<sup>T</sup>.") +
                p("Como os logits podem ser negativos e somar qualquer valor, aplicamos uma função coletiva chamada <strong>softmax</strong> em duas etapas: <strong>(1)</strong> elevamos <i>e</i> a cada logit (<i>e</i><sup><i>z</i><sub><i>k</i></sub></sup>), tornando todos os valores estritamente positivos; <strong>(2)</strong> dividimos cada resultado pela soma das exponenciais de todas as <i>C</i> classes:") +
                eq(sub('p', mi('k')) + mo('=') + frac(power('e', sub('z', mi('k'))), sum('j', mi('C')) + power('e', sub('z', mi('j'))))) +
                p("Graças à divisão pelo total no denominador, os <i>C</i> escores resultantes formam uma distribuição que soma 1, e a classe prevista ĉ é aquela que obtiver o maior escore:") +
                eq(sum('k', mi('C')) + sub('p', mi('k')) + mo('=') + mn(1) + mo(',') + '<mspace width="1.1em"></mspace>' + mi('ĉ') + mo('=') + '<munder><mi>argmax</mi><mi>k</mi></munder>' + '<mspace width="0.25em"></mspace>' + sub('p', mi('k'))) +
                p("<strong>Como ler as equações e por que aparecem dois índices (<i>k</i> e <i>j</i>):</strong>") +
                table(["Símbolo", "Como ler", "O que significa"], [
                    ["<i>C</i>", "cê", "Quantidade total de classes possíveis na tarefa (por exemplo, <i>C</i> = 3)."],
                    ["<i>k</i>", "índice da classe avaliada", "Identifica de qual classe (1, 2, …, <i>C</i>) estamos calculando a probabilidade <i>p</i><sub><i>k</i></sub> no numerador."],
                    ["<i>j</i> (no ∑)", "índice de soma no denominador", "Percorre todas as classes de <i>j</i> = 1 até <i>C</i> para somar <i>e</i><sup><i>z</i>₁</sup> + <i>e</i><sup><i>z</i>₂</sup> + … + <i>e</i><sup><i>z</i><sub><i>C</i></sub></sup>."],
                    ["<i>p</i><sub><i>k</i></sub> (ou ŷ<sub><i>k</i></sub>)", "escore softmax da classe k", "Fração positiva entre 0 e 1 atribuída à classe <i>k</i>; todas juntas somam 1 (100%)."],
                    ["argmax<sub><i>k</i></sub> <i>p</i><sub><i>k</i></sub>", "argumento do máximo", "Devolve <strong>qual índice de classe <i>k</i></strong> possui o maior valor <i>p</i><sub><i>k</i></sub> (não devolve o valor em si, e sim o número da classe vencedora!)."]
                ], "notation-table") +
                p("Acompanhe na animação abaixo a execução passo a passo da softmax para os três logits <strong>z</strong> = (2; 1; 0)<sup>T</sup>:") +
                anim("softmax-step") +
                table(["Classe k", "Logit zₖ", "Exponencial exp(zₖ)", "Divisão exp(zₖ) / Soma", "Softmax pₖ aprox."], [
                    ["Classe 1", "2", "<i>e</i>² ≈ 7,3891", "7,3891 / 11,1073", "<strong>0,6652</strong> (maior → ĉ = 1)"],
                    ["Classe 2", "1", "<i>e</i>¹ ≈ 2,7183", "2,7183 / 11,1073", "0,2447"],
                    ["Classe 3", "0", "<i>e</i>⁰ = 1,0000", "1,0000 / 11,1073", "0,0900"],
                    ["<strong>Total</strong>", ",", "<strong>11,1073</strong>", "11,1073 / 11,1073", "<strong>1,0000</strong>"]
                ]) +
                p("Como a função exponencial é estritamente crescente, a classe com o maior logit bruto (<i>z</i>₁ = 2) sempre recebe o maior escore softmax (<i>p</i>₁ ≈ 0,6652). <em>(Os valores exibidos são arredondados em quatro casas; internamente o cálculo utiliza precisão total.)</em>") +
                h("estabilidade", "5. Softmax numericamente estável no computador") +
                p("Existe um cuidado prático indispensável ao programar a softmax: se um logit for muito alto , por exemplo, <i>z</i>₁ = 1000 , o computador tentará calcular <i>e</i><sup>1000</sup>, que ultrapassa o limite numérico de ponto flutuante e vira <code>Infinity</code>, arruinando a divisão (<code>Infinity / Infinity = NaN</code>).") +
                p("A solução matemática é simples e exata: antes de calcular as exponenciais, encontramos o maior logit do vetor, <strong><i>m</i> = max(<i>z</i>₁, …, <i>z</i><sub><i>C</i></sub>)</strong>, e subtraímos <i>m</i> de todos os logits:") +
                eq(sub('p', mi('k')) + mo('=') + frac(power('e', sub('z', mi('k')) + mo('−') + mi('m')), sum('j', mi('C')) + power('e', sub('z', mi('j')) + mo('−') + mi('m')))) +
                p("<strong>Por que isso não altera nenhuma probabilidade?</strong> Pelas propriedades de potências, subtrair <i>m</i> no expoente equivale a dividir por <i>e</i><sup><i>m</i></sup> (pois <i>e</i><sup><i>z</i><sub><i>k</i></sub> − <i>m</i></sup> = <i>e</i><sup><i>z</i><sub><i>k</i></sub></sup> / <i>e</i><sup><i>m</i></sup>). Como dividimos o numerador e todas as parcelas do denominador pela mesma constante positiva <i>e</i><sup><i>m</i></sup>, ela se cancela! Para (2, 1, 0), temos <i>m</i> = 2 e calculamos as exponenciais seguras de (0, −1, −2) , exatamente a mesma resposta (0,6652; 0,2447; 0,0900), sem nenhum risco de estouro numérico (você pode comprovar isso no seletor da animação acima com logits 1002, 1001 e 1000!).") +
                h("laboratorio", "6. Laboratório: interpretador de saídas") +
                p("Escolha a tarefa. Em regressão, altere um valor real. Em classificação binária, mova o logit e o limiar independentemente. Em multiclasse, modifique os três logits e avance pela exponencial deslocada, normalização e decisão. O painel apresenta valores, escores e a classe de maior valor.") +
                lab("output-interpretation") +
                note("Um escore não é uma certeza", " Uma saída de 0,73 não garante que a predição esteja correta nem assegura que o modelo seja calibrado. O significado empírico dos escores depende do treinamento e dos dados de avaliação.") +
                deep("classes exclusivas versus multilabel", p("Softmax é apropriada quando as classes competem entre si, por exemplo, identificar exatamente um dos dígitos 0–9. Em multilabel, vários rótulos podem coexistir na mesma observação; é comum utilizar uma sigmoide por rótulo, em vez de forçar a soma das probabilidades a 1.")) +
                h("verificar", "7. Verifique sua compreensão") +
                quiz("a9q1", "Qual saída é comum ao prever um valor real sem restrição?", ["Identidade.", "Softmax de 3 classes.", "Limiar binário."], 0, "A identidade mantém a pré-ativação na reta real.") +
                quiz("a9q2", "Se p=0,73 e τ passa de 0,5 para 0,8, o que muda?", ["p passa a 0,8.", "A classe prevista passa de 1 para 0, mas p não muda.", "Os pesos são atualizados."], 1, "O limiar é uma regra de decisão aplicada depois da sigmoide.") +
                quiz("a9q3", "Para logits (2,1,0), qual é a classe argmax da softmax e a soma dos escores?", ["Classe 1; soma 1.", "Classe 2; soma 3.", "Classe 3; soma 0."], 0, "A softmax preserva a ordenação dos logits e normaliza os valores para somarem um.") +
                note("Síntese do Módulo II", " Você já sabe como definir uma arquitetura densa, propagar os dados e interpretar uma saída. O Módulo III mostrará como comparar a predição com um alvo e ajustar os parâmetros.")
        }
    ];
    const co = window.COURSE_CONTENT["redes-neurais"];
    const preserve = new Set(["aprender-dados", "algebra-linear", "funcoes"]);
    const initial = co.lessons.filter(l => preserve.has(l.id));
    const pilot = co.lessons.find(l => l.id === "aprendizado");
    co.lessons = [...initial, ...lessons, pilot];
    co.modules[1] = { title: "II. Construindo a rede", ids: lessons.map(l => l.id), range: "04–09", state: "Completo", planned: [] };
    co.glossary.push(["Pré-ativação", "Combinação afim calculada antes da função de ativação."], ["ReLU", "Função max(0,z), aplicada elemento a elemento."], ["Sigmoide", "Função logística que associa um escore real a uma saída entre 0 e 1."], ["Softmax", "Transformação de um vetor de logits para C escores positivos normalizados."], ["Logit", "Escore real antes da transformação probabilística."], ["Fronteira de decisão", "Conjunto de entradas que delimita regiões de classificação."], ["Camada densa", "Camada na qual cada neurônio recebe todos os valores da camada anterior."], ["Propagação direta", "Avaliação do modelo com parâmetros fixos da entrada até a saída."]);
    co.glossary = co.glossary.filter((t, i, a) => a.findIndex(v => v[0] === t[0]) === i);
    window.COURSE_CATALOG.find(c => c.id === "redes-neurais").duration = "10 lições disponíveis";
})();
