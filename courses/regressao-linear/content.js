(() => {
  "use strict";
  const id = "regressao-linear";
  const title = "Regressão Linear";
  const description = "Construa uma reta para prever o tempo de uma entrega. Ajuste seus coeficientes, meça os erros e avalie a previsão em um percurso novo.";
  const treino = [[1, 5], [2, 6], [3, 9]];
  const teste = [4, 12];
  const formato = (n, d = 3) => Number.isFinite(n) ? n.toLocaleString("pt-BR", { maximumFractionDigits: d }) : ",";

  // Auxiliares HTML e MathML nativo
  const h2 = (slug, text) => '<h2 id="' + slug + '">' + text + '</h2>';
  const p = text => '<p>' + text + '</p>';
  const eq = body => '<div class="math-block"><math display="block"><mrow>' + body + '</mrow></math></div>';
  const mi = t => '<mi>' + t + '</mi>', mn = t => '<mn>' + t + '</mn>', mo = t => '<mo>' + t + '</mo>';
  const mt = t => '<mtext>' + t + '</mtext>', row = t => '<mrow>' + t + '</mrow>';
  const sub = (a, b) => '<msub>' + row(a) + row(b) + '</msub>';
  const sup = (a, b) => '<msup>' + row(a) + row(b) + '</msup>';
  const over = (a, b) => '<mover>' + row(a) + row(b) + '</mover>';
  const frac = (a, b) => '<mfrac>' + row(a) + row(b) + '</mfrac>';
  const par = t => mo('(') + t + mo(')');
  const sum = (i, n) => '<munderover>' + mo('∑') + row(mi(i) + mo('=') + mn(1)) + row(n) + '</munderover>';
  const xbar = over(mi('x'), mo('¯')), ybar = over(mi('y'), mo('¯'));
  const table = (heads, rows, cls) =>
    '<div class="table-wrap"><table' + (cls ? ' class="' + cls + '"' : '') + '><thead><tr>' +
    heads.map(t => '<th>' + t + '</th>').join("") + '</tr></thead><tbody>' +
    rows.map(r => '<tr>' + r.map(t => '<td>' + t + '</td>').join("") + '</tr>').join("") + '</tbody></table></div>';
  const esc = t => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const quiz = (qid, q, opts, correct, why) =>
    '<form class="quiz" data-correct="' + correct + '" data-explanation="' + esc(why) + '"><p>' + q + '</p>' +
    opts.map((a, i) => '<label><input required type="radio" name="' + qid + '" value="' + i + '"><span>' + a + '</span></label>').join("") +
    '<button class="secondary" type="submit">Verificar resposta</button><p class="feedback" aria-live="polite"></p></form>';
  const note = (heading, body) => '<div class="note"><strong>' + heading + '</strong> ' + body + '</div>';
  const deep = (heading, body) => '<details><summary>Aprofundamento: ' + heading + '</summary>' + body + '</details>';
  const mount = name => '<div class="lab-mount" data-lab="' + name + '"></div>';

  // Diagrama SVG 1: Anatomia geométrica da reta ŷ = b + wx
  function lineAnatomyDiagram() {
    const ox = 64, oy = 18, gw = 400, gh = 176;
    const X = u => ox + u / 3.6 * gw, Y = v => oy + (10 - v) / 10 * gh;
    return '<figure class="diagram-card"><svg viewBox="0 0 760 226" role="img" aria-label="Anatomia geométrica da reta de regressão y chapéu igual a b mais w vezes x: o intercepto b é a altura em x igual a 0 e a inclinação w é o aumento na previsão a cada 1 km adicional">' +
      '<line x1="' + ox + '" y1="' + (oy + gh) + '" x2="' + (ox + gw) + '" y2="' + (oy + gh) + '" stroke="var(--line)" stroke-width="1.5"/>' +
      '<line x1="' + ox + '" y1="' + oy + '" x2="' + ox + '" y2="' + (oy + gh) + '" stroke="var(--line)" stroke-width="1.5"/>' +
      [0, 1, 2, 3].map(k => '<line x1="' + X(k).toFixed(1) + '" y1="' + oy + '" x2="' + X(k).toFixed(1) + '" y2="' + (oy + gh) + '" stroke="var(--line)" stroke-width="0.9" opacity="0.6"/><text x="' + X(k).toFixed(1) + '" y="' + (oy + gh + 16) + '" text-anchor="middle" fill="var(--muted)" font-size="11">' + k + ' km</text>').join("") +
      [0, 2, 4, 6, 8, 10].map(v => '<text x="' + (ox - 10) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" fill="var(--muted)" font-size="10.5">' + v + '</text>').join("") +
      '<line x1="' + X(0).toFixed(1) + '" y1="' + Y(2).toFixed(1) + '" x2="' + X(3.5).toFixed(1) + '" y2="' + Y(9).toFixed(1) + '" stroke="var(--accent)" stroke-width="2.6"/>' +
      // Degrau +1 km -> +w = +2 min
      '<line x1="' + X(1).toFixed(1) + '" y1="' + Y(4).toFixed(1) + '" x2="' + X(2).toFixed(1) + '" y2="' + Y(4).toFixed(1) + '" stroke="var(--blue)" stroke-width="2.2"/>' +
      '<line x1="' + X(2).toFixed(1) + '" y1="' + Y(4).toFixed(1) + '" x2="' + X(2).toFixed(1) + '" y2="' + Y(6).toFixed(1) + '" stroke="var(--orange)" stroke-width="2.4"/>' +
      '<text x="' + X(1.5).toFixed(1) + '" y="' + (Y(4) + 15).toFixed(1) + '" text-anchor="middle" fill="var(--blue)" font-size="11.5" font-weight="700">+1 km</text>' +
      '<text x="' + (X(2) + 8).toFixed(1) + '" y="' + Y(5).toFixed(1) + '" fill="var(--orange)" font-size="11.5" font-weight="700">+w = +2 min</text>' +
      // Intercepto b
      '<circle cx="' + X(0).toFixed(1) + '" cy="' + Y(2).toFixed(1) + '" r="6" fill="var(--orange)" stroke="var(--paper)" stroke-width="2"/>' +
      '<text x="' + (X(0) + 10).toFixed(1) + '" y="' + (Y(2) - 8).toFixed(1) + '" fill="var(--orange)" font-size="11.5" font-weight="700">b = 2 min (em x = 0)</text>' +
      // Pontos de treino
      treino.map(([u, v]) => '<circle cx="' + X(u).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="5.5" fill="var(--blue)" stroke="var(--paper)" stroke-width="2"/>').join("") +
      // Cartão explicativo à direita
      '<rect x="498" y="22" width="246" height="174" rx="10" fill="var(--soft)" stroke="var(--line)" stroke-width="1.2"/>' +
      '<text x="514" y="48" fill="var(--ink)" font-size="13" font-weight="700">Reta de hipótese: ŷ = 2 + 2x</text>' +
      '<text x="514" y="76" fill="var(--orange)" font-size="12" font-weight="700">● Intercepto b (min)</text>' +
      '<text x="514" y="93" fill="var(--muted)" font-size="11">Tempo base quando x = 0 km.</text>' +
      '<text x="514" y="124" fill="var(--accent)" font-size="12" font-weight="700">― Inclinação w (min/km)</text>' +
      '<text x="514" y="141" fill="var(--muted)" font-size="11">Quanto ŷ sobe a cada +1 km.</text>' +
      '<text x="514" y="172" fill="var(--blue)" font-size="12" font-weight="700">● Pontos observados (xᵢ, yᵢ)</text>' +
      '<text x="514" y="188" fill="var(--muted)" font-size="11">Entregas reais: (1;5), (2;6) e (3;9).</text>' +
      '</svg><figcaption>Cada parâmetro da reta tem um papel visual claro: alterar <i>b</i> desloca a reta verticalmente sem girar; alterar <i>w</i> gira a inclinação da reta.</figcaption></figure>';
  }

  // Diagrama SVG 2: Treino congelado vs. Extrapolação no teste reservado
  function evaluationFlowDiagram() {
    return '<figure class="diagram-card"><svg viewBox="0 0 760 176" role="img" aria-label="Fluxo de avaliação independente: ajustar b e w somente no intervalo de treino de 1 a 3 km, congelar a reta e depois avaliar a extrapolação em 4 km">' +
      '<defs><marker id="reg-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--ink)"/></marker></defs>' +
      '<rect x="14" y="34" width="212" height="92" rx="10" fill="var(--soft)" stroke="var(--blue)" stroke-width="1.8"/>' +
      '<text x="120" y="58" text-anchor="middle" fill="var(--blue)" font-size="12.5" font-weight="700">1. Treino (1 a 3 km)</text>' +
      '<text x="120" y="78" text-anchor="middle" fill="var(--ink)" font-size="11.5">(1; 5), (2; 6), (3; 9)</text>' +
      '<text x="120" y="98" text-anchor="middle" fill="var(--muted)" font-size="11">Ajuste de b = 8/3 e w = 2</text>' +
      '<text x="120" y="114" text-anchor="middle" fill="var(--muted)" font-size="10.5">EQM treino ≈ 0,222 min²</text>' +
      '<line x1="228" y1="80" x2="274" y2="80" stroke="var(--ink)" stroke-width="1.8" marker-end="url(#reg-arr)"/>' +
      '<rect x="278" y="34" width="196" height="92" rx="10" fill="var(--accent-light)" stroke="var(--accent)" stroke-width="2"/>' +
      '<text x="376" y="58" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">2. Modelo congelado</text>' +
      '<text x="376" y="81" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,Georgia,serif" font-size="14" font-weight="700">ŷ = 8/3 + 2x</text>' +
      '<text x="376" y="103" text-anchor="middle" fill="var(--muted)" font-size="11">Sem mexer em b ou w</text>' +
      '<text x="376" y="118" text-anchor="middle" fill="var(--muted)" font-size="10.5">ao olhar o teste</text>' +
      '<line x1="476" y1="80" x2="522" y2="80" stroke="var(--ink)" stroke-width="1.8" marker-end="url(#reg-arr)"/>' +
      '<rect x="526" y="34" width="220" height="92" rx="10" fill="var(--soft)" stroke="var(--orange)" stroke-width="1.8"/>' +
      '<text x="636" y="58" text-anchor="middle" fill="var(--orange)" font-size="12.5" font-weight="700">3. Teste reservado (4 km)</text>' +
      '<text x="636" y="78" text-anchor="middle" fill="var(--ink)" font-size="11.5">Previsto: ŷ ≈ 10,667 min</text>' +
      '<text x="636" y="97" text-anchor="middle" fill="var(--muted)" font-size="11">Fora do intervalo [1, 3] km</text>' +
      '<text x="636" y="114" text-anchor="middle" fill="var(--orange)" font-size="10.5" font-weight="650">Região de extrapolação</text>' +
      '<text x="380" y="156" text-anchor="middle" fill="var(--muted)" font-size="11.5">Regra de ouro: se o ponto de teste influenciar o ajuste da reta, ele deixa de ser uma avaliação independente.</text>' +
      '</svg><figcaption>Separação entre ajuste no treino e avaliação fora do treino: primeiro congelamos a reta, depois medimos o erro na entrega reservada.</figcaption></figure>';
  }

  // Animação 1: Cálculo passo a passo dos resíduos e do EQM
  function animEqm(root) {
    const { $, stepWidget } = PortalLabs.helpers;
    root.innerHTML = '<section class="lab"><div class="lab-header"><h3>Passo a passo: dos resíduos ao EQM para ŷ = 2 + 2x</h3><span>Animação</span></div><p class="lab-description">Acompanhe como cada entrega gera um resíduo eᵢ = yᵢ − ŷᵢ, como elevamos ao quadrado e como tiramos a média final.</p><div class="algebra-board"></div><div class="lab-extra"></div></section>';
    const board = $(root, ".algebra-board"), extra = $(root, ".lab-extra");
    const items = treino.map(([x, y], i) => {
      const yhat = 2 + 2 * x, e = y - yhat;
      return { name: ["A", "B", "C"][i], x, y, yhat, e, sq: e * e };
    });
    const box = (cls, label, val) => '<div class="dot-term ' + cls + '"><small>' + label + '</small><b>' + val + '</b></div>';
    const draw = s => {
      const st = k => s === k ? "is-active" : s > k ? "is-done" : "is-pending";
      board.innerHTML =
        '<div class="dot-terms" style="border-top:0;margin-top:0;padding-top:0">' +
        items.map((it, idx) => box(st(idx), "Entrega " + it.name + " (" + it.x + " km)", s >= idx ? "e" + (idx + 1) + " = " + it.y + " − " + it.yhat + " = " + it.e + "  |  e² = " + it.sq : "y = " + it.y + ", ŷ = " + it.yhat)).join("") +
        '</div>' +
        '<div class="dot-terms">' +
        box(st(3), "Soma dos quadrados ∑ eᵢ²", s >= 3 ? "1 + 0 + 1 = 2 min²" : "?") +
        '<b class="algebra-symbol">÷ 3 →</b>' +
        box(s === 4 ? "is-done" : "is-pending", "EQM (média)", s >= 4 ? "2 / 3 ≈ 0,667 min²" : "?") +
        '<b class="algebra-symbol">→</b>' +
        box(s === 4 ? "is-done" : "is-pending", "REQM = √EQM", s >= 4 ? "≈ 0,816 min" : "?") +
        '</div>';
    };
    stepWidget(extra, 5, i => {
      draw(i);
      return [
        { title: "1. Entrega A (1 km): previsto 4 min, observado 5 min.", formula: "e₁ = 5 − 4 = +1 min   →   e₁² = 1² = 1 min²" },
        { title: "2. Entrega B (2 km): previsto 6 min, observado 6 min (acerto exato!).", formula: "e₂ = 6 − 6 = 0 min   →   e₂² = 0² = 0 min²" },
        { title: "3. Entrega C (3 km): previsto 8 min, observado 9 min.", formula: "e₃ = 9 − 8 = +1 min   →   e₃² = 1² = 1 min²" },
        { title: "4. Some os três quadrados dos resíduos.", formula: "∑ eᵢ² = 1 + 0 + 1 = 2 min²" },
        { title: "5. Divida por n = 3 entregas para obter o EQM (e tire a raiz para voltar a minutos).", formula: "EQM = 2 / 3 ≈ 0,667 min²   |   REQM = √(2/3) ≈ 0,816 min" }
      ][i];
    }, null, 0);
  }

  // Animação 2: Cálculo passo a passo da reta de mínimos quadrados
  function animOls(root) {
    const { $, stepWidget } = PortalLabs.helpers;
    root.innerHTML = '<section class="lab"><div class="lab-header"><h3>Execução passo a passo: mínimos quadrados nas 3 entregas</h3><span>Animação</span></div><p class="lab-description">Acompanhe o cálculo exato do centro (x̄, ȳ), dos desvios, da inclinação w e do intercepto b.</p><div class="algebra-board"></div><div class="lab-extra"></div></section>';
    const board = $(root, ".algebra-board"), extra = $(root, ".lab-extra");
    const box = (cls, label, val) => '<div class="dot-term ' + cls + '"><small>' + label + '</small><b>' + val + '</b></div>';
    const draw = s => {
      const st = k => s === k ? "is-active" : s > k ? "is-done" : "is-pending";
      board.innerHTML =
        '<div class="dot-terms" style="border-top:0;margin-top:0;padding-top:0">' +
        box(st(0), "1. Centro (x̄, ȳ)", "x̄ = 2 km · ȳ = 20/3 ≈ 6,667") +
        '<b class="algebra-symbol">→</b>' +
        box(st(1), "2. Desvios de x", s >= 1 ? "(−1; 0; +1)" : "?") +
        box(st(1), "2. Desvios de y", s >= 1 ? "(−5/3; −2/3; +7/3)" : "?") +
        '</div>' +
        '<div class="dot-terms">' +
        box(st(2), "3. Numerador ∑(xᵢ−x̄)(yᵢ−ȳ)", s >= 2 ? "5/3 + 0 + 7/3 = 4" : "?") +
        box(st(2), "3. Denominador ∑(xᵢ−x̄)²", s >= 2 ? "1 + 0 + 1 = 2" : "?") +
        '<b class="algebra-symbol">→</b>' +
        box(st(3), "4. Inclinação ótima w", s >= 3 ? "w = 4 / 2 = 2 min/km" : "?") +
        '<b class="algebra-symbol">→</b>' +
        box(s === 4 ? "is-done" : "is-pending", "5. Intercepto b = ȳ − wx̄", s >= 4 ? "b = 8/3 ≈ 2,667 min" : "?") +
        '</div>';
    };
    stepWidget(extra, 5, i => {
      draw(i);
      return [
        { title: "1. Encontre o centro de massa (x̄, ȳ) das três entregas.", formula: "x̄ = (1 + 2 + 3) / 3 = 2 km   |   ȳ = (5 + 6 + 9) / 3 = 20/3 ≈ 6,667 min" },
        { title: "2. Subtraia as médias para medir o desvio de cada entrega em relação ao centro.", formula: "xᵢ − x̄ = (−1; 0; +1)   |   yᵢ − ȳ = (−5/3; −2/3; +7/3)" },
        { title: "3. Multiplique desvios correspondentes (numerador) e eleve desvios de x ao quadrado (denominador).", formula: "Num. = (−1)(−5/3) + 0 + (+1)(+7/3) = 12/3 = 4   |   Den. = (−1)² + 0² + 1² = 2" },
        { title: "4. Divida numerador pelo denominador para obter a inclinação ótima w.", formula: "w = 4 / 2 = 2 min/km" },
        { title: "5. Garanta que a reta passe por (x̄, ȳ) calculando b = ȳ − wx̄.", formula: "b = 20/3 − 2 × 2 = 8/3 ≈ 2,667 min   →   EQM cai de 0,667 para 0,222 min²!" }
      ][i];
    }, null, 0);
  }

  // Laboratório interativo adaptado a cada uma das 4 lições
  function experiment(root, slug) {
    const { $, labFrame, range, canvasDraw, plotAxes, line, circle, txt, stat, css, redrawOnResize } = PortalLabs.helpers;
    const testing = slug === "avaliacao";
    const showSquaresDefault = slug === "residuos";
    const showCenter = slug === "ajuste";
    const titles = {
      previsao: ["Explore a reta ŷ = b + wx", "Altere b e w com os controles e observe como a reta e as previsões mudam em cada distância."],
      residuos: ["Visualize os resíduos e seus quadrados", "As linhas laranjas mostram os resíduos eᵢ; os quadrados translúcidos têm área igual a eᵢ²."],
      ajuste: ["Encontre a reta de mínimos quadrados", "Tente reduzir o EQM manualmente até o mínimo (0,222 min²) e compare com a solução exata passando por (x̄, ȳ)."],
      avaliacao: ["Avaliação fora do treino (extrapolação em 4 km)", "A reta já está congelada com b = 8/3 e w = 2. Anote sua previsão para 4 km antes de revelar o dado reservado."]
    };
    const [labTitle, labDesc] = titles[slug];
    const { c, controls, extra } = labFrame(root, labTitle, labDesc, 260);
    if (testing) {
      controls.innerHTML = '<div class="toolrow"><button type="button" class="primary" data-act="reveal">Revelar entrega de teste (4 km)</button><button type="button" class="secondary" data-act="hide" disabled>↺ Ocultar novamente</button></div>';
    } else {
      controls.innerHTML =
        '<div class="control-grid">' +
        range("reg-b", "Intercepto b (min)", 0, 6, 0.1, 2) +
        range("reg-w", "Inclinação w (min/km)", 0, 4, 0.1, 2) +
        '</div><div class="toolrow">' +
        (slug === "residuos" ? '<label><input type="checkbox" id="reg-sq" checked> Mostrar quadrados dos resíduos (eᵢ²)</label>' : '') +
        (slug === "ajuste" ? '<button type="button" class="primary" data-act="fit">Ajustar aos dados de treino (mínimos quadrados)</button>' : '') +
        '<button type="button" class="secondary" data-act="reset">↺ Reiniciar (b = 2, w = 2)</button>' +
        '</div>';
    }

    let revealed = false;
    let exactFit = false;
    function getParams() {
      if (testing) return { b: 8 / 3, w: 2 };
      if (exactFit) return { b: 8 / 3, w: 2 };
      return { b: Number($(controls, "#reg-b").value), w: Number($(controls, "#reg-w").value) };
    }

    function draw() {
      const { b, w } = getParams();
      if (!testing) {
        $(controls, "#reg-b-value").textContent = formato(b, 3);
        $(controls, "#reg-w-value").textContent = formato(w, 3);
      }
      const showSq = showSquaresDefault && $(controls, "#reg-sq")?.checked;
      const points = revealed ? [...treino, teste] : treino;
      const ymax = Math.max(14, Math.ceil(b + 4.5 * w));

      canvasDraw(c, (ctx, width, height) => {
        const ax = plotAxes(ctx, width, height, 0, 4.5, 0, ymax, "Distância (km)", "Tempo (min)");
        ctx.save();
        ctx.beginPath();
        ctx.rect(ax.m.l, ax.m.t, width - ax.m.l - ax.m.r, height - ax.m.t - ax.m.b);
        ctx.clip();

        // Faixa de extrapolação na lição 4
        if (testing) {
          ctx.fillStyle = css("--orange");
          ctx.globalAlpha = 0.08;
          ctx.fillRect(ax.X(3), ax.m.t, ax.X(4.5) - ax.X(3), height - ax.m.t - ax.m.b);
          ctx.globalAlpha = 1;
          line(ctx, ax.X(3), ax.m.t, ax.X(3), height - ax.m.b, css("--orange"), 1.3, [4, 4]);
          txt(ctx, "Treino (1–3 km)", ax.X(1.5), ax.m.t + 14, css("--muted"), 10.5, "center", 650);
          txt(ctx, "Extrapolação", ax.X(3.75), ax.m.t + 14, css("--orange"), 10.5, "center", 700);
        }

        // Quadrados geométricos dos resíduos na lição 2
        if (showSq) {
          for (const [x, y] of points) {
            const py = ax.Y(y), pHat = ax.Y(b + w * x), side = Math.abs(py - pHat);
            if (side > 0.5) {
              ctx.fillStyle = css("--orange");
              ctx.globalAlpha = 0.16;
              ctx.fillRect(ax.X(x), Math.min(py, pHat), side, side);
              ctx.globalAlpha = 0.6;
              ctx.strokeStyle = css("--orange");
              ctx.lineWidth = 1.2;
              ctx.strokeRect(ax.X(x), Math.min(py, pHat), side, side);
              ctx.globalAlpha = 1;
            }
          }
        }

        // Reta de regressão
        line(ctx, ax.X(0), ax.Y(b), ax.X(4.5), ax.Y(b + 4.5 * w), css("--accent"), 2.4);

        // Centro de massa (x̄, ȳ) na lição 3
        if (showCenter) {
          circle(ctx, ax.X(2), ax.Y(20 / 3), 7, css("--accent-light"), css("--accent"), 2.2);
          txt(ctx, "Centro (x̄, ȳ)", ax.X(2) + 48, ax.Y(20 / 3) + 12, css("--accent"), 10.5, "center", 700);
        }

        // Previsão marcada em 4 km na lição 4 (antes ou depois de revelar)
        if (testing) {
          const px = ax.X(4), py = ax.Y(b + 4 * w);
          ctx.beginPath();
          ctx.moveTo(px, py - 7); ctx.lineTo(px + 7, py); ctx.lineTo(px, py + 7); ctx.lineTo(px - 7, py);
          ctx.closePath();
          ctx.fillStyle = css("--accent"); ctx.fill();
          ctx.strokeStyle = css("--paper"); ctx.lineWidth = 1.5; ctx.stroke();
        }

        // Resíduos e pontos observados
        for (const [x, y] of points) {
          line(ctx, ax.X(x), ax.Y(y), ax.X(x), ax.Y(b + w * x), css("--orange"), 2, [4, 3]);
          circle(ctx, ax.X(x), ax.Y(y), 5.5, css(x === 4 ? "--orange" : "--blue"), css("--paper"), 1.8);
        }
        ctx.restore();
      });

      const eqm = treino.reduce((s, [x, y]) => s + (y - b - w * x) ** 2, 0) / treino.length;
      const reqm = Math.sqrt(eqm);
      const sumRes = treino.reduce((s, [x, y]) => s + (y - b - w * x), 0);
      const pred4 = b + 4 * w;

      const statsHtml = testing
        ? '<div class="stat-grid">' +
        stat("Previsão em 4 km", formato(pred4, 3) + " min") +
        stat("Observado em 4 km", revealed ? "12 min" : "Oculto") +
        stat("Resíduo no teste", revealed ? "+" + formato(12 - pred4, 3) + " min" : ",") +
        stat("EQM de treino", formato(eqm, 3) + " min²") + '</div>'
        : '<div class="stat-grid">' +
        stat("Equação atual", "ŷ = " + formato(b, 2) + " + " + formato(w, 2) + "x") +
        stat("EQM de treino", formato(eqm, 3) + " min²") +
        stat("REQM (√EQM)", formato(reqm, 3) + " min") +
        (slug === "ajuste"
          ? stat("Mínimo possível", "0,222 min²")
          : slug === "residuos"
            ? stat("Soma ∑ eᵢ", formato(sumRes, 2) + " min")
            : stat("Previsão em 3 km", formato(b + 3 * w, 2) + " min")) + '</div>';

      const showSqCol = slug === "residuos" || slug === "ajuste";
      extra.innerHTML = statsHtml +
        '<div class="table-wrap"><table><thead><tr><th>Entrega</th><th>Distância x (km)</th><th>Observado y (min)</th><th>Previsto ŷ (min)</th><th>Resíduo e = y − ŷ</th>' +
        (showSqCol ? '<th>Quadrado e² (min²)</th>' : '') + '</tr></thead><tbody>' +
        points.map(([x, y], idx) => {
          const yhat = b + w * x, res = y - yhat, isTest = x === 4;
          return '<tr' + (isTest ? ' class="active-data"' : '') + '><td>' + (isTest ? 'Teste' : ["A", "B", "C"][idx]) + '</td><td>' + x + '</td><td>' + y + '</td><td>' + formato(yhat, 3) + '</td><td>' + (res > 0 ? "+" : "") + formato(res, 3) + '</td>' +
            (showSqCol ? '<td>' + formato(res * res, 3) + '</td>' : '') + '</tr>';
        }).join("") + '</tbody></table></div>';
    }

    if (testing) {
      const btnReveal = $(controls, '[data-act="reveal"]'), btnHide = $(controls, '[data-act="hide"]');
      btnReveal.onclick = () => { revealed = true; btnReveal.disabled = true; btnHide.disabled = false; draw(); };
      btnHide.onclick = () => { revealed = false; btnReveal.disabled = false; btnHide.disabled = true; draw(); };
    } else {
      controls.oninput = () => { exactFit = false; draw(); };
      const btnFit = $(controls, '[data-act="fit"]');
      if (btnFit) btnFit.onclick = () => {
        exactFit = true;
        $(controls, "#reg-b").value = (8 / 3).toFixed(2);
        $(controls, "#reg-w").value = "2";
        draw();
      };
      $(controls, '[data-act="reset"]').onclick = () => {
        exactFit = false;
        $(controls, "#reg-b").value = "2";
        $(controls, "#reg-w").value = "2";
        if ($(controls, "#reg-sq")) $(controls, "#reg-sq").checked = true;
        draw();
      };
    }

    draw();
    redrawOnResize(c, draw);
  }

  const labs = {
    "regressao-linear-previsao": root => experiment(root, "previsao"),
    "regressao-linear-residuos": root => experiment(root, "residuos"),
    "regressao-linear-ajuste": root => experiment(root, "ajuste"),
    "regressao-linear-avaliacao": root => experiment(root, "avaliacao"),
    "regressao-linear-anim-eqm": animEqm,
    "regressao-linear-anim-ols": animOls
  };

  const lessons = [
    {
      id: "previsao", chapter: "01", status: "complete", title: "Da distância à previsão", time: "20 min",
      subtitle: "Interprete a inclinação e o intercepto em suas unidades físicas para transformar distância em tempo previsto.",
      goals: [
        "Distinguir entrada (x), valor observado (y) e previsão do modelo (ŷ).",
        "Interpretar o intercepto b e a inclinação w em minutos e minutos por quilômetro.",
        "Calcular previsões manuais e observar no gráfico como b e w movem a reta."
      ],
      body:
        h2("problema", "1. O problema das entregas") +
        p("Imagine que registramos três entregas fictícias com suas distâncias percorridas e os tempos gastos até o destino. Queremos construir uma regra simples que estime o tempo de uma nova entrega conhecendo apenas a distância:") +
        table(["Entrega", "Distância x (km)", "Tempo observado y (min)"], [["A", 1, 5], ["B", 2, 6], ["C", 3, 9]]) +
        p("Vamos chamar a distância de <strong>entrada <i>x</i></strong>, o tempo realmente medido de <strong>alvo <i>y</i></strong> e o tempo estimado pelo nosso modelo de <strong>previsão ŷ</strong> (lê-se “<i>y</i> com chapéu” , o circunflexo indica uma estimativa calculada, diferenciando-a do valor real <i>y</i>).") +
        h2("equacao", "2. A equação da reta") +
        p("O modelo mais simples para relacionar distância e tempo é uma <strong>reta</strong> composta por um tempo fixo inicial (como retirada ou saída) somado a um tempo proporcional à distância:") +
        eq(mi('ŷ') + mo('=') + mi('b') + mo('+') + mi('w') + mi('x')) +
        p("<strong>Como ler a equação:</strong> “<i>y</i> com chapéu é igual a <i>b</i> mais <i>w</i> vezes <i>x</i>”. Cada letra tem um significado concreto e uma unidade física:") +
        table(["Símbolo", "Como ler", "Unidade e papel no modelo"], [
          ["<i>x</i>", "xis", "Variável de entrada: distância da entrega em quilômetros (km)."],
          ["<i>y</i>", "ípsilon", "Alvo observado: tempo real registrado na entrega em minutos (min)."],
          ["ŷ", "y com chapéu", "Previsão calculada pela reta em minutos (min)."],
          ["<i>b</i>", "bê (intercepto)", "Parâmetro em <strong>minutos (min)</strong>: tempo previsto quando <i>x</i> = 0 km (onde a reta cruza o eixo vertical)."],
          ["<i>w</i>", "dáblio (inclinação)", "Parâmetro em <strong>min/km</strong>: quanto a previsão aumenta a cada 1 km adicional de percurso."]
        ], "notation-table") +
        lineAnatomyDiagram() +
        p("<strong>Exemplo numérico:</strong> experimente a hipótese inicial <i>b</i> = 2 min e <i>w</i> = 2 min/km. Para a entrega C (<i>x</i> = 3 km), a reta prevê ŷ = 2 + 2 × 3 = <strong>8 minutos</strong> (próximo do tempo real de 9 minutos).") +
        h2("experimentar", "3. Laboratório: mova o intercepto e a inclinação") +
        p("Aumente <i>b</i> em 1 minuto (de 2 para 3) e observe o que acontece com as três previsões. Depois volte <i>b</i> para 2 e aumente <i>w</i> para 3: em qual distância (1, 2 ou 3 km) a previsão mudou mais?") +
        mount("regressao-linear-previsao") +
        deep("por que chamamos de regressão linear?", p("A palavra <em>linear</em> refere-se à dependência linear nos <strong>parâmetros</strong> <i>b</i> e <i>w</i> (nenhum parâmetro aparece elevado ao quadrado ou dentro de outra função não linear). Quando <i>b</i> ≠ 0, a função <i>x</i> ↦ <i>b</i> + <i>wx</i> é tecnicamente uma função afim, permitindo que a reta cruze o eixo vertical fora da origem.")) +
        h2("verificar", "4. Verifique sua compreensão") +
        quiz("rl1a", "Com b = 3 min e w = 2 min/km, qual é a previsão ŷ para uma entrega de 4 km?", ["8 minutos", "11 minutos", "14 minutos"], 1, "A parcela fixa vale b = 3 e o percurso acrescenta w × x = 2 × 4 = 8 minutos, totalizando 11 minutos.") +
        quiz("rl1b", "Ao aumentar apenas o intercepto b de 2 para 3 (mantendo w fixo), o que acontece com a reta no gráfico?", ["Ela gira ficando mais inclinada.", "Ela sobe 1 minuto em todas as distâncias sem mudar de inclinação.", "Ela só muda na distância x = 3 km."], 1, "O intercepto b soma a mesma constante em todo x, deslocando a reta inteira verticalmente.") +
        quiz("rl1c", "Qual é a unidade física da inclinação w quando x está em km e y está em minutos?", ["Minutos (min)", "Quilômetros (km)", "Minutos por quilômetro (min/km)"], 2, "Para que w · x resulte em minutos, w precisa estar em min/km.") +
        note("Síntese", "Uma reta ŷ = b + wx produz uma previsão para cada distância a partir de apenas dois parâmetros (b e w). Na próxima lição vamos medir objetivamente o quanto cada escolha de reta erra.")
    },
    {
      id: "residuos", chapter: "02", status: "complete", title: "Quanto a reta erra?", time: "20 min",
      subtitle: "Meça os erros individuais (resíduos) e resuma a qualidade da reta com o erro quadrático médio (EQM).",
      goals: [
        "Calcular o resíduo eᵢ = yᵢ − ŷᵢ e interpretar seu sinal.",
        "Explicar por que elevamos os resíduos ao quadrado antes de tirar a média.",
        "Calcular o EQM e interpretar sua raiz quadrada (REQM) na unidade original."
      ],
      body:
        h2("residuo", "1. Resíduos: a distância vertical entre o ponto e a reta") +
        p("Para comparar duas retas candidatas de maneira objetiva, precisamos medir o desvio em cada entrega. Chamamos de <strong>resíduo</strong> (<i>residual</i>) a diferença entre o tempo realmente observado <i>y</i>ᵢ e o tempo previsto ŷᵢ:") +
        eq(sub(mi('e'), mi('i')) + mo('=') + sub(mi('y'), mi('i')) + mo('−') + sub(mi('ŷ'), mi('i'))) +
        p("<strong>Como interpretar o sinal de <i>e</i>ᵢ:</strong>") +
        '<ul>' +
        '<li><strong><i>e</i>ᵢ &gt; 0 (positivo):</strong> a entrega real demorou <em>mais</em> do que a reta previu (o ponto azul está <strong>acima</strong> da reta);</li>' +
        '<li><strong><i>e</i>ᵢ &lt; 0 (negativo):</strong> a entrega chegou <em>antes</em> do previsto (o ponto está <strong>abaixo</strong> da reta);</li>' +
        '<li><strong><i>e</i>ᵢ = 0 (zero):</strong> a reta passou exatamente sobre o ponto observado.</li>' +
        '</ul>' +
        h2("eqm", "2. Do resíduo individual ao Erro Quadrático Médio (EQM)") +
        p("Se somássemos os resíduos puros com sinal, um erro de −2 min e outro de +2 min se cancelariam dando soma zero, mesmo com a reta errando ambos os pontos! Para evitar esse cancelamento e penalizar desvios grandes com mais peso, elevamos cada resíduo ao quadrado e tiramos a média nas <i>n</i> entregas , definindo o <strong>Erro Quadrático Médio (EQM)</strong> (ou <i>MSE</i>, em inglês):") +
        eq(mt('EQM') + mo('=') + frac(mn(1), mi('n')) + sum('i', mi('n')) + sup(sub(mi('e'), mi('i')), mn(2)) + mo('=') + frac(sup(sub(mi('e'), mn(1)), mn(2)) + mo('+') + mo('⋯') + mo('+') + sup(sub(mi('e'), mi('n')), mn(2)), mi('n'))) +
        table(["Símbolo", "Como ler", "Unidade e significado"], [
          ["<i>e</i>ᵢ", "ê índice i", "Resíduo da <i>i</i>-ésima entrega (em min): distância vertical com sinal entre <i>y</i>ᵢ e ŷᵢ."],
          ["<i>e</i>ᵢ²", "ê índice i ao quadrado", "Área de um quadrado de lado |<i>e</i>ᵢ| (em min²); sempre maior ou igual a zero."],
          ["<i>n</i>", "ene", "Número total de exemplos de treino usados na média (aqui, <i>n</i> = 3)."],
          ["EQM", "erro quadrático médio", "Média das áreas dos quadrados dos resíduos (em min²). Quanto menor, melhor o ajuste no treino."],
          ["REQM", "raiz do EQM (RMSE)", "Raiz quadrada √EQM: devolve o erro típico para a <strong>unidade original (minutos)</strong>."]
        ], "notation-table") +
        p("Acompanhe passo a passo o cálculo do EQM para a nossa reta inicial ŷ = 2 + 2<i>x</i>:") +
        mount("regressao-linear-anim-eqm") +
        h2("experimentar", "3. Laboratório: enxergue os quadrados dos resíduos") +
        p("Observe os segmentos tracejados laranjas e os <strong>quadrados desenhados ao lado de cada resíduo</strong>: o EQM é justamente a área média desses três quadrados! Aumente <i>b</i> para 3 e tente calcular o novo EQM de cabeça antes de conferir os cartões:") +
        mount("regressao-linear-residuos") +
        deep("por que a raiz do EQM (REQM) é útil na prática?", p("Como elevamos minutos ao quadrado, o EQM fica em min² , uma unidade difícil de interpretar diretamente. Tirar a raiz quadrada (REQM = √EQM) traz a métrica de volta para minutos: um EQM de 4 min² equivale a uma REQM de 2 minutos.")) +
        h2("verificar", "4. Verifique sua compreensão") +
        quiz("rl2a", "Se dois resíduos valem −2 min e +2 min, qual é o EQM?", ["0 min²", "2 min²", "4 min²"], 2, "Os quadrados são (−2)² = 4 e (+2)² = 4; a média vale (4 + 4) / 2 = 4 min².") +
        quiz("rl2b", "Em uma entrega de 2 km, o tempo real foi y = 6 min e uma reta previu ŷ = 7 min. Qual é o resíduo e = y − ŷ?", ["+1 minuto", "−1 minuto", "1 min²"], 1, "e = y − ŷ = 6 − 7 = −1 minuto (o ponto ficou abaixo da reta prevista).") +
        quiz("rl2c", "Por que não avaliamos uma reta usando apenas a média simples dos resíduos eᵢ (sem elevar ao quadrado)?", ["Porque resíduos positivos e negativos podem se cancelar, escondendo erros grandes.", "Porque resíduos não podem ser negativos.", "Porque a média de resíduos sempre vale 1."], 0, "Erros como −2 e +2 têm média zero mesmo quando a reta erra todos os pontos.") +
        note("Síntese", "O EQM transforma o ajuste da reta em um único número não negativo (a área média dos quadrados dos resíduos). Na próxima lição descobriremos como encontrar exatamente os valores de b e w que tornam esse EQM o menor possível.")
    },
    {
      id: "ajuste", chapter: "03", status: "complete", title: "A reta de mínimos quadrados", time: "25 min",
      subtitle: "Encontre os coeficientes b e w que minimizam exatamente o EQM sobre os dados de treino.",
      goals: [
        "Calcular o centro de massa (x̄, ȳ) de um conjunto de dados.",
        "Aplicar e interpretar as fórmulas fechadas de mínimos quadrados para w e b.",
        "Reconhecer que a reta ótima ainda pode ter resíduos não nulos quando os pontos não estão alinhados."
      ],
      body:
        h2("centro", "1. O ponto de equilíbrio dos dados: (x̄, ȳ)") +
        p("Em vez de testar infinitas combinações de <i>b</i> e <i>w</i> por tentativa e erro, a regressão linear simples possui uma <strong>fórmula exata</strong> para achar a única reta que minimiza o EQM , conhecida como <strong>reta de mínimos quadrados</strong> (<i>ordinary least squares</i>, OLS).") +
        p("O primeiro passo é localizar o <strong>centro de massa</strong> (média das distâncias <i>x̄</i> e média dos tempos <i>ȳ</i>): toda reta de mínimos quadrados com intercepto <strong>passa obrigatoriamente por (<i>x̄</i>, <i>ȳ</i>)</strong>. Nas nossas três entregas:") +
        eq(xbar + mo('=') + frac(mn(1) + mo('+') + mn(2) + mo('+') + mn(3), mn(3)) + mo('=') + mn(2) + mt(' km') + mo(',') + '<mspace width="1.1em"></mspace>' + ybar + mo('=') + frac(mn(5) + mo('+') + mn(6) + mo('+') + mn(9), mn(3)) + mo('=') + frac(mn(20), mn(3)) + mo('≈') + mn('6,667') + mt(' min')) +
        h2("formulas", "2. Calculando a inclinação w e o intercepto b") +
        p("Com o centro (<i>x̄</i>, <i>ȳ</i>) definido, medimos como os desvios de <i>x</i> e os desvios de <i>y</i> variam juntos em relação ao centro para achar a inclinação ótima <i>w</i>, e em seguida ajustamos <i>b</i> para que a reta passe exatamente pelo centro:") +
        eq(mi('w') + mo('=') + frac(sum('i', mi('n')) + par(sub(mi('x'), mi('i')) + mo('−') + xbar) + par(sub(mi('y'), mi('i')) + mo('−') + ybar), sum('i', mi('n')) + sup(par(sub(mi('x'), mi('i')) + mo('−') + xbar), mn(2)))) +
        eq(mi('b') + mo('=') + ybar + mo('−') + mi('w') + xbar) +
        table(["Termo", "Como ler", "Papel na fórmula"], [
          ["<i>x̄</i> e <i>ȳ</i>", "x barra e y barra", "Médias das entradas e das saídas de treino (o centro de massa dos pontos)."],
          ["<i>x</i>ᵢ − <i>x̄</i>", "desvio de xᵢ", "Quanto a distância da entrega <i>i</i> está acima ou abaixo da média <i>x̄</i>."],
          ["<i>y</i>ᵢ − <i>ȳ</i>", "desvio de yᵢ", "Quanto o tempo da entrega <i>i</i> está acima ou abaixo da média <i>ȳ</i>."],
          ["∑(<i>x</i>ᵢ − <i>x̄</i>)(<i>y</i>ᵢ − <i>ȳ</i>)", "soma dos produtos cruzados", "Fica positivo quando entregas mais longas tendem a demorar mais (e negativo na relação inversa)."],
          ["∑(<i>x</i>ᵢ − <i>x̄</i>)²", "soma dos desvios quadrados de x", "Mede o quanto as distâncias variam entre si; normaliza o numerador para gerar <i>w</i> em min/km."]
        ], "notation-table") +
        p("Acompanhe a execução numérica completa nas três entregas:") +
        mount("regressao-linear-anim-ols") +
        h2("experimentar", "3. Laboratório: tente bater a fórmula de mínimos quadrados") +
        p("O ponto verde destaca o centro de massa (<i>x̄</i>, <i>ȳ</i>) = (2; 6,667). Tente minimizar o EQM ajustando <i>b</i> e <i>w</i> manualmente e depois clique em <strong>Ajustar aos dados de treino</strong> para comparar. Observe que, mesmo na melhor reta possível (EQM = 2/9 ≈ 0,222 min²), os pontos não estão perfeitamente alinhados, então os resíduos não zeram , eles apenas se equilibram com soma zero!") +
        mount("regressao-linear-ajuste") +
        deep("quando a fórmula de w falha?", p("Se todas as entregas de treino tivessem exatamente a mesma distância (por exemplo, todas de 2 km), então <i>x</i>ᵢ − <i>x̄</i> = 0 para todo <i>i</i> e o denominador ∑(<i>x</i>ᵢ − <i>x̄</i>)² seria zero. Sem variação em <i>x</i>, os dados permitem estimar o tempo médio naquela distância, mas não identificam uma inclinação única.")) +
        h2("verificar", "4. Verifique sua compreensão") +
        quiz("rl3a", "Se x̄ = 3, ȳ = 10 e a inclinação ótima encontrada vale w = 2, qual é o intercepto b?", ["4", "7", "16"], 0, "Como a reta passa por (x̄, ȳ), temos b = ȳ − wx̄ = 10 − 2 × 3 = 4.") +
        quiz("rl3b", "A reta de mínimos quadrados com intercepto sempre passa por qual ponto especial?", ["Pela origem (0, 0).", "Pelo ponto de maior distância x.", "Pelo centro de massa (x̄, ȳ) dos dados de treino."], 2, "A própria equação b = ȳ − wx̄ garante que b + w · x̄ = ȳ.") +
        quiz("rl3c", "O que acontece se todas as entregas de treino tiverem exatamente a mesma distância x = 2 km?", ["A inclinação w vale 2.", "O denominador ∑(xᵢ − x̄)² fica zero e não há inclinação única determinável.", "O EQM vira automaticamente zero."], 1, "Sem variação na entrada x, não há como medir como y muda quando x muda.") +
        note("Síntese", "Com apenas duas equações fechadas encontramos a única reta que minimiza o EQM nos dados de treino (ŷ = 8/3 + 2x). Resta a pergunta mais importante: como essa reta se comporta em uma entrega nova, fora do treino?")
    },
    {
      id: "avaliacao", chapter: "04", status: "complete", title: "Uma entrega fora do treino", time: "20 min",
      subtitle: "Avalie o modelo congelado em um dado reservado e reconheça os riscos da extrapolação.",
      goals: [
        "Separar o ajuste no treino da avaliação em um exemplo reservado (teste).",
        "Distinguir interpolação (dentro do intervalo de treino) de extrapolação (fora dele).",
        "Reconhecer por que reajustar o modelo após olhar o teste compromete a independência da avaliação."
      ],
      body:
        h2("protocolo", "1. Congelar a reta antes de olhar o teste") +
        p("Um EQM baixo nas entregas de treino (0,222 min²) mostra que a reta se ajustou bem aos três pontos já conhecidos , mas não prova o quanto ela acerta em entregas futuras. Para uma avaliação honesta, reservamos <strong>antes do ajuste</strong> uma quarta entrega que percorreu <strong>4 km</strong>.") +
        evaluationFlowDiagram() +
        p("Usando exclusivamente os coeficientes congelados no treino (<i>b</i> = 8/3 ≈ 2,667 min e <i>w</i> = 2 min/km), calculamos primeiro a previsão para <i>x</i> = 4 km:") +
        eq(mi('ŷ') + par(mn(4)) + mo('=') + frac(mn(8), mn(3)) + mo('+') + mn(2) + mo('×') + mn(4) + mo('=') + frac(mn(32), mn(3)) + mo('≈') + mn('10,667') + mt(' min')) +
        h2("extrapolacao", "2. Interpolação versus extrapolação") +
        p("Repare na posição do novo percurso: nossos dados de treino cobriram apenas o intervalo de <strong>1 a 3 km</strong>. Prever dentro dessa faixa (como em 2,5 km) chama-se <strong>interpolação</strong>; já prever em <strong>4 km</strong>, além das fronteiras observadas no treino, chama-se <strong>extrapolação</strong> (<i>extrapolation</i>).") +
        p("Na extrapolação, assumimos que a mesma inclinação constante continua válida fora do trecho observado , hipótese que pode falhar na vida real (por exemplo, percursos mais longos podem cruzar avenidas congestionadas, subidas ou mais semáforos).") +
        h2("experimentar", "3. Laboratório: revele a entrega reservada") +
        p("O losango verde marca nossa previsão (10,667 min) na faixa laranja de extrapolação. Anote esse valor, clique em <strong>Revelar entrega de teste</strong> e examine o sinal e o tamanho do resíduo encontrado:") +
        mount("regressao-linear-avaliacao") +
        deep("um único ponto de teste basta?", p("Uma única entrega reservada mostra apenas um resíduo isolado (+1,333 min neste exemplo). Em projetos reais, avaliamos o modelo congelado em um conjunto representativo com dezenas ou centenas de exemplos independentes e analisamos não apenas o EQM médio, mas também os maiores erros e a distribuição dos resíduos.")) +
        h2("verificar", "4. Verifique sua compreensão") +
        quiz("rl4a", "Depois de revelar a entrega de teste (4 km, 12 min), você altera b e w para diminuir o erro nesse ponto. Como avaliar a nova reta de forma independente?", ["Reutilizar o mesmo ponto de 4 km.", "Reservar novos exemplos independentes que não participaram da decisão.", "Medir apenas o EQM de treino."], 1, "A entrega de 4 km já influenciou a nova escolha de parâmetros; para uma avaliação independente é preciso usar novos dados reservados.") +
        quiz("rl4b", "Usar uma reta ajustada em entregas de 1 a 3 km para prever o tempo de uma entrega de 4 km é um exemplo de quê?", ["Interpolação.", "Extrapolação.", "Normalização."], 1, "Como 4 km está fora do intervalo [1, 3] km observado no treino, trata-se de extrapolação.") +
        quiz("rl4c", "Por que o EQM de treino (0,222 min²) costuma ser otimista em relação ao erro em novas entregas?", ["Porque b e w foram escolhidos exatamente para minimizar o erro naqueles exemplos específicos de treino.", "Porque o EQM de treino ignora o intercepto b.", "Porque novas entregas nunca podem ter resíduo negativo."], 0, "Minimizar o erro no treino adapta a reta inclusive às particularidades aleatórias da amostra de treino.") +
        note("Síntese do curso", "Ao apresentar um modelo de regressão linear, relate sempre quatro informações: a equação ajustada (ŷ = 8/3 + 2x), as unidades de cada parâmetro, o intervalo coberto pelo treino (1 a 3 km) e o erro medido em dados independentes reservados.")
    }
  ];

  window.COURSE_CATALOG.push({
    id, title, summary: description, category: "Aprendizado supervisionado",
    artwork: "regression", duration: "4 lições", level: "Iniciante",
    tags: ["Regressão", "Estatística", "Simulações"]
  });
  window.COURSE_CONTENT[id] = {
    id, title, description, lessons,
    courseGoals: [
      "Interpretar inclinação (w) e intercepto (b) com suas unidades físicas em uma reta de regressão.",
      "Calcular resíduos e erro quadrático médio (EQM / REQM) e interpretar o significado dos quadrados.",
      "Encontrar exatamente a reta de mínimos quadrados a partir do centro de massa (x̄, ȳ).",
      "Separar ajuste no treino de avaliação em teste reservado e reconhecer riscos de extrapolação."
    ],
    modules: [{ title: "Regressão linear simples", range: "01–04", state: "Completo", ids: lessons.map(l => l.id) }],
    glossary: [
      ["Intercepto (b)", "Previsão da reta quando a entrada vale x = 0; desloca a reta verticalmente."],
      ["Inclinação (w)", "Variação prevista na saída ŷ para cada aumento de 1 unidade na entrada x."],
      ["Resíduo (eᵢ)", "Diferença entre o valor real observado e o previsto pela reta (yᵢ − ŷᵢ)."],
      ["EQM (Erro Quadrático Médio)", "Média dos quadrados dos resíduos sobre os exemplos; penaliza desvios grandes."],
      ["REQM (Raiz do EQM)", "Raiz quadrada do EQM, expressa na mesma unidade original da saída y."],
      ["Mínimos quadrados (OLS)", "Método que encontra os parâmetros (b, w) que minimizam exatamente a soma dos quadrados dos resíduos."],
      ["Extrapolação", "Previsão feita para valores de entrada fora do intervalo observado durante o treino."]
    ],
    references: [
      { title: "An Introduction to Statistical Learning (ISLR)", detail: "Capítulo 3: Linear Regression , formulação, mínimos quadrados e avaliação.", url: "https://www.statlearning.com/" }
    ]
  };
  PortalLabs.extend(labs, {});
})();
