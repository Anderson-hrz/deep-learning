(function () {
  "use strict";
  const $ = (p, s) => p.querySelector(s);
  const fmt = (v, n = 3) => Number.isFinite(v) ? v.toFixed(n).replace(".", ",") : "—";
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let cleanups = [];
  function cleanup() { cleanups.forEach(f => f()); cleanups = [] }
  const sigmoid = x => x >= 0 ? 1 / (1 + Math.exp(-x)) : Math.exp(x) / (1 + Math.exp(x));
  const relu = x => Math.max(0, x);
  const activation = (x, f) => f === "relu" ? relu(x) : f === "sigmoid" ? sigmoid(x) : f === "tanh" ? Math.tanh(x) : x;
  const derivative = (x, f) => f === "relu" ? (x > 0 ? 1 : 0) : f === "sigmoid" ? sigmoid(x) * (1 - sigmoid(x)) : f === "tanh" ? 1 - Math.tanh(x) ** 2 : 1;
  const names = { relu: "ReLU", sigmoid: "Sigmoide", tanh: "tanh", identity: "Identidade" };
  const base = () => ({ W: [[.5, .5], [-1, .5]], b: [0, -.5], v: [.8, -.4], c: -.2 });
  function forward(p, x) { const z = p.W.map((w, i) => w[0] * x[0] + w[1] * x[1] + p.b[i]); const a = z.map(relu); const q = p.v[0] * a[0] + p.v[1] * a[1] + p.c; return { x, z, a, q, pred: sigmoid(q) } }
  function lossLogit(q, y) { return Math.max(q, 0) - q * y + Math.log1p(Math.exp(-Math.abs(q))) }
  function gradients(p, x, y) { const r = forward(p, x); const d2 = r.pred - y; const d1 = p.v.map((v, i) => v * d2 * (r.z[i] > 0 ? 1 : 0)); const g = { W: d1.map(v => x.map(xi => v * xi)), b: d1, v: r.a.map(v => v * d2), c: d2 }; return { r, g, d2, d1, loss: lossLogit(r.q, y) } }
  function update(p, g, eta) { return { W: p.W.map((w, i) => w.map((v, j) => v - eta * g.W[i][j])), b: p.b.map((v, i) => v - eta * g.b[i]), v: p.v.map((v, i) => v - eta * g.v[i]), c: p.c - eta * g.c } }
  const data = [{ x: [0, 0], y: 0 }, { x: [0, 1], y: 1 }, { x: [1, 0], y: 1 }, { x: [1, 1], y: 1 }];
  function metrics(p) { const rs = data.map(({ x, y }) => { const r = forward(p, x); return { ...r, y, loss: lossLogit(r.q, y), correct: Number((r.pred >= .5) === Boolean(y)) } }); return { rs, loss: rs.reduce((s, r) => s + r.loss, 0) / rs.length, acc: rs.reduce((s, r) => s + r.correct, 0) / rs.length } }
  function trainStep(p, eta) { const g = { W: [[0, 0], [0, 0]], b: [0, 0], v: [0, 0], c: 0 }; data.forEach(({ x, y }) => { let a = gradients(p, x, y).g; for (let i = 0; i < 2; i++) { g.b[i] += a.b[i] / 4; g.v[i] += a.v[i] / 4; for (let j = 0; j < 2; j++)g.W[i][j] += a.W[i][j] / 4 } g.c += a.c / 4 }); return update(p, g, eta) }
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  function canvasDraw(c, fn) { const r = c.getBoundingClientRect(); const w = Math.max(260, r.width || c.width || 500), h = c.dataset.height ? Number(c.dataset.height) : Math.max(90, r.height || 240); const ratio = Math.min(2, window.devicePixelRatio || 1); c.style.height = h + "px"; c.width = w * ratio; c.height = h * ratio; const ctx = c.getContext("2d"); ctx.scale(ratio, ratio); fn(ctx, w, h) }
  function line(ctx, x1, y1, x2, y2, col, width = 1.5, dash = []) { ctx.beginPath(); ctx.strokeStyle = col; ctx.lineWidth = width; ctx.setLineDash(dash); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]) }
  function circle(ctx, x, y, r, fill, stroke, width = 1.5) { ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke() } }
  function txt(ctx, s, x, y, color = css("--ink"), size = 12, align = "center", weight = 500) { ctx.fillStyle = color; ctx.font = weight + " " + size + "px system-ui,sans-serif"; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillText(String(s), x, y) }
  function redrawOnResize(c, draw) { let ro = new ResizeObserver(draw); ro.observe(c); window.addEventListener("themechange", draw); cleanups.push(() => { ro.disconnect(); window.removeEventListener("themechange", draw) }) }
  function art(c, kind = "network") {
    const draw = () => canvasDraw(c, (ctx, w, h) => {
      const muted = css("--accent"), blue = css("--blue"), orange = css("--orange"), soft = css("--paper"), lineCol = css("--line");
      if (kind === "regression") {
        const padX = w * .12, padY = h * .16, gw = w - padX * 2, gh = h - padY * 2;
        const X = u => padX + u * gw, Y = v => padY + (1 - v) * gh;
        line(ctx, padX, Y(0), padX + gw, Y(0), lineCol, 1.4);
        line(ctx, padX, padY, padX, Y(0), lineCol, 1.4);
        const pts = [[.14, .24], [.30, .34], [.48, .56], [.66, .60], [.84, .84]];
        const fit = u => .12 + .82 * u;
        line(ctx, X(.04), Y(fit(.04)), X(.96), Y(fit(.96)), muted, 2.5);
        pts.forEach(([u, v]) => {
          line(ctx, X(u), Y(v), X(u), Y(fit(u)), orange, 2, [4, 3]);
          circle(ctx, X(u), Y(v), Math.max(4.5, Math.min(7, w / 55)), blue, soft, 2);
        });
        return;
      }
      if (kind === "linear-algebra") {
        const cx = w * .28, cy = h * .76, sc = Math.min(w * .24, h * .44);
        const P = (x, y) => [cx + x * sc, cy - y * sc];
        const e1 = [1.35, .28], e2 = [.48, 1.15], sum = [e1[0] + e2[0], e1[1] + e2[1]];
        for (let i = -1; i <= 3; i++) {
          const [x1, y1] = P(i, -.6), [x2, y2] = P(i, 1.8);
          line(ctx, x1, y1, x2, y2, lineCol, 1);
        }
        for (let j = 0; j <= 2; j++) {
          const [x1, y1] = P(-.8, j), [x2, y2] = P(2.6, j);
          line(ctx, x1, y1, x2, y2, lineCol, 1);
        }
        const [ox, oy] = P(0, 0), [u1x, u1y] = P(1, 0), [u12x, u12y] = P(1, 1), [u2x, u2y] = P(0, 1);
        ctx.beginPath(); ctx.setLineDash([4, 3]); ctx.strokeStyle = css("--muted"); ctx.lineWidth = 1.2;
        ctx.moveTo(ox, oy); ctx.lineTo(u1x, u1y); ctx.lineTo(u12x, u12y); ctx.lineTo(u2x, u2y); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
        const [a1x, a1y] = P(e1[0], e1[1]), [a2x, a2y] = P(e2[0], e2[1]), [sx, sy] = P(sum[0], sum[1]);
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(a1x, a1y); ctx.lineTo(sx, sy); ctx.lineTo(a2x, a2y); ctx.closePath();
        ctx.globalAlpha = .16; ctx.fillStyle = muted; ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = muted; ctx.lineWidth = 2; ctx.stroke();
        const drawVec = (x2, y2, col, label, dx, dy) => {
          line(ctx, ox, oy, x2, y2, col, 2.5);
          const ang = Math.atan2(y2 - oy, x2 - ox), ah = 8;
          ctx.beginPath(); ctx.strokeStyle = col; ctx.lineWidth = 2.2;
          ctx.moveTo(x2 - ah * Math.cos(ang - .45), y2 - ah * Math.sin(ang - .45));
          ctx.lineTo(x2, y2);
          ctx.lineTo(x2 - ah * Math.cos(ang + .45), y2 - ah * Math.sin(ang + .45));
          ctx.stroke();
          txt(ctx, label, x2 + dx, y2 + dy, col, 11, "left", 700);
        };
        drawVec(a1x, a1y, blue, "Ae₁", 7, 2);
        drawVec(a2x, a2y, orange, "Ae₂", 7, -4);
        circle(ctx, ox, oy, 3.5, css("--ink"), soft, 1.5);
        return;
      }
      if (kind === "carotid-caliber") {
        const wall = (t, offset) => [w * (.08 + .84 * t), h * (offset + .08 * Math.sin(t * Math.PI * 1.35) - .11 * t)];
        const drawWall = offset => {
          ctx.beginPath(); ctx.strokeStyle = muted; ctx.lineWidth = 2.6; ctx.lineCap = "round";
          for (let i = 0; i <= 40; i++) { const [x, y] = wall(i / 40, offset); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y) }
          ctx.stroke();
        };
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) { const [x, y] = wall(i / 40, .34); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y) }
        for (let i = 40; i >= 0; i--) { const [x, y] = wall(i / 40, .74); ctx.lineTo(x, y) }
        ctx.closePath(); ctx.globalAlpha = .11; ctx.fillStyle = muted; ctx.fill(); ctx.globalAlpha = 1;
        drawWall(.34); drawWall(.74);
        [.22, .42, .62, .78].forEach((t, idx) => {
          const [x1, y1] = wall(t, .34), [x2, y2] = wall(t + .05, .74);
          const active = idx === 1;
          line(ctx, x1, y1, x2, y2, active ? blue : muted, active ? 2.4 : 1.3, active ? [] : [4, 3]);
          circle(ctx, x1, y1, active ? 4.5 : 3, active ? blue : muted, soft, 1.5);
          circle(ctx, x2, y2, active ? 4.5 : 3, active ? orange : muted, soft, 1.5);
        });
        return;
      }
      if (kind === "cnn") {
        const cell = Math.min(18, (h - 28) / 5.4), gx = w * .12, gy = (h - 5 * cell) / 2;
        for (let r = 0; r < 5; r++) for (let c0 = 0; c0 < 5; c0++) {
          ctx.fillStyle = c0 >= 2 ? muted : soft;
          ctx.globalAlpha = c0 >= 2 ? .28 : 1;
          ctx.fillRect(gx + c0 * cell, gy + r * cell, cell - 2, cell - 2);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = lineCol; ctx.lineWidth = 1;
          ctx.strokeRect(gx + c0 * cell, gy + r * cell, cell - 2, cell - 2);
        }
        ctx.strokeStyle = orange; ctx.lineWidth = 2.2;
        ctx.strokeRect(gx + cell - 1, gy + cell - 1, 3 * cell, 3 * cell);
        const mx = w * .63, my = (h - 3 * cell) / 2;
        line(ctx, gx + 4 * cell, gy + 2.5 * cell, mx - 10, my + 1.5 * cell, blue, 2);
        for (let r = 0; r < 3; r++) for (let c0 = 0; c0 < 3; c0++) {
          const on = c0 === 1;
          ctx.fillStyle = on ? muted : soft;
          ctx.globalAlpha = on ? .75 : 1;
          ctx.fillRect(mx + c0 * cell, my + r * cell, cell - 2, cell - 2);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = on ? muted : lineCol; ctx.lineWidth = 1;
          ctx.strokeRect(mx + c0 * cell, my + r * cell, cell - 2, cell - 2);
        }
        txt(ctx, "3×3", gx + 2.5 * cell, gy + 5 * cell + 10, orange, 10, "center", 700);
        txt(ctx, "Mapa", mx + 1.5 * cell, my + 3 * cell + 11, muted, 10, "center", 700);
        return;
      }
      if (kind === "mnist-cnn") {
        const s = Math.min(13, (h - 26) / 7.2), gx = w * .10, gy = (h - 7 * s) / 2;
        const seven = [[0,1,1,1,1,1,0],[0,0,0,0,1,1,0],[0,0,0,1,1,0,0],[0,0,1,1,0,0,0],[0,0,1,0,0,0,0],[0,1,1,0,0,0,0],[0,1,0,0,0,0,0]];
        ctx.fillStyle = "#111b20"; ctx.fillRect(gx - 4, gy - 4, 7 * s + 6, 7 * s + 6);
        for (let r = 0; r < 7; r++) for (let c0 = 0; c0 < 7; c0++) {
          if (seven[r][c0]) { ctx.fillStyle = "#e8f6f2"; ctx.fillRect(gx + c0 * s, gy + r * s, s - 1.5, s - 1.5) }
        }
        const bx = w * .48, bw = w * .40, probs = [["7", .94, true], ["2", .04, false], ["9", .02, false]];
        line(ctx, gx + 7 * s + 6, h * .5, bx - 12, h * .5, blue, 2);
        probs.forEach(([d, p0, win], idx) => {
          const y = h * (.30 + idx * .20);
          txt(ctx, d, bx - 2, y, win ? muted : css("--muted"), 11, "right", 700);
          ctx.fillStyle = lineCol; ctx.fillRect(bx + 6, y - 5, bw, 10);
          ctx.fillStyle = win ? muted : orange; ctx.fillRect(bx + 6, y - 5, Math.max(4, bw * p0), 10);
        });
        return;
      }
      const n = [[.12, [.23, .50, .77]], [.37, [.15, .38, .62, .85]], [.62, [.23, .50, .77]], [.87, [.36, .64]]]; const r = Math.max(6, Math.min(14, w / 34)); for (let k = 0; k < n.length - 1; k++) { for (const y of n[k][1]) for (const z of n[k + 1][1]) { ctx.globalAlpha = .21; line(ctx, w * n[k][0], h * y, w * n[k + 1][0], h * z, muted, 1.2); ctx.globalAlpha = 1 } }
      const route = [.5, .62, .5, .36]; for (let k = 0; k < 3; k++)line(ctx, w * n[k][0], h * route[k], w * n[k + 1][0], h * route[k + 1], blue, 2.5);
      n.forEach(([x, ys], k) => ys.forEach(y => { const on = y === route[k]; circle(ctx, x * w, y * h, r, on ? muted : soft, on ? muted : muted, on ? 2 : 1.5); if (on) circle(ctx, x * w, y * h, r * .25, soft, null) }));
    }); draw(); redrawOnResize(c, draw)
  }
  function labFrame(root, title, description, height = 210) {
    root.innerHTML = '<section class="lab"><div class="lab-header"><h3>' + title + '</h3><span>Laboratório</span></div><p class="lab-description">' + description + '</p><canvas data-height="' + height + '" role="img" aria-label="' + title + '"></canvas><div class="lab-controls"></div><div class="lab-extra"></div></section>';
    return { c: $(root, "canvas"), controls: $(root, ".lab-controls"), extra: $(root, ".lab-extra") }
  }
  function range(id, label, min, max, step, value) { return '<div class="control"><label for="' + id + '">' + label + ' <output id="' + id + '-value">' + fmt(value, 2) + '</output></label><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + value + '"></div>' }
  function select(id, label, options, current) { return '<div class="control"><label for="' + id + '">' + label + '</label><select id="' + id + '">' + options.map(([v, n]) => '<option value="' + v + '" ' + (v === current ? "selected" : "") + '>' + n + '</option>').join("") + '</select></div>' }
  function value(root, id) { return Number($(root, "#" + id).value) }
  function setOutput(root, id, v) { $(root, "#" + id + "-value").textContent = fmt(v, 2) }
  function stat(name, v) { return '<div class="stat"><small>' + name + '</small><b>' + v + '</b></div>' }
  function stepWidget(root, count, render, resetFn, initial = 0) {
    let step = initial, timer = null; const panel = document.createElement("div"); root.appendChild(panel);
    panel.innerHTML = '<div class="step-info" aria-live="polite"><b class="stage"></b><p class="step-title"></p><p class="step-formula"></p></div><div class="progress-track"><i></i></div><div class="toolrow"><button class="secondary" data-act="reset">↺ Reiniciar</button><button class="secondary" data-act="prev">← Anterior</button><button class="primary" data-act="play">▶ Reproduzir</button><button class="secondary" data-act="next">Próximo →</button><select aria-label="Velocidade"><option value="1400">0,5×</option><option value="850" selected>1×</option><option value="425">2×</option></select></div>';
    const button = k => $(panel, '[data-act="' + k + '"]');
    function stop() { if (timer !== null) { clearInterval(timer); timer = null } button("play").textContent = "▶ Reproduzir" }
    function go(n) { step = clamp(n, 0, count - 1); const state = render(step); $(panel, ".stage").textContent = "Passo " + (step + 1) + " de " + count; $(panel, ".step-title").textContent = state.title; $(panel, ".step-formula").textContent = state.formula || ""; $(panel, ".progress-track i").style.width = (step + 1) / count * 100 + "%"; button("prev").disabled = step === 0; button("next").disabled = step === count - 1; if (step === count - 1) stop() }
    const play = () => { if (timer !== null) return stop(); if (step === count - 1) go(0); button("play").textContent = "Ⅱ Pausar"; timer = setInterval(() => go(step + 1), Number($(panel, "select").value)) };
    button("reset").onclick = () => { stop(); if (resetFn) resetFn(); go(0) }; button("prev").onclick = () => { stop(); go(step - 1) }; button("next").onclick = () => { stop(); go(step + 1) }; button("play").onclick = play; $(panel, "select").onchange = () => { if (timer !== null) { stop(); play() } }; cleanups.push(stop); go(step);
    return { refresh: () => { stop(); go(step) }, restart: () => { stop(); go(0) }, draw: () => go(step) }
  }
  function neuron(root) {
    const { c, controls, extra } = labFrame(root, "De entradas a ativação", "Cada posição do controle muda realmente os cálculos do neurônio.", 206);
    controls.innerHTML = '<div class="control-grid">' + range("nx1", "Entrada x₁", -3, 3, .25, 1) + range("nx2", "Entrada x₂", -3, 3, .25, 2) + range("nw1", "Peso w₁", -2, 2, .1, .5) + range("nw2", "Peso w₂", -2, 2, .1, .5) + range("nb", "Viés b", -2, 2, .1, 0) + select("nact", "Ativação", Object.entries(names), "relu") + '</div>';
    const read = () => { const x = [value(root, "nx1"), value(root, "nx2")], w = [value(root, "nw1"), value(root, "nw2")], b = value(root, "nb"), f = $(root, "#nact").value, z = x[0] * w[0] + x[1] * w[1] + b; return { x, w, b, f, z, a: activation(z, f) } };
    let idx = 0; const draw = () => canvasDraw(c, (ctx, w, h) => {
      const s = read(), X = w * .11, sx = w * .45, px = w * .70, out = w * .89, cy = h * .54, Y = [h * .28, h * .80], r = Math.min(22, w * .055);
      const green = css("--accent"), grey = css("--muted"), blue = css("--blue"), orange = css("--orange"), paper = css("--paper"), soft = css("--accent-light");
      Y.forEach((y, i) => { const active = idx >= i + 1; line(ctx, X + r, y, sx - r - 4, cy, active ? blue : css("--line"), active ? 2.4 : 1.5); circle(ctx, X, y, r, paper, blue, 1.8); txt(ctx, "x" + (i + 1), X, y - 6, blue, 11); txt(ctx, fmt(s.x[i], 2), X, y + 7, blue, 12); txt(ctx, "w" + (i + 1) + " = " + fmt(s.w[i], 2), w * .27, y + (i === 0 ? -13 : 13), active ? blue : grey, 11) });
      line(ctx, sx, h * .14, sx, cy - r - 4, idx >= 3 ? orange : css("--line"), 1.6, [4, 3]); txt(ctx, "b = " + fmt(s.b, 2), sx, h * .08, orange, 11);
      circle(ctx, sx, cy, r + 4, soft, idx >= 3 ? green : css("--line"), 2); txt(ctx, "Σ", sx, cy, green, 18);
      line(ctx, sx + r + 4, cy, px - r, cy, idx >= 3 ? green : css("--line"), 2.3); txt(ctx, idx >= 3 ? "z = " + fmt(s.z, 2) : "z = ?", (sx + px) / 2, cy - 14, idx >= 3 ? green : grey, 11, "center", 650);
      circle(ctx, px, cy, r + 2, soft, idx >= 4 ? green : css("--line"), 2); txt(ctx, "φ", px, cy - 5, green, 15); txt(ctx, names[s.f], px, cy + 9, grey, 9);
      line(ctx, px + r + 2, cy, out - r, cy, idx >= 4 ? green : css("--line"), 2.3); circle(ctx, out, cy, r, paper, idx >= 4 ? green : css("--line"), 2); txt(ctx, "a", out, cy - 6, green, 11); txt(ctx, idx >= 4 ? fmt(s.a, 2) : "?", out, cy + 7, green, 12);
    });
    const steps = stepWidget(extra, 5, i => {
      idx = i; const s = read(); draw(); return [
        { title: "Comece pelas entradas e parâmetros.", formula: "x = (" + s.x.map(v => fmt(v, 2)).join("; ") + ")" },
        { title: "Multiplique a primeira entrada pelo peso.", formula: "w₁x₁ = " + fmt(s.w[0], 2) + " × " + fmt(s.x[0], 2) + " = " + fmt(s.w[0] * s.x[0]) },
        { title: "Multiplique a segunda entrada pelo peso.", formula: "w₂x₂ = " + fmt(s.w[1], 2) + " × " + fmt(s.x[1], 2) + " = " + fmt(s.w[1] * s.x[1]) },
        { title: "Some as contribuições e o viés.", formula: "z = " + fmt(s.w[0] * s.x[0]) + " + (" + fmt(s.w[1] * s.x[1]) + ") + (" + fmt(s.b) + ") = " + fmt(s.z) },
        { title: "Aplique a função de ativação.", formula: "a = " + names[s.f] + "(" + fmt(s.z) + ") = " + fmt(s.a) }
      ][i]
    }, () => { Object.entries({ nx1: 1, nx2: 2, nw1: .5, nw2: .5, nb: 0, nact: "relu" }).forEach(([id, v]) => { $(root, "#" + id).value = v; if (id !== "nact") setOutput(root, id, v) }) }, 4);
    controls.oninput = () => { ["nx1", "nx2", "nw1", "nw2", "nb"].forEach(id => setOutput(root, id, value(root, id))); steps.refresh() }; redrawOnResize(c, draw);
  }
  function plotAxes(ctx, w, h, xmin, xmax, ymin, ymax, xlabel, ylabel) {
    const m = { l: 44, r: 18, t: 16, b: 33 }; const pw = w - m.l - m.r, ph = h - m.t - m.b; const X = x => m.l + (x - xmin) / (xmax - xmin) * pw, Y = y => m.t + (ymax - y) / (ymax - ymin) * ph; for (let i = 0; i <= 4; i++) { let x = xmin + (xmax - xmin) * i / 4, y = ymin + (ymax - ymin) * i / 4; line(ctx, X(x), m.t, X(x), h - m.b, css("--line"), 1); line(ctx, m.l, Y(y), w - m.r, Y(y), css("--line"), 1); txt(ctx, fmt(x, Math.abs(xmax - xmin) > 8 ? 0 : 1), X(x), h - m.b + 13, css("--muted"), 10); txt(ctx, fmt(y, Math.abs(ymax - ymin) > 10 ? 0 : 1), m.l - 8, Y(y), css("--muted"), 10, "right") }
    if (xmin <= 0 && xmax >= 0) line(ctx, X(0), m.t, X(0), h - m.b, css("--muted"), 1.2); if (ymin <= 0 && ymax >= 0) line(ctx, m.l, Y(0), w - m.r, Y(0), css("--muted"), 1.2); txt(ctx, xlabel, w - m.r, h - 5, css("--muted"), 10, "right"); txt(ctx, ylabel, m.l + 3, 7, css("--muted"), 10, "left"); return { X, Y, m }
  }
  function curve(ctx, axis, fn, min, max, color, width = 2.5) { ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = width; for (let i = 0; i <= 160; i++) { let x = min + (max - min) * i / 160, y = fn(x); if (i === 0) ctx.moveTo(axis.X(x), axis.Y(y)); else ctx.lineTo(axis.X(x), axis.Y(y)) } ctx.stroke() }
  function activationLab(root) {
    const { c, controls, extra } = labFrame(root, "Ativações sob a lupa", "Compare as quatro funções ou isole uma delas. O ponto móvel acompanha o mesmo z em todas as curvas.", 265);
    controls.innerHTML = '<div class="control-grid">' + select("af", "Visualização", [["all", "Comparar todas"], ...Object.entries(names)], "all") + range("az", "Pré-ativação z", -5, 5, .1, 1) + '</div><div class="toolrow"><label><input type="checkbox" id="ader"> Mostrar tangente local</label><button class="primary" data-act="play">▶ Reproduzir</button><button class="secondary" data-act="reset">↺ Reiniciar</button></div>';
    const cols = { identity: "--muted", relu: "--accent", sigmoid: "--blue", tanh: "--orange" }; let timer = null;
    const draw = () => {
      const f = $(root, "#af").value, z = value(root, "az"), keys = f === "all" ? activationKeys : [f], tangent = $(root, "#ader").checked; setOutput(root, "az", z);
      canvasDraw(c, (ctx, w, h) => {
        const min = f === "relu" ? -1 : f === "sigmoid" ? -.2 : f === "tanh" ? -1.3 : -5.5, max = f === "relu" || f === "identity" || f === "all" ? 5.5 : 1.3, ax = plotAxes(ctx, w, h, -5, 5, min, max, "z", "φ(z)");
        ctx.save(); ctx.beginPath(); ctx.rect(ax.m.l, ax.m.t, w - ax.m.l - ax.m.r, h - ax.m.t - ax.m.b); ctx.clip();
        line(ctx, ax.X(z), ax.Y(min), ax.X(z), ax.Y(max), css("--muted"), 1.3, [4, 4]);
        keys.forEach(k => { const color = css(cols[k]), a = activation(z, k), d = derivative(z, k); curve(ctx, ax, x => activation(x, k), -5, 5, color, k === "identity" && f === "all" ? 1.7 : 2.7); if (tangent && !(k === "relu" && z === 0)) { const x0 = clamp(z - .65, -5, 5), x1 = clamp(z + .65, -5, 5); line(ctx, ax.X(x0), ax.Y(a + d * (x0 - z)), ax.X(x1), ax.Y(a + d * (x1 - z)), color, 2, [3, 3]) } circle(ctx, ax.X(z), ax.Y(a), 5, color, css("--paper"), 1.5) }); ctx.restore();
      });
      extra.innerHTML = '<div class="table-wrap"><table><thead><tr><th>Função</th><th>φ(z)</th><th>φ′(z)</th></tr></thead><tbody>' + activationKeys.map(k => '<tr' + (f === k ? ' class="active-data"' : '') + '><th><span class="curve-key" style="background:var(' + cols[k] + ')"></span>' + names[k] + '</th><td>' + fmt(activation(z, k), 5) + '</td><td>' + (k === "relu" && z === 0 ? "Indefinida" : fmt(derivative(z, k), 5)) + '</td></tr>').join("") + '</tbody></table></div><p class="lab-description">A derivada indica a inclinação local. A ReLU não é diferenciável em zero; no treinamento costuma-se adotar uma convenção computacional.</p>';
    };
    const play = $(controls, '[data-act="play"]'); const stop = () => { if (timer !== null) clearInterval(timer); timer = null; play.textContent = "▶ Reproduzir" };
    play.onclick = () => { if (timer !== null) return stop(); if (value(root, "az") >= 5) $(root, "#az").value = -5; play.textContent = "Ⅱ Pausar"; timer = setInterval(() => { const z = value(root, "az"); if (z >= 5) return stop(); $(root, "#az").value = Math.min(5, Math.round((z + .1) * 10) / 10); draw() }, 85) };
    $(controls, '[data-act="reset"]').onclick = () => { stop(); $(root, "#af").value = "all"; $(root, "#az").value = 1; $(root, "#ader").checked = false; draw() }; controls.oninput = () => { stop(); draw() }; draw(); redrawOnResize(c, draw); cleanups.push(stop)
  }
  function xorLab(root) {
    const { c, controls, extra } = labFrame(root, "Fronteiras de decisão: AND, OR e XOR", "Teste o classificador afim manual e compare com a solução construída. Os números nos pontos são os rótulos esperados; X indica erro.", 255);
    controls.innerHTML = '<div class="control-grid">' + select("xt", "Problema", [["and", "AND"], ["or", "OR"], ["xor", "XOR"]], "xor") + select("xm", "Modelo", [["manual", "Classificador afim manual"], ["built", "Solução construída"]], "manual") + range("xw1", "Peso w₁", -2, 2, .1, 1) + range("xw2", "Peso w₂", -2, 2, .1, 1) + range("xb", "Viés b", -2, 2, .1, -.5) + select("xpoint", "Exemplo para acompanhar", [["0", "(0, 0)"], ["1", "(0, 1)"], ["2", "(1, 0)"], ["3", "(1, 1)"]], "3") + '</div>';
    const info = document.createElement("div"); extra.appendChild(info); const points = [[0, 0], [0, 1], [1, 0], [1, 1]]; let stage = 0;
    const read = () => { const task = $(root, "#xt").value, mode = $(root, "#xm").value, w1 = value(root, "xw1"), w2 = value(root, "xw2"), b = value(root, "xb"), idx = value(root, "xpoint"); const score = (x, y) => logicScore(task, mode, x, y, w1, w2, b), nonlinear = mode === "built" && task === "xor"; return { task, mode, w1, w2, b, idx, score, nonlinear, rows: points.map(([x, y]) => ({ x, y, t: logicTarget(task, x, y), p: Number(score(x, y) >= 0), score: score(x, y), h1: relu(x + y), h2: relu(x + y - 1) })) } };
    const draw = () => {
      const s = read(), { mode, task, nonlinear, score, rows } = s;["xw1", "xw2", "xb"].forEach(id => { setOutput(root, id, value(root, id)); $(root, "#" + id).disabled = mode === "built" });
      canvasDraw(c, (ctx, w, h) => {
        const size = Math.min(h - 36, w - 66), left = (w - size) / 2, top = 12, X = x => left + (x + .22) / 1.44 * size, Y = y => top + (1.22 - y) / 1.44 * size; ctx.save(); ctx.beginPath(); ctx.rect(left, top, size, size); ctx.clip();
        for (let i = 0; i < 64; i++)for (let j = 0; j < 64; j++) { const x = -.22 + 1.44 * i / 64, y = -.22 + 1.44 * j / 64; ctx.globalAlpha = .18; ctx.fillStyle = score(x + 1.44 / 128, y + 1.44 / 128) >= 0 ? css("--blue") : css("--orange"); ctx.fillRect(X(x), Y(y + 1.44 / 64), size / 64 + .7, size / 64 + .7) }
        ctx.globalAlpha = 1;[0, 1].forEach(k => { line(ctx, X(k), top, X(k), top + size, css("--line"), 1); line(ctx, left, Y(k), left + size, Y(k), css("--line"), 1) });
        rows.forEach((p, i) => { if (i === s.idx) circle(ctx, X(p.x), Y(p.y), 17, css("--paper"), css("--accent"), 2.5); circle(ctx, X(p.x), Y(p.y), 10, p.t ? css("--blue") : css("--orange"), css("--paper"), 2); txt(ctx, p.t, X(p.x), Y(p.y), css("--paper"), 11, "center", 700); if (p.p !== p.t) { line(ctx, X(p.x) - 12, Y(p.y) - 12, X(p.x) + 12, Y(p.y) + 12, css("--ink"), 2.2); line(ctx, X(p.x) - 12, Y(p.y) + 12, X(p.x) + 12, Y(p.y) - 12, css("--ink"), 2.2) } }); ctx.restore(); txt(ctx, "x₁", left + size, top + size + 14, css("--muted"), 11); txt(ctx, "x₂", left - 17, top + 4, css("--muted"), 11);[0, 1].forEach(k => { txt(ctx, k, X(k), top + size + 14, css("--muted"), 10); txt(ctx, k, left - 13, Y(k), css("--muted"), 10) });
      });
      const n = rows.filter(p => p.p === p.t).length; const formula = nonlinear ? "h₁ = ReLU(x₁+x₂), h₂ = ReLU(x₁+x₂−1); escore = h₁−2h₂−0,5." : mode === "built" ? "Escore = x₁ + x₂ − " + (task === "and" ? "1,5" : "0,5") + "." : "Escore = " + fmt(s.w1, 1) + "x₁ + (" + fmt(s.w2, 1) + ")x₂ + (" + fmt(s.b, 1) + ").";
      info.innerHTML = '<div class="stat-grid">' + stat("Acertos", n + " / 4") + stat("Acurácia", Math.round(n / 4 * 100) + "%") + '</div><p class="lab-description">' + formula + ' Fundo azul: previsão 1; fundo laranja: previsão 0. Fronteira calculada pelo escore igual a zero (amostragem visual).</p><div class="table-wrap"><table><thead><tr><th>x₁</th><th>x₂</th><th>Alvo</th>' + (nonlinear ? '<th>h₁</th><th>h₂</th>' : '') + '<th>Escore</th><th>Classe</th><th>Resultado</th></tr></thead><tbody>' + rows.map((p, i) => '<tr' + (i === s.idx ? ' class="active-data"' : '') + '><td>' + p.x + '</td><td>' + p.y + '</td><td>' + p.t + '</td>' + (nonlinear ? '<td>' + fmt(p.h1, 1) + '</td><td>' + fmt(p.h2, 1) + '</td>' : '') + '<td>' + fmt(p.score, 2) + '</td><td>' + p.p + '</td><td>' + (p.p === p.t ? "Certo" : "Erro") + '</td></tr>').join("") + '</tbody></table></div>';
    };
    const sync = () => { Object.entries({ xt: "xor", xm: "manual", xw1: 1, xw2: 1, xb: -.5, xpoint: 3 }).forEach(([id, v]) => $(root, "#" + id).value = v) };
    const steps = stepWidget(extra, 4, i => {
      stage = i; const s = read(), p = s.rows[s.idx], w1 = s.mode === "manual" ? s.w1 : 1, w2 = s.mode === "manual" ? s.w2 : 1, b = s.mode === "manual" ? s.b : s.task === "and" ? -1.5 : -.5; draw(); return [
        { title: "Leia o exemplo selecionado.", formula: "x = (" + p.x + "; " + p.y + "); alvo = " + p.t },
        { title: s.nonlinear ? "Calcule a primeira ativação." : "Calcule a primeira contribuição.", formula: s.nonlinear ? "h₁ = ReLU(" + p.x + " + " + p.y + ") = " + fmt(p.h1, 2) : "w₁x₁ = " + fmt(w1, 2) + " × " + p.x + " = " + fmt(w1 * p.x, 2) },
        { title: s.nonlinear ? "Calcule a segunda ativação." : "Calcule a segunda contribuição.", formula: s.nonlinear ? "h₂ = ReLU(" + p.x + " + " + p.y + " − 1) = " + fmt(p.h2, 2) : "w₂x₂ = " + fmt(w2, 2) + " × " + p.y + " = " + fmt(w2 * p.y, 2) },
        { title: "Calcule o escore e a classe.", formula: (s.nonlinear ? fmt(p.h1, 2) + " − 2 × " + fmt(p.h2, 2) + " − 0,5" : fmt(w1 * p.x, 2) + " + (" + fmt(w2 * p.y, 2) + ") + (" + fmt(b, 2) + ")") + " = " + fmt(p.score, 2) + "; classe " + p.p + (p.p === p.t ? " (certo)" : " (erro)") }
      ][i]
    }, sync, 3); controls.oninput = () => steps.refresh(); redrawOnResize(c, draw);
  }
  function drawMLP(c, p, r, stage, back = false) {
    canvasDraw(c, (ctx, w, h) => {
      const X = [w * .13, w * .5, w * .86], Y = [h * .29, h * .72], yy = h * .50, rad = Math.min(25, w * .068), green = css("--accent"), blue = css("--blue"), orange = css("--orange"), muted = css("--muted"), paper = css("--paper"), light = css("--accent-light");
      const layer1 = back ? stage >= 3 : stage >= 1, layer2 = back ? stage >= 2 : stage >= 3, color = back && stage >= 2 ? orange : blue;
      for (let i = 0; i < 2; i++)for (let j = 0; j < 2; j++) { const active = layer1 && (back || stage >= i + 1); line(ctx, X[0] + rad, Y[j], X[1] - rad, Y[i], active ? color : css("--line"), active ? 2 : 1.2) }
      for (let i = 0; i < 2; i++)line(ctx, X[1] + rad, Y[i], X[2] - rad, yy, layer2 ? color : css("--line"), layer2 ? 2 : 1.2);
      // Text labels for weights sit in separate bands avoiding intersections.
      txt(ctx, "W₁", w * .315, h * .08, muted, 11, "center", 700); txt(ctx, "W₂", w * .69, h * .08, muted, 11, "center", 700);
      for (let i = 0; i < 2; i++) { circle(ctx, X[0], Y[i], rad, paper, blue); txt(ctx, "x" + (i + 1), X[0], Y[i] - 7, blue, 11); txt(ctx, fmt(r.x[i], 2), X[0], Y[i] + 8, blue, 12); circle(ctx, X[1], Y[i], rad, light, layer1 ? green : css("--line"), 2); txt(ctx, "h" + (i + 1), X[1], Y[i] - 7, green, 11); txt(ctx, back || stage >= i + 1 ? fmt(r.a[i], 2) : "?", X[1], Y[i] + 8, green, 12) }
      circle(ctx, X[2], yy, rad + 2, paper, layer2 ? green : css("--line"), 2); txt(ctx, "ŷ", X[2], yy - 7, green, 12); txt(ctx, back || stage >= 4 ? fmt(r.pred, 3) : "?", X[2], yy + 8, green, 12);
      txt(ctx, back && stage >= 2 ? "gradientes ←" : "dados →", w / 2, h * .96, color, 11, "center", 650);
    });
  }
  function forwardLab(root) {
    const { c, controls, extra } = labFrame(root, "Forward pass: MLP 2 → 2 → 1", "Altere x₁ e x₂; os pesos e vieses permanecem fixos. Acompanhe os sete passos.", 220);
    controls.innerHTML = '<div class="control-grid">' + range("fx1", "Entrada x₁", -3, 3, .25, 1) + range("fx2", "Entrada x₂", -3, 3, .25, 2) + select("funit", "Inspecionar neurônio", [["0", "Oculto 1"], ["1", "Oculto 2"], ["2", "Saída"]], "0") + '</div>';
    const p = base(), info = document.createElement("div"); extra.appendChild(info); let idx = 0;
    const read = () => forward(p, [value(root, "fx1"), value(root, "fx2")]);
    const draw = () => {
      const r = read(), j = value(root, "funit"), weights = j === 2 ? p.v : p.W[j], input = j === 2 ? r.a : r.x, bias = j === 2 ? p.c : p.b[j], z = j === 2 ? r.q : r.z[j], a = j === 2 ? r.pred : r.a[j];
      canvasDraw(c, (ctx, w, h) => {
        const X = [w * .13, w * .50, w * .87], Y = [h * .30, h * .72], R = Math.min(27, w * .068), green = css("--accent"), blue = css("--blue"), grey = css("--muted"), paper = css("--paper"), light = css("--accent-light"); const yy = h * .51;
        for (let k = 0; k < 2; k++)for (let i = 0; i < 2; i++) { const active = idx >= 1 + 2 * k; line(ctx, X[0] + R, Y[i], X[1] - R, Y[k], active ? blue : css("--line"), active ? 2 : 1.2) }
        for (let k = 0; k < 2; k++)line(ctx, X[1] + R, Y[k], X[2] - R, yy, idx >= 5 ? blue : css("--line"), idx >= 5 ? 2 : 1.2);
        ["Entrada (l=0)", "Camada oculta (l=1)", "Saída (l=2)"].forEach((t, i) => txt(ctx, t, X[i], 16, grey, 10, "center", 650));
        for (let k = 0; k < 2; k++) { circle(ctx, X[0], Y[k], R, paper, blue); txt(ctx, "x" + (k + 1), X[0], Y[k] - 8, blue, 11); txt(ctx, fmt(r.x[k], 2), X[0], Y[k] + 8, blue, 12); const zShown = idx >= 1 + 2 * k, aShown = idx >= 2 + 2 * k; circle(ctx, X[1], Y[k], R, light, j === k ? green : css("--line"), j === k ? 2.7 : 1.5); txt(ctx, (aShown ? "a" : "z") + (k === 0 ? "₁" : "₂") + "⁽¹⁾", X[1], Y[k] - 8, green, 11); txt(ctx, aShown ? fmt(r.a[k], 2) : zShown ? fmt(r.z[k], 2) : "?", X[1], Y[k] + 8, green, 12) }
        circle(ctx, X[2], yy, R, paper, j === 2 ? green : css("--line"), j === 2 ? 2.7 : 1.5); txt(ctx, idx >= 6 ? "ŷ = a⁽²⁾" : "z⁽²⁾", X[2], yy - 8, green, 10.5); txt(ctx, idx >= 6 ? fmt(r.pred, 3) : idx >= 5 ? fmt(r.q, 2) : "?", X[2], yy + 8, green, 12); txt(ctx, "W⁽¹⁾, b⁽¹⁾", w * .315, h * .11, grey, 10); txt(ctx, "W⁽²⁾, b⁽²⁾", w * .695, h * .11, grey, 10); txt(ctx, "Fluxo de dados →", w / 2, h - 13, blue, 11);
      });
      const vector = v => "(" + v.map(x => fmt(x, 3)).join("; ") + ")";
      info.innerHTML = '<details class="deep"><summary>Conferência numérica completa · soma escalar e matriz</summary><div><h4>Neurônio ' + (j === 2 ? "de saída" : "oculto " + (j + 1)) + '</h4><div class="table-wrap"><table><thead><tr><th>Entrada</th><th>Peso</th><th>Produto</th></tr></thead><tbody>' + input.map((v, i) => '<tr><td>' + fmt(v, 3) + '</td><td>' + fmt(weights[i], 3) + '</td><td>' + fmt(v * weights[i], 3) + '</td></tr>').join("") + '<tr><th colspan="2">Viés</th><td>' + fmt(bias, 3) + '</td></tr><tr><th colspan="2">Soma z</th><td>' + fmt(z, 3) + '</td></tr><tr><th colspan="2">' + (j === 2 ? "Sigmoide" : "ReLU") + '</th><td>' + fmt(a, 4) + '</td></tr></tbody></table></div><h4>Forma matricial (vetores-coluna)</h4><div class="table-wrap"><table><thead><tr><th>Camada</th><th>W (linhas)</th><th>b</th><th>z</th><th>a</th></tr></thead><tbody><tr><td>1</td><td>' + p.W.map(vector).join("<br>") + '</td><td>' + vector(p.b) + '</td><td>' + vector(r.z) + '</td><td>' + vector(r.a) + '</td></tr><tr><td>2</td><td>' + vector(p.v) + '</td><td>' + fmt(p.c, 3) + '</td><td>' + fmt(r.q, 3) + '</td><td>' + fmt(r.pred, 4) + '</td></tr></tbody></table></div></div></details>';
      // Preserve the inspector disclosure while the animation or controls update.
    };
    const steps = stepWidget(extra, 7, i => {
      idx = i; const r = read(), wasOpen = !!$(info, "details[open]"); draw(); if (wasOpen) $(info, "details").open = true; return [
        { title: "Leia o vetor de entrada.", formula: "a⁽⁰⁾ = x = (" + r.x.map(v => fmt(v, 2)).join("; ") + ")" },
        { title: "Combine as entradas no neurônio oculto 1.", formula: "z₁⁽¹⁾ = 0,5 × (" + fmt(r.x[0], 2) + ") + 0,5 × (" + fmt(r.x[1], 2) + ") = " + fmt(r.z[0]) },
        { title: "Aplique ReLU ao primeiro neurônio.", formula: "a₁⁽¹⁾ = max(0; " + fmt(r.z[0]) + ") = " + fmt(r.a[0]) },
        { title: "Combine as entradas no neurônio oculto 2.", formula: "z₂⁽¹⁾ = −1 × (" + fmt(r.x[0], 2) + ") + 0,5 × (" + fmt(r.x[1], 2) + ") − 0,5 = " + fmt(r.z[1]) },
        { title: "Aplique ReLU ao segundo neurônio.", formula: "a₂⁽¹⁾ = max(0; " + fmt(r.z[1]) + ") = " + fmt(r.a[1]) },
        { title: "Combine as ativações na saída.", formula: "z⁽²⁾ = 0,8 × " + fmt(r.a[0]) + " − 0,4 × " + fmt(r.a[1]) + " − 0,2 = " + fmt(r.q) },
        { title: "Aplique a sigmoide para obter a predição.", formula: "ŷ = σ(" + fmt(r.q) + ") = " + fmt(r.pred, 4) + "; classe = " + Number(r.pred >= .5) }
      ][i]
    }, () => { Object.entries({ fx1: 1, fx2: 2, funit: 0 }).forEach(([id, v]) => $(root, "#" + id).value = v); setOutput(root, "fx1", 1); setOutput(root, "fx2", 2) }, 0);
    controls.oninput = e => { setOutput(root, "fx1", value(root, "fx1")); setOutput(root, "fx2", value(root, "fx2")); if (e.target.id === "funit") { steps.refresh(); $(info, "details").open = true } else steps.restart() }; redrawOnResize(c, () => { const open = !!$(info, "details[open]"); draw(); if (open) $(info, "details").open = true });
  }
  function descentLab(root) {
    const { c, controls, extra } = labFrame(root, "Descida do gradiente em 1D", "Minimize L(w) = (w − 2)² e experimente uma taxa de aprendizado grande.", 226);
    controls.innerHTML = '<div class="control-grid">' + range("de", "Taxa de aprendizado η", .05, 1.2, .05, .1) + '</div><div class="toolrow"><button class="primary" data-act="step">Dar um passo</button><button class="secondary" data-act="play">▶ Reproduzir</button><button class="secondary" data-act="reset">↺ Reiniciar</button></div>';
    let w0 = -1, history = [w0], timer = null; const stop = () => { if (timer !== null) clearInterval(timer); timer = null; $(controls, '[data-act="play"]').textContent = "▶ Reproduzir" };
    const draw = () => {
      const eta = value(root, "de"); setOutput(root, "de", eta); canvasDraw(c, (ctx, w, h) => {
        const extent = Math.max(3.5, ...history.map(v => Math.abs(v - 2))), left = 2 - extent, right = 2 + extent, top = extent ** 2 * 1.08; const ax = plotAxes(ctx, w, h, left, right, 0, top, "w", "L"); curve(ctx, ax, v => (v - 2) ** 2, left, right, css("--accent")); history.slice(-20).forEach((v, i, a) => { if (i) line(ctx, ax.X(a[i - 1]), ax.Y((a[i - 1] - 2) ** 2), ax.X(v), ax.Y((v - 2) ** 2), css("--orange"), 1.3, [3, 3]); circle(ctx, ax.X(v), ax.Y((v - 2) ** 2), i === a.length - 1 ? 6 : 3, css("--orange"), css("--paper")) });
      });
      const g = 2 * (w0 - 2), next = w0 - eta * g; extra.innerHTML = '<div class="stat-grid">' + stat("Passos", history.length - 1) + stat("Peso w", fmt(w0)) + stat("Perda", fmt((w0 - 2) ** 2)) + stat("Gradiente", fmt(g)) + '</div><div class="step-info"><b>Próxima atualização</b><p class="step-formula">w ← ' + fmt(w0) + ' − ' + fmt(eta, 2) + ' × (' + fmt(g) + ') = ' + fmt(next) + '</p></div>'
    };
    const step = () => { if (history.length >= 101 || Math.abs(w0) > 1e5 || Math.abs(w0 - 2) < 1e-7) { stop(); return } w0 = w0 - value(root, "de") * 2 * (w0 - 2); history.push(w0); draw() }; $(controls, '[data-act="step"]').onclick = () => { stop(); step() }; $(controls, '[data-act="play"]').onclick = () => { if (timer !== null) return stop(); $(controls, '[data-act="play"]').textContent = "Ⅱ Pausar"; timer = setInterval(step, 380) }; $(controls, '[data-act="reset"]').onclick = () => { stop(); w0 = -1; history = [w0]; draw() }; controls.oninput = draw; draw(); redrawOnResize(c, draw); cleanups.push(stop)
  }
  function backpropLab(root) {
    const { c, controls, extra } = labFrame(root, "Da previsão à atualização dos pesos", "O mesmo exemplo (x₁=1, x₂=2, y=1) da rede 2 → 2 → 1.", 220);
    controls.innerHTML = '<div class="control-grid">' + range("be", "Taxa de aprendizado η", .01, 1, .01, .1) + select("by", "Classe alvo", [["1", "y = 1"], ["0", "y = 0"]], "1") + '</div>';
    const p = base(), x = [1, 2]; let idx = 0; const read = () => { const y = Number($(root, "#by").value), eta = value(root, "be"), old = gradients(p, x, y), next = update(p, old.g, eta); return { y, eta, old, next, after: lossLogit(forward(next, x).q, y) } };
    const draw = () => { const s = read(); drawMLP(c, idx === 5 ? s.next : p, idx === 5 ? forward(s.next, x) : s.old.r, idx, true) };
    const steps = stepWidget(extra, 6, i => {
      idx = i; const s = read(), { r, g, d2, d1, loss } = s.old; draw(); return [
        { title: "Realize o forward com os parâmetros iniciais.", formula: "ŷ = σ(" + fmt(r.q) + ") = " + fmt(r.pred, 4) + "; y = " + s.y },
        { title: "Calcule a entropia cruzada binária.", formula: "L = " + fmt(loss, 4) },
        { title: "Calcule os gradientes da camada de saída.", formula: "δ₂ = ŷ − y = " + fmt(d2, 4) + "; ∂L/∂W₂ = [" + g.v.map(v => fmt(v, 4)).join("; ") + "]; ∂L/∂b₂ = " + fmt(g.c, 4) },
        { title: "Retropropague para a camada oculta.", formula: "δ₁ = (W₂ᵀδ₂) ⊙ ReLU′(z⁽¹⁾) = [" + d1.map(v => fmt(v, 4)).join("; ") + "]; ∂L/∂W₁ = [[" + g.W[0].map(v => fmt(v, 4)).join("; ") + "], [" + g.W[1].map(v => fmt(v, 4)).join("; ") + "]]" },
        { title: "Calcule a atualização de todos os parâmetros a partir dos mesmos gradientes.", formula: "η = " + fmt(s.eta, 2) + "; exemplo: W₂,₁ ← 0,8 − " + fmt(s.eta, 2) + " × (" + fmt(g.v[0], 4) + ") = " + fmt(s.next.v[0], 4) },
        { title: "Aplique os novos valores e recalcule a perda.", formula: "L anterior = " + fmt(loss, 4) + " → L nova = " + fmt(s.after, 4) + "; ŷ nova = " + fmt(forward(s.next, x).pred, 4) }
      ][i]
    }, null, 0); controls.oninput = () => { setOutput(root, "be", value(root, "be")); steps.restart() }; redrawOnResize(c, draw)
  }
  function trainingLab(root) {
    const { c, controls, extra } = labFrame(root, "Treine uma MLP real", "Gradiente em lote completo sobre os quatro exemplos do OR. Sem dados externos.", 232);
    controls.innerHTML = '<div class="control-grid">' + range("te", "Taxa de aprendizado η", .01, 1, .01, .3) + select("ts", "Velocidade", [["1", "1 época por quadro"], ["5", "5 épocas por quadro"], ["20", "20 épocas por quadro"]], "5") + '</div><div class="toolrow"><button class="primary" data-act="play">▶ Treinar</button><button class="secondary" data-act="step">+1 época</button><button class="secondary" data-act="reset">↺ Reiniciar</button></div>';
    let p = base(), epoch = 0, history = [metrics(p).loss], timer = null;
    const stop = () => { if (timer !== null) clearInterval(timer); timer = null; $(controls, '[data-act="play"]').textContent = "▶ Treinar" };
    const draw = () => {
      const m = metrics(p); setOutput(root, "te", value(root, "te")); canvasDraw(c, (ctx, w, h) => { const ymax = Math.max(.75, ...history) * 1.1, ax = plotAxes(ctx, w, h, 0, Math.max(10, epoch), 0, ymax, "Épocas", "Perda BCE"); ctx.beginPath(); ctx.strokeStyle = css("--accent"); ctx.lineWidth = 2.3; history.forEach((v, i) => { if (i === 0) ctx.moveTo(ax.X(i), ax.Y(v)); else ctx.lineTo(ax.X(i), ax.Y(v)) }); ctx.stroke(); circle(ctx, ax.X(epoch), ax.Y(m.loss), 4.5, css("--accent"), css("--paper")); });
      extra.innerHTML = '<div class="stat-grid">' + stat("Épocas", epoch) + stat("Perda média", fmt(m.loss, 4)) + stat("Acurácia de treino", Math.round(m.acc * 100) + "%") + '</div><div class="table-wrap"><table><thead><tr><th>x₁</th><th>x₂</th><th>Alvo</th><th>Predição ŷ</th><th>Classe</th></tr></thead><tbody>' + m.rs.map(r => '<tr><td>' + r.x[0] + '</td><td>' + r.x[1] + '</td><td>' + r.y + '</td><td>' + fmt(r.pred, 4) + '</td><td>' + (r.pred >= .5 ? 1 : 0) + '</td></tr>').join("") + '</tbody></table></div><p class="lab-description">Treinamento limitado a 1000 épocas nesta demonstração. O estado inicial pode ser recuperado com Reiniciar.</p>'
    };
    const step = (n = 1) => { for (let i = 0; i < n && epoch < 1000; i++) { p = trainStep(p, value(root, "te")); epoch++; history.push(metrics(p).loss) } draw(); if (epoch >= 1000) stop() }; $(controls, '[data-act="step"]').onclick = () => { stop(); step() }; $(controls, '[data-act="play"]').onclick = () => { if (timer !== null) return stop(); if (epoch >= 1000) return; $(controls, '[data-act="play"]').textContent = "Ⅱ Pausar"; timer = setInterval(() => step(Number($(root, "#ts").value)), 110) }; $(controls, '[data-act="reset"]').onclick = () => { stop(); p = base(); epoch = 0; history = [metrics(p).loss]; draw() }; controls.oninput = draw; draw(); redrawOnResize(c, draw); cleanups.push(stop)
  }
  // ── Módulo I: cálculos puros e simuladores ───────────────────────────
  const ruleData = [{ name: "A", x: [1, 1], y: 0 }, { name: "B", x: [2, 1], y: 0 }, { name: "C", x: [1, 4], y: 1 }, { name: "D", x: [4, 1], y: 1 }, { name: "E", x: [3, 3], y: 1 }, { name: "F", x: [3, 1], y: 0 }];
  function rulePrediction(x, t) { return Number(x[0] + x[1] >= t) }
  function ruleMetrics(t) { return ruleData.map(r => ({ ...r, p: rulePrediction(r.x, t) })) }
  function bestThreshold() { let best = null; for (let t = 0; t <= 10; t += .5) { const correct = ruleMetrics(t).filter(r => r.p === r.y).length; if (!best || correct > best.correct) best = { t, correct } } return best }
  function ruleLab(root) {
    const { c, controls, extra } = labFrame(root, "Explore uma regra de classificação", "Azul: classe 1. Laranja: classe 0. Um × sobre um ponto indica predição incorreta. O losango verde é uma nova entrada sem alvo conhecido.", 254);
    controls.innerHTML = '<div class="control-grid">' + range("rthreshold", "Limiar τ", 0, 10, .5, 3) + select("rmode", "Entrada em foco", [["new", "Novo objeto, sem alvo"], ...ruleData.map(r => [r.name, "Exemplo " + r.name])], "new") + range("rx1", "Tamanho x₁", 0, 5, .5, 2.5) + range("rx2", "Intensidade x₂", 0, 5, .5, 2) + '</div><div class="toolrow"><button type="button" class="secondary" id="rfit">Ajustar pelos exemplos</button><span class="lab-description" id="rfitnote" aria-live="polite"></span></div>';
    const summary = document.createElement("div"); extra.appendChild(summary); let stage = 0, fit = false;
    const read = () => { const t = value(root, "rthreshold"), chosen = ruleData.find(r => r.name === $(root, "#rmode").value), x = chosen ? chosen.x : [value(root, "rx1"), value(root, "rx2")]; return { t, x, y: chosen?.y, p: rulePrediction(x, t), score: x[0] + x[1], rows: ruleMetrics(t), chosen } };
    const draw = () => {
      const s = read();["rthreshold", "rx1", "rx2"].forEach(id => setOutput(root, id, value(root, id)));["rx1", "rx2"].forEach(id => $(root, "#" + id).disabled = !!s.chosen);
      canvasDraw(c, (ctx, w, h) => {
        const sz = Math.min(w - 65, h - 44), left = (w - sz) / 2, top = 8, X = x => left + x / 5 * sz, Y = y => top + (5 - y) / 5 * sz;
        ctx.save(); ctx.beginPath(); ctx.rect(left, top, sz, sz); ctx.clip();
        for (let i = 0; i < 50; i++)for (let j = 0; j < 50; j++) { const q = rulePrediction([(i + .5) / 10, (j + .5) / 10], s.t); ctx.globalAlpha = .12; ctx.fillStyle = q ? css("--blue") : css("--orange"); ctx.fillRect(X(i / 10), Y((j + 1) / 10), sz / 50 + 1, sz / 50 + 1) } ctx.globalAlpha = 1;
        for (let k = 0; k <= 5; k++) { line(ctx, X(k), top, X(k), top + sz, css("--line"), .85); line(ctx, left, Y(k), left + sz, Y(k), css("--line"), .85) }
        // The line x1+x2=τ is clipped to the plotting area.
        line(ctx, X(s.t - 5), Y(5), X(s.t), Y(0), css("--ink"), 1.75, [6, 4]);
        s.rows.forEach(r => { const [x, y] = r.x, selected = s.chosen?.name === r.name; circle(ctx, X(x), Y(y), selected ? 11 : 8, r.y ? css("--blue") : css("--orange"), css("--paper"), 2); txt(ctx, r.name, X(x), Y(y) - 14, css("--ink"), 11, "center", 650); if (r.p !== r.y) { line(ctx, X(x) - 9, Y(y) - 9, X(x) + 9, Y(y) + 9, css("--ink"), 2); line(ctx, X(x) - 9, Y(y) + 9, X(x) + 9, Y(y) - 9, css("--ink"), 2) } });
        if (!s.chosen) { const [x, y] = s.x; ctx.beginPath(); ctx.moveTo(X(x), Y(y) - 9); ctx.lineTo(X(x) + 9, Y(y)); ctx.lineTo(X(x), Y(y) + 9); ctx.lineTo(X(x) - 9, Y(y)); ctx.closePath(); ctx.fillStyle = css("--accent"); ctx.fill(); ctx.strokeStyle = css("--paper"); ctx.lineWidth = 1.5; ctx.stroke() }
        ctx.restore(); for (let k = 0; k <= 5; k++) { txt(ctx, k, X(k), top + sz + 12, css("--muted"), 10); txt(ctx, k, left - 12, Y(k), css("--muted"), 10) } txt(ctx, "Tamanho x₁", left + sz, h - 5, css("--muted"), 11, "right"); txt(ctx, "Int. x₂", left - 5, top + 4, css("--muted"), 10, "right")
      });
      const n = s.rows.filter(r => r.p === r.y).length; summary.innerHTML = '<div class="stat-grid">' + stat("Acertos nos exemplos", n + " / " + s.rows.length) + stat("Acurácia nos exemplos", Math.round(100 * n / s.rows.length) + "%") + stat("Predição em foco", s.p) + '</div><div class="table-wrap"><table><thead><tr><th>Exemplo</th><th>x₁</th><th>x₂</th><th>Alvo</th><th>ŷ</th><th>Conferência</th></tr></thead><tbody>' + s.rows.map(r => '<tr' + (r.name === s.chosen?.name ? ' class="active-data"' : '') + '><td>' + r.name + '</td><td>' + r.x[0] + '</td><td>' + r.x[1] + '</td><td>' + r.y + '</td><td>' + r.p + '</td><td>' + (r.y === r.p ? '✓ Correto' : '× Incorreto') + '</td></tr>').join("") + '</tbody></table></div>';
      $(root, "#rfitnote").textContent = fit ? "Busca entre 21 limiares (0 a 10 de 0,5 em 0,5). Escolhido τ = " + fmt(s.t, 1) + "." : "";
    };
    const steps = stepWidget(extra, 4, i => { stage = i; const s = read(); draw(); return [{ title: "Receba a entrada escolhida.", formula: "x = (" + s.x.map(v => fmt(v, 1)).join("; ") + ")ᵀ" }, { title: "Combine os atributos em um escore.", formula: fmt(s.x[0], 1) + " + " + fmt(s.x[1], 1) + " = " + fmt(s.score, 1) }, { title: "Compare com o parâmetro da regra.", formula: fmt(s.score, 1) + (s.p ? " ≥ " : " < ") + fmt(s.t, 1) }, { title: "Calcule a predição e, se houver alvo, confira.", formula: "ŷ = " + s.p + (s.y === undefined ? "; alvo não fornecido." : "; y = " + s.y + (s.p === s.y ? " → acerto." : " → erro.")) }][i] }, () => { $(root, "#rthreshold").value = 3; $(root, "#rmode").value = "new"; $(root, "#rx1").value = 2.5; $(root, "#rx2").value = 2; fit = false }, 0);
    controls.oninput = () => { fit = false; steps.restart() }; $(root, "#rfit").onclick = () => { $(root, "#rthreshold").value = bestThreshold().t; fit = true; steps.restart() }; redrawOnResize(c, draw)
  }
  function algebra(op, x, w, W) {
    if (![...x, ...w, ...W.flat()].every(v => Number.isFinite(v) && Math.abs(v) <= 1000)) return { error: "Preencha todos os componentes utilizados com números entre −1000 e 1000." };
    if (op === "mat") {
      if (!W.length || W.some(r => r.length !== x.length)) return { error: "Dimensões incompatíveis: o número de colunas de W deve ser igual ao comprimento de x." };
      const products = W.map(r => r.map((v, i) => v * x[i]));
      return { products, result: products.map(r => r.reduce((a, b) => a + b, 0)), dim: W.length + " × 1" };
    }
    if (x.length !== w.length) return { error: "Dimensões incompatíveis: para esta operação, x e w precisam ter o mesmo comprimento." };
    const products = x.map((v, i) => op === "add" ? v + w[i] : v * w[i]);
    return { products, result: op === "dot" ? products.reduce((a, b) => a + b, 0) : products, dim: op === "dot" ? "Escalar (1 × 1)" : x.length + " × 1" };
  }
  function algebraLab(root) {
    const { c, controls, extra } = labFrame(root, "Álgebra visual", "Escolha a operação e modifique valores e dimensões. O destaque mostra os operandos e os resultados calculados.");
    const board = document.createElement("div"); board.className = "algebra-board"; c.replaceWith(board);
    const num = (id, label, v) => '<label class="number-cell">' + label + '<input type="number" aria-label="' + label + '" id="' + id + '" step="0.5" min="-1000" max="1000" value="' + v + '"></label>';
    controls.innerHTML = '<div class="control-grid">' + select("aop", "Operação", [["mat", "Matriz × vetor"], ["dot", "Produto escalar"], ["add", "Soma de vetores"], ["hadamard", "Produto elemento a elemento"]], "mat") + select("axdim", "Dimensão de x", [["2", "2 componentes"], ["3", "3 componentes"]], "2") + '<div id="amrow">' + select("arows", "Dimensão de W", [["2", "2 × 2"], ["3", "3 × 2"]], "2") + '</div><div id="avdim">' + select("awdim", "Dimensão de w", [["2", "2 componentes"], ["3", "3 componentes"]], "2") + '</div></div><div class="algebra-inputs"><div class="editable-block"><strong>Vetor x</strong><div class="edit-grid">' + num("ax0", "x₁", 1) + num("ax1", "x₂", 2) + num("ax2", "x₃", 0) + '</div></div><div class="editable-block" id="aweight"><strong>Vetor w</strong><div class="edit-grid">' + num("aw0", "w₁", .5) + num("aw1", "w₂", .5) + num("aw2", "w₃", 0) + '</div></div><div class="editable-block" id="amatrix"><strong>Matriz W</strong><div class="edit-grid">' + num("am00", "W₁₁", .5) + num("am01", "W₁₂", .5) + num("am10", "W₂₁", -1) + num("am11", "W₂₂", .5) + num("am20", "W₃₁", 1) + num("am21", "W₃₂", 0) + '</div></div></div>';
    let stage = 0; const numValue = id => $(root, "#" + id).valueAsNumber;
    const read = () => { let op = $(root, "#aop").value, xdim = value(root, "axdim"), rows = value(root, "arows"), wdim = value(root, "awdim"), x = Array.from({ length: xdim }, (_, i) => numValue("ax" + i)), w = Array.from({ length: wdim }, (_, i) => numValue("aw" + i)), W = Array.from({ length: rows }, (_, i) => [numValue("am" + i + "0"), numValue("am" + i + "1")]); return { op, x, w, W, out: algebra(op, x, op === "mat" ? [] : w, op === "mat" ? W : []), xdim, wdim, rows } };
    const cells = (rows, label, kind = "", show = true) => '<div class="algebra-object"><span>' + label + '</span><div class="math-cells ' + kind + '" style="--cols:' + rows[0].length + '">' + rows.flat().map(v => '<i>' + (show ? fmt(v, 2) : "?") + '</i>').join("") + '</div><small>' + rows.length + ' × ' + rows[0].length + '</small></div>';
    function draw() {
      const s = read(), { op, x, w, W, out } = s; $(root, "#amatrix").hidden = op !== "mat"; $(root, "#aweight").hidden = op === "mat"; $(root, "#amrow").hidden = op !== "mat"; $(root, "#avdim").hidden = op === "mat"; $(root, "#ax2").parentElement.hidden = s.xdim === 2; $(root, "#aw2").parentElement.hidden = s.wdim === 2;["am20", "am21"].forEach(id => $(root, "#" + id).parentElement.hidden = s.rows === 2);
      const left = op === "mat" ? W : op === "dot" ? [w] : w.map(n => [n]), right = x.map(n => [n]);
      const resultRows = out.error ? [[0]] : Array.isArray(out.result) ? out.result.map(n => [n]) : [[out.result]];
      board.innerHTML = '<div class="algebra-equation">' + cells(left, op === "mat" ? "W" : op === "dot" ? "wᵀ" : "w", stage === 1 ? "highlight" : "") + '<b class="algebra-symbol">' + ({ mat: "×", dot: "·", add: "+", hadamard: "⊙" }[op]) + '</b>' + cells(right, "x", stage === 1 ? "highlight" : "") + '<b class="algebra-symbol">=</b>' + (out.error ? '<div class="algebra-object"><span>Resultado</span><small>Incompatível</small></div>' : cells(resultRows, "Resultado", stage >= 2 ? "result" : "", stage >= 2)) + '</div>' + (out.error ? '<p class="feedback wrong" role="status">' + out.error + '</p>' : '<p class="lab-description">' + (stage >= 2 ? "Dimensão do resultado: " + out.dim + "." : "Acompanhe a multiplicação ou soma nos próximos passos.") + '</p>');
    }
    const eqTerms = a => a.map(n => fmt(n, 2)).join(" + ");
    const step = stepWidget(extra, 4, i => {
      stage = i; const { op, x, w, W, out } = read(); draw(); if (out.error) return { title: "Confira as dimensões e os valores.", formula: out.error }; const expr = (a, b) => a.map((v, j) => "(" + fmt(v, 2) + ") " + (op === "add" ? "+" : "×") + " (" + fmt(b[j], 2) + ")").join("; ");
      const products = op === "mat" ? W.map((r, j) => "Linha " + (j + 1) + ": " + expr(r, x)).join(" | ") : expr(w, x);
      const totals = op === "mat" ? out.products.map((r, j) => "Linha " + (j + 1) + ": " + eqTerms(r) + " = " + fmt(out.result[j], 2)).join(" | ") : op === "dot" ? eqTerms(out.products) + " = " + fmt(out.result, 2) : out.result.map((v, j) => "Componente " + (j + 1) + " = " + fmt(v, 2)).join("; ");
      return [{ title: "Identifique as dimensões dos operandos.", formula: (op === "mat" ? "W: " + W.length + " × " + W[0].length : op === "dot" ? "wᵀ: 1 × " + w.length : "w: " + w.length + " × 1") + ", x: " + x.length + " × 1" }, { title: op === "add" ? "Some elementos correspondentes." : "Calcule as multiplicações correspondentes.", formula: products }, { title: op === "dot" || op === "mat" ? "Some os produtos de cada linha." : "Organize os elementos na saída.", formula: totals }, { title: "Confira o resultado final e sua dimensão.", formula: (Array.isArray(out.result) ? "(" + out.result.map(v => fmt(v, 2)).join("; ") + ")ᵀ" : fmt(out.result, 2)) + " · " + out.dim }][i]
    }, () => { const defaults = { aop: "mat", axdim: "2", arows: "2", awdim: "2", ax0: 1, ax1: 2, ax2: 0, aw0: .5, aw1: .5, aw2: 0, am00: .5, am01: .5, am10: -1, am11: .5, am20: 1, am21: 0 }; Object.entries(defaults).forEach(([id, v]) => $(root, "#" + id).value = v) }, 0);
    controls.oninput = () => step.restart();
  }
  function functionValues(x, w, b, g) { const f = t => w * t + b, second = t => g === "square" ? t * t : g === "relu" ? Math.max(0, t) : t + 1; return { fx: f(x), gfx: second(f(x)), gx: second(x), fgx: f(second(x)), f, second } }
  function functionsLab(root) {
    const { c, controls, extra } = labFrame(root, "Componha duas funções", "A linha azul é f(x); a curva verde é g(f(x)). Os pontos representam as saídas para a entrada selecionada.", 268);
    controls.innerHTML = '<div class="control-grid">' + range("fx", "Entrada x", -3, 3, .25, 2) + range("fw", "Inclinação w", -3, 3, .25, 2) + range("fb", "Deslocamento b", -3, 3, .25, 1) + select("fg", "Segunda função g", [["square", "Quadrática t²"], ["relu", "ReLU max(0,t)"], ["shift", "Afim t + 1"]], "square") + '</div>';
    const label = { square: "t²", relu: "max(0,t)", shift: "t+1" };
    const summary = document.createElement("div"); extra.appendChild(summary); let stage = 0;
    const read = () => { const x = value(root, "fx"), w = value(root, "fw"), b = value(root, "fb"), g = $(root, "#fg").value; return { x, w, b, g, ...functionValues(x, w, b, g) } };
    const draw = () => {
      const s = read();["fx", "fw", "fb"].forEach(id => setOutput(root, id, value(root, id)));
      canvasDraw(c, (ctx, w, h) => { const values = [0]; for (let i = 0; i <= 80; i++) { const x = -3 + 6 * i / 80; values.push(s.f(x), s.second(s.f(x))) } let lo = Math.min(...values), hi = Math.max(...values), pad = Math.max(.5, (hi - lo) * .08); const ax = plotAxes(ctx, w, h, -3, 3, lo - pad, hi + pad, "x", "Saída"); curve(ctx, ax, s.f, -3, 3, css("--blue")); if (stage >= 2) curve(ctx, ax, t => s.second(s.f(t)), -3, 3, css("--accent")); line(ctx, ax.X(s.x), ax.Y(0), ax.X(s.x), ax.Y(stage >= 2 ? s.gfx : s.fx), css("--muted"), 1.2, [4, 4]); if (stage >= 1) circle(ctx, ax.X(s.x), ax.Y(s.fx), 5.5, css("--blue"), css("--paper"), 2); if (stage >= 2) circle(ctx, ax.X(s.x), ax.Y(s.gfx), 5.5, css("--accent"), css("--paper"), 2) });
      summary.innerHTML = '<div class="chain-example interactive-chain"><span class="' + (stage === 0 ? "chain-active" : "") + '"><small>Entrada x</small><b>' + fmt(s.x, 2) + '</b></span><span>→</span><span class="' + (stage === 1 ? "chain-active" : "") + '"><small>f(x)</small><b>' + (stage >= 1 ? fmt(s.fx, 2) : "?") + '</b></span><span>→</span><span class="' + (stage >= 2 ? "chain-active" : "") + '"><small>g(f(x))</small><b>' + (stage >= 2 ? fmt(s.gfx, 2) : "?") + '</b></span></div><div class="stat-grid">' + stat("Função f(x)", fmt(s.w, 2) + "x + (" + fmt(s.b, 2) + ")") + stat("Composição inversa f(g(x))", stage >= 3 ? fmt(s.fgx, 2) : "—") + '</div>';
    };
    const steps = stepWidget(extra, 4, i => { stage = i; const s = read(); draw(); return [{ title: "Selecione uma entrada para avaliar as funções.", formula: "x = " + fmt(s.x, 2) }, { title: "Aplique a primeira função f.", formula: "f(" + fmt(s.x, 2) + ") = " + fmt(s.w, 2) + " × (" + fmt(s.x, 2) + ") + (" + fmt(s.b, 2) + ") = " + fmt(s.fx, 2) }, { title: "Use a saída de f como entrada de g.", formula: "g(t) = " + label[s.g] + "; t = " + fmt(s.fx, 2) + "; g(f(x)) = " + fmt(s.gfx, 2) }, { title: "Compare a ordem inversa das operações.", formula: "g(f(x)) = " + fmt(s.gfx, 2) + "; f(g(x)) = " + fmt(s.fgx, 2) + (Math.abs(s.gfx - s.fgx) < 1e-10 ? " (iguais neste caso)." : " (diferentes neste caso).") }][i] }, () => { $(root, "#fx").value = 2; $(root, "#fw").value = 2; $(root, "#fb").value = 1; $(root, "#fg").value = "square" }, 3);
    controls.oninput = () => steps.refresh(); redrawOnResize(c, draw)
  }

  /* Módulo II — funções puras, arquitetura e interpretação de saídas. */
  const activationKeys = ["identity", "relu", "sigmoid", "tanh"];
  function activationValues(z) { return activationKeys.map(f => ({ f, a: activation(z, f) })) }
  function logicTarget(task, x, y) { return task === "and" ? Number(x === 1 && y === 1) : task === "or" ? Number(x === 1 || y === 1) : Number(x !== y) }
  function logicScore(task, mode, x, y, w1, w2, b) { if (mode === "manual") return w1 * x + w2 * y + b; if (task === "xor") return relu(x + y) - 2 * relu(x + y - 1) - .5; return x + y - (task === "and" ? 1.5 : .5) }
  function architecture(widths) {
    if (widths.length < 2 || widths.some(n => !Number.isInteger(n) || n < 1)) throw new Error("Larguras inválidas");
    let layers = widths.slice(1).map((n, i) => ({ l: i + 1, source: widths[i], dest: n, weights: n * widths[i], biases: n, total: n * (widths[i] + 1) }));
    return { layers, total: layers.reduce((s, l) => s + l.total, 0), weights: layers.reduce((s, l) => s + l.weights, 0), biases: layers.reduce((s, l) => s + l.biases, 0) }
  }
  function normalizedExp(logits) {
    if (!logits.length || logits.some(v => !Number.isFinite(v))) throw new Error("Logits inválidos");
    const m = Math.max(...logits), exp = logits.map(v => Math.exp(v - m)), sum = exp.reduce((s, v) => s + v, 0), p = exp.map(v => v / sum);
    return { m, exp, sum, p, classIndex: p.indexOf(Math.max(...p)) }
  }
  function architectureLab(root) {
    const { c, controls, extra } = labFrame(root, "Construtor de arquitetura densa", "Escolha as dimensões. A animação conecta cada neurônio de destino à linha de W que reúne seus pesos.", 250);
    const opt = (n) => Array.from({ length: n }, (_, i) => [String(i + 1), String(i + 1)]);
    controls.innerHTML = '<div class="control-grid">' + select("archL", "Camadas parametrizadas L", opt(4), "2") + select("arch0", "Entradas n₀", opt(5), "2") + [1, 2, 3, 4].map((l, i) => '<div id="archblock' + l + '">' + select("arch" + l, "Unidades da camada " + l, opt(5), i === 0 ? "2" : "1") + '</div>').join("") + '</div><div class="control-grid">' + select("archlayer", "Inspecionar camada", opt(2), "1") + select("archunit", "Neurônio de destino", opt(2), "1") + '</div>';
    const summary = document.createElement("div"); extra.appendChild(summary); let stage = 0;
    function read() { const L = value(root, "archL"), widths = Array.from({ length: L + 1 }, (_, i) => value(root, "arch" + i)); return { ...architecture(widths), L, widths, l: clamp(value(root, "archlayer"), 1, L), j: clamp(value(root, "archunit"), 1, widths[clamp(value(root, "archlayer"), 1, L)] || 1) } }
    function sync() { const L = value(root, "archL"); for (let l = 1; l <= 4; l++)$(root, "#archblock" + l).hidden = l > L; const layerSel = $(root, "#archlayer"), unitSel = $(root, "#archunit"); let l = clamp(Number(layerSel.value) || 1, 1, L); layerSel.innerHTML = opt(L).map(([v, n]) => '<option value="' + v + '">' + n + '</option>').join(""); layerSel.value = String(l); let n = value(root, "arch" + l), j = clamp(Number(unitSel.value) || 1, 1, n); unitSel.innerHTML = opt(n).map(([v, t]) => '<option value="' + v + '">' + t + '</option>').join(""); unitSel.value = String(j) }
    function draw() {
      let s = read(), row = s.layers[s.l - 1]; canvasDraw(c, (ctx, w, h) => {
        const xs = s.widths.map((n, i) => 24 + (w - 48) * i / s.L), ys = s.widths.map(n => Array.from({ length: n }, (_, j) => 45 + (h - 85) * (j + 1) / (n + 1))), r = Math.max(6, Math.min(16, (w - 48) / s.L * .19));
        for (let l = 1; l <= s.L; l++) { for (let j = 0; j < s.widths[l]; j++)for (let i = 0; i < s.widths[l - 1]; i++) { const active = stage >= 1 && l === s.l && j === s.j - 1; line(ctx, xs[l - 1], ys[l - 1][i], xs[l], ys[l][j], active ? css("--blue") : css("--line"), active ? 2.6 : 1.2) } }
        for (let l = 0; l <= s.L; l++) { txt(ctx, l === 0 ? "Entrada" : l === s.L ? "Saída" : "Oculta " + l, xs[l], 13, css("--muted"), w < 400 ? 9 : 11, "center", 650); txt(ctx, "n" + l + "=" + s.widths[l], xs[l], 29, css("--muted"), 10); for (let j = 0; j < s.widths[l]; j++) { const active = l === s.l && j === s.j - 1; circle(ctx, xs[l], ys[l][j], r, active ? css("--accent-light") : css("--paper"), active ? css("--accent") : css("--blue"), active ? 2.8 : 1.2); txt(ctx, j + 1, xs[l], ys[l][j], css("--ink"), r < 10 ? 8 : 11, "center", 650) } }
        txt(ctx, "Conexões azuis: pesos do neurônio selecionado", w / 2, h - 13, css("--muted"), 10);
      });
      const rows = s.layers.map(v => '<tr' + (v.l === s.l ? ' class="active-data"' : '') + '><td>' + v.l + '</td><td>' + v.dest + ' × ' + v.source + '</td><td>' + v.dest + ' × 1</td><td>' + v.weights + '</td><td>' + v.biases + '</td><td>' + v.total + '</td></tr>').join("");
      const mat = Array.from({ length: row.dest }, (_, j) => '<tr' + (stage >= 2 && j === s.j - 1 ? ' class="active-data"' : '') + '><th>j = ' + (j + 1) + '</th>' + Array.from({ length: row.source }, (_, i) => '<td>w<sub>' + (j + 1) + ',' + (i + 1) + '</sub></td>').join("") + '<td>b<sub>' + (j + 1) + '</sub></td></tr>').join("");
      summary.innerHTML = '<div class="stat-grid">' + stat("Pesos", s.weights) + stat("Vieses", s.biases) + stat("Parâmetros", s.total) + '</div><div class="table-wrap"><table><thead><tr><th>Camada</th><th>W</th><th>b</th><th>Pesos</th><th>Vieses</th><th>Total</th></tr></thead><tbody>' + rows + '</tbody></table></div><h4>Camada ' + s.l + ' · linha do neurônio ' + s.j + '</h4><div class="table-wrap"><table><thead><tr><th>Destino</th>' + Array.from({ length: row.source }, (_, i) => '<th>i = ' + (i + 1) + '</th>').join("") + '<th>Viés</th></tr></thead><tbody>' + mat + '</tbody></table></div>';
    }
    const steps = stepWidget(extra, 4, i => { stage = i; let s = read(), r = s.layers[s.l - 1]; draw(); return [{ title: "Identifique as larguras.", formula: "Arquitetura: " + s.widths.join(" → ") }, { title: "Selecione um neurônio e suas conexões de entrada.", formula: "Camada " + s.l + ", neurônio " + s.j + ": " + r.source + " conexões chegam a ele." }, { title: "Identifique a linha de pesos e o viés.", formula: "Linha " + s.j + " de W: " + r.source + " pesos + 1 viés. W tem dimensão " + r.dest + " × " + r.source + "." }, { title: "Some os parâmetros da arquitetura.", formula: s.layers.map(v => v.dest + "(" + v.source + "+1)").join(" + ") + " = " + s.total + " parâmetros." }][i] }, () => { const defaults = { archL: 2, arch0: 2, arch1: 2, arch2: 1, arch3: 1, arch4: 1, archlayer: 1, archunit: 1 }; Object.entries(defaults).forEach(([k, v]) => $(root, "#" + k).value = v); sync() }, 1);
    sync(); steps.refresh(); controls.oninput = () => { sync(); steps.restart() }; redrawOnResize(c, draw);
  }
  function outputLab(root) {
    const { c, controls, extra } = labFrame(root, "Interpretador de saídas", "Escolha a tarefa. Os valores intermediários são calculados em tempo real; a normalização softmax utiliza o deslocamento pelo maior logit.", 246);
    controls.innerHTML = '<div class="control-grid">' + select("outmode", "Tarefa", [["reg", "Regressão"], ["bin", "Classificação binária"], ["multi", "Multiclasse exclusiva"]], "multi") + range("outz1", "Valor z / logit z₁", -8, 8, .25, 2) + '<div id="outsecond">' + range("outz2", "Logit z₂", -8, 8, .25, 1) + '</div><div id="outthird">' + range("outz3", "Logit z₃", -8, 8, .25, 0) + '</div><div id="outshift">' + range("outoffset", "Deslocamento comum", -1000, 1000, 100, 0) + '</div><div id="outbin">' + range("outthreshold", "Limiar τ", 0, 1, .05, .5) + '</div></div>';
    const summary = document.createElement("div"); extra.appendChild(summary); let stage = 0;
    function read() { const mode = $(root, "#outmode").value, z = value(root, "outz1"), t = value(root, "outthreshold"), offset = value(root, "outoffset"), logits = [z, value(root, "outz2"), value(root, "outz3")].map(v => v + offset), sm = normalizedExp(logits); return { mode, z, t, logits, sm, p: sigmoid(z) } }
    function draw() {
      const s = read(), multi = s.mode === "multi", bin = s.mode === "bin";["outz1", "outz2", "outz3", "outoffset", "outthreshold"].forEach(id => setOutput(root, id, value(root, id)));["outsecond", "outthird", "outshift"].forEach(id => $(root, "#" + id).hidden = !multi); $(root, "#outbin").hidden = !bin;
      canvasDraw(c, (ctx, w, h) => {
        if (multi) {
          const values = stage === 0 ? s.logits : stage === 1 ? s.sm.exp : s.sm.p; let min = Math.min(0, ...values), max = Math.max(0, ...values); if (min === max) max = min + 1;
          const lo = stage >= 1 ? 0 : min - (max - min) * .13, hi = stage >= 1 ? 1.12 : max + (max - min) * .13, base = () => h - 32 - (0 - lo) / (hi - lo) * (h - 68), Y = v => h - 32 - (v - lo) / (hi - lo) * (h - 68);
          line(ctx, 25, base(), w - 18, base(), css("--muted"), 1);
          values.forEach((v, i) => { const x = 48 + (w - 88) * (i + .5) / 3, bw = Math.min(54, (w - 88) / 4.5), yy = Y(v); ctx.fillStyle = stage === 3 && s.sm.classIndex === i ? css("--accent") : css("--blue"); ctx.fillRect(x - bw / 2, Math.min(base(), yy), bw, Math.max(1, Math.abs(base() - yy))); txt(ctx, fmt(v, stage === 0 ? 2 : 4), x, clamp(yy + (v < 0 ? 12 : -11), 18, h - 24), css("--ink"), 10, "center", 650); txt(ctx, "Classe " + (i + 1), x, h - 14, css("--muted"), 10) });
          txt(ctx, stage === 0 ? "Logits" : stage === 1 ? "Exponenciais deslocadas" : stage === 2 ? "Softmax normalizada" : "Maior probabilidade destacada", w / 2, 12, css("--muted"), 11);
        } else { const ax = plotAxes(ctx, w, h, -8, 8, bin ? -.12 : -8.5, bin ? 1.12 : 8.5, "z", bin ? "p" : "ŷ"); const f = bin ? sigmoid : z => z; curve(ctx, ax, f, -8, 8, css("--accent")); line(ctx, ax.X(s.z), ax.Y(0), ax.X(s.z), ax.Y(f(s.z)), css("--blue"), 1.5, [4, 4]); circle(ctx, ax.X(s.z), ax.Y(f(s.z)), 6, css("--accent"), css("--paper"), 2); if (bin && stage >= 2) { line(ctx, ax.X(-8), ax.Y(s.t), ax.X(8), ax.Y(s.t), css("--orange"), 2, [5, 4]); txt(ctx, "τ = " + fmt(s.t, 2), ax.X(8) - 4, ax.Y(s.t) - 9, css("--orange"), 10, "right", 650) } }
      });
      if (multi) { summary.innerHTML = '<div class="table-wrap"><table><thead><tr><th>Classe</th><th>z</th><th>z−m</th><th>exp(z−m)</th><th>Softmax</th></tr></thead><tbody>' + s.logits.map((v, i) => '<tr' + (stage === 3 && i === s.sm.classIndex ? ' class="active-data"' : '') + '><td>' + (i + 1) + '</td><td>' + fmt(v, 2) + '</td><td>' + (stage >= 1 ? fmt(v - s.sm.m, 2) : "—") + '</td><td>' + (stage >= 1 ? fmt(s.sm.exp[i], 5) : "—") + '</td><td>' + (stage >= 2 ? fmt(s.sm.p[i], 5) : "—") + '</td></tr>').join("") + '</tbody></table></div><div class="stat-grid">' + stat("Soma dos escores", stage >= 2 ? fmt(s.sm.p.reduce((a, b) => a + b, 0), 6) : "—") + stat("Classe prevista", stage === 3 ? s.sm.classIndex + 1 : "—") + '</div><p class="lab-description">Empates: escolhemos o primeiro índice com maior escore. Mudar o deslocamento comum não altera a softmax, apenas os logits originais.</p>' }
      else summary.innerHTML = '<div class="stat-grid">' + stat(bin ? "Logit" : "Pré-ativação", fmt(s.z, 3)) + stat(bin ? "Escore p" : "Predição ŷ", stage >= 1 ? fmt(bin ? s.p : s.z, 4) : "—") + (bin ? stat("Classe prevista", stage >= 3 ? Number(s.p >= s.t) : "—") : "") + '</div>';
    }
    const steps = stepWidget(extra, 4, i => {
      stage = i; const s = read(); draw(); if (s.mode === "multi") return [
        { title: "Leia os três logits.", formula: "z = (" + s.logits.map(v => fmt(v, 2)).join("; ") + ")" },
        { title: "Subtraia o máximo e calcule as exponenciais.", formula: "m = " + fmt(s.sm.m, 2) + "; exp(z−m) = (" + s.sm.exp.map(v => fmt(v, 5)).join("; ") + ")" },
        { title: "Normalize pela soma das exponenciais.", formula: "S = " + fmt(s.sm.sum, 6) + "; p = (" + s.sm.p.map(v => fmt(v, 5)).join("; ") + ")" },
        { title: "Escolha a classe de maior escore.", formula: "argmax(p) = classe " + (s.sm.classIndex + 1) }
      ][i]; if (s.mode === "bin") return [{ title: "Leia o logit de saída.", formula: "z = " + fmt(s.z, 3) }, { title: "Aplique a sigmoide.", formula: "σ(z) = " + fmt(s.p, 5) }, { title: "Compare com o limiar.", formula: "p = " + fmt(s.p, 5) + (s.p >= s.t ? " ≥ " : " < ") + "τ = " + fmt(s.t, 3) }, { title: "Escolha a classe pela regra.", formula: "ĉ = " + Number(s.p >= s.t) + "; p continua " + fmt(s.p, 5) }][i]; return [{ title: "Leia a pré-ativação.", formula: "z = " + fmt(s.z, 3) }, { title: "Aplique identidade.", formula: "ŷ = z = " + fmt(s.z, 3) }, { title: "Interprete o número como valor da tarefa.", formula: "ŷ = " + fmt(s.z, 3) + " (unidade depende do problema)" }, { title: "Não aplique limiar de classe.", formula: "Saída real: " + fmt(s.z, 3) }][i]
    }, () => { Object.entries({ outmode: "multi", outz1: 2, outz2: 1, outz3: 0, outoffset: 0, outthreshold: .5 }).forEach(([id, v]) => $(root, "#" + id).value = v) }, 3);
    controls.oninput = () => steps.refresh(); redrawOnResize(c, draw);
  }

  function dotProductAnim(root) {
    const w = [.5, .5], x = [1, 2], p = [w[0] * x[0], w[1] * x[1]], total = p[0] + p[1];
    root.innerHTML = '<section class="lab"><div class="lab-header"><h3>Execução da equação: wᵀx = ∑ wᵢxᵢ</h3><span>Animação</span></div><p class="lab-description">Acompanhe quadro a quadro a transposição de w, a multiplicação em cada índice i e a soma final Σ.</p><div class="algebra-board"></div><div class="lab-extra"></div></section>';
    const board = $(root, ".algebra-board"), extra = $(root, ".lab-extra");
    const cellCls = (idx, stage) => stage === idx + 2 ? "cell-active" : stage > idx + 2 ? "cell-done" : "";
    const draw = stage => {
      if (stage === 0) {
        board.innerHTML = '<div class="algebra-equation"><div class="algebra-object"><span>w (coluna)</span><div class="math-cells" style="--cols:1"><i>' + fmt(w[0], 1) + '</i><i>' + fmt(w[1], 1) + '</i></div><small>2 × 1</small></div><span class="algebra-symbol">e</span><div class="algebra-object"><span>x (coluna)</span><div class="math-cells" style="--cols:1"><i>' + fmt(x[0], 0) + '</i><i>' + fmt(x[1], 0) + '</i></div><small>2 × 1</small></div></div><p class="lab-description">Vetores originais com n = 2 componentes cada. Avance ou clique em Reproduzir para executar wᵀx.</p>';
        return;
      }
      const wCells = w.map((v, i) => '<i class="' + cellCls(i, stage) + '">' + fmt(v, 1) + '</i>').join("");
      const xCells = x.map((v, i) => '<i class="' + cellCls(i, stage) + '">' + fmt(v, 0) + '</i>').join("");
      const resCell = '<div class="algebra-object"><span>wᵀx</span><div class="math-cells ' + (stage === 4 ? "result" : "") + '" style="--cols:1"><i>' + (stage === 4 ? fmt(total, 1) : "?") + '</i></div><small>Escalar (1 × 1)</small></div>';
      const term = (i, label) => '<div class="dot-term ' + (stage === i + 2 ? "is-active" : stage > i + 2 ? "is-done" : "is-pending") + '"><small>' + label + '</small><b>' + (stage >= i + 2 ? fmt(w[i], 1) + " × " + fmt(x[i], 0) + " = " + fmt(p[i], 1) : "w" + (i + 1) + " × x" + (i + 1)) + '</b></div>';
      const sumBox = '<div class="dot-term ' + (stage === 4 ? "is-done" : "is-pending") + '"><small>Somatório Σ</small><b>' + (stage === 4 ? fmt(p[0], 1) + " + " + fmt(p[1], 1) + " = " + fmt(total, 1) : "?") + '</b></div>';
      board.innerHTML = '<div class="algebra-equation"><div class="algebra-object"><span>wᵀ (linha)</span><div class="math-cells ' + (stage === 1 ? "highlight" : "") + '" style="--cols:2">' + wCells + '</div><small>1 × 2</small></div><b class="algebra-symbol">·</b><div class="algebra-object"><span>x (coluna)</span><div class="math-cells" style="--cols:1">' + xCells + '</div><small>2 × 1</small></div><b class="algebra-symbol">=</b>' + resCell + '</div><div class="dot-terms">' + term(0, "Termo i = 1") + '<b class="algebra-symbol">+</b>' + term(1, "Termo i = 2") + '<b class="algebra-symbol">=</b>' + sumBox + '</div>';
    };
    stepWidget(extra, 5, i => {
      draw(i); return [
        { title: "1. Identifique os dois vetores-coluna de mesmo comprimento (n = 2).", formula: "w = [0,5; 0,5]ᵀ   e   x = [1; 2]ᵀ" },
        { title: "2. Transponha w: a coluna 2 × 1 deita e vira a linha wᵀ (1 × 2).", formula: "wᵀ = [0,5   0,5]  alinhado com  x = [1; 2]ᵀ" },
        { title: "3. Execute o índice i = 1 do somatório: multiplique o 1º par.", formula: "i = 1  →  w₁ × x₁ = 0,5 × 1 = 0,5" },
        { title: "4. Execute o índice i = 2 do somatório: multiplique o 2º par.", formula: "i = 2  →  w₂ × x₂ = 0,5 × 2 = 1,0" },
        { title: "5. Conclua o somatório Σ somando todas as parcelas em um escalar.", formula: "wᵀx = w₁x₁ + w₂x₂ = 0,5 + 1,0 = 1,5" }
      ][i]
    }, null, 0);
  }
  function matrixVectorAnim(root) {
    const W = [[.5, .5], [-1, .5]], x = [1, 2], prods = W.map(r => r.map((v, i) => v * x[i])), out = prods.map(r => r[0] + r[1]);
    root.innerHTML = '<section class="lab"><div class="lab-header"><h3>Execução da equação: (Wx)ⱼ = ∑ Wⱼᵢxᵢ</h3><span>Animação</span></div><p class="lab-description">Acompanhe como cada linha j da matriz W faz um produto escalar com o vetor x para preencher a posição j da saída.</p><div class="algebra-board"></div><div class="lab-extra"></div></section>';
    const board = $(root, ".algebra-board"), extra = $(root, ".lab-extra");
    const mapStage = s => s === 0 ? { row: -1, col: -1, sum: false } : s <= 3 ? { row: 0, col: s === 3 ? 2 : s - 1, sum: s === 3 } : { row: 1, col: s === 6 ? 2 : s - 4, sum: s === 6 };
    const draw = stage => {
      const st = mapStage(stage);
      const wCells = W.map((r, j) => r.map((v, i) => {
        let cls = "";
        if (st.row >= 0) {
          if (j !== st.row) cls = "cell-dim";
          else if (!st.sum && i === st.col) cls = "cell-active";
          else if (st.sum || i < st.col) cls = "cell-done";
        }
        return '<i class="' + cls + '">' + fmt(v, 1) + '</i>';
      }).join("")).join("");
      const xCells = x.map((v, i) => {
        let cls = "";
        if (st.row >= 0) {
          if (!st.sum && i === st.col) cls = "cell-active";
          else if (st.sum || i < st.col) cls = "cell-done";
        }
        return '<i class="' + cls + '">' + fmt(v, 0) + '</i>';
      }).join("");
      const outKnown = [stage >= 3, stage >= 6];
      const outCells = out.map((v, j) => {
        const justDone = (j === 0 && stage === 3) || (j === 1 && stage === 6);
        const cls = justDone ? "cell-active" : outKnown[j] ? "cell-done" : "";
        return '<i class="' + cls + '">' + (outKnown[j] ? fmt(v, 1) : "?") + '</i>';
      }).join("");
      let strip = '<p class="lab-description">Dimensões compatíveis: W (2 × 2) multiplica x (2 × 1) e produz Wx (2 × 1).</p>';
      if (st.row >= 0) {
        const j = st.row, r = W[j], pr = prods[j];
        const term = (i) => '<div class="dot-term ' + (!st.sum && st.col === i ? "is-active" : st.sum || st.col > i ? "is-done" : "is-pending") + '"><small>Linha j=' + (j + 1) + ' · i=' + (i + 1) + '</small><b>' + (st.sum || st.col >= i ? "(" + fmt(r[i], 1) + ") × " + fmt(x[i], 0) + " = " + fmt(pr[i], 1) : "W" + (j + 1) + (i + 1) + " × x" + (i + 1)) + '</b></div>';
        const sumBox = '<div class="dot-term ' + (st.sum ? "is-done" : "is-pending") + '"><small>Saída (Wx)' + (j + 1) + '</small><b>' + (st.sum ? fmt(pr[0], 1) + " + (" + fmt(pr[1], 1) + ") = " + fmt(out[j], 1) : "?") + '</b></div>';
        strip = '<div class="dot-terms">' + term(0) + '<b class="algebra-symbol">+</b>' + term(1) + '<b class="algebra-symbol">=</b>' + sumBox + '</div>';
      }
      board.innerHTML = '<div class="algebra-equation"><div class="algebra-object"><span>W</span><div class="math-cells" style="--cols:2">' + wCells + '</div><small>2 × 2</small></div><b class="algebra-symbol">×</b><div class="algebra-object"><span>x</span><div class="math-cells" style="--cols:1">' + xCells + '</div><small>2 × 1</small></div><b class="algebra-symbol">=</b><div class="algebra-object"><span>Wx</span><div class="math-cells ' + (stage === 6 ? "result" : "") + '" style="--cols:1">' + outCells + '</div><small>2 × 1</small></div></div>' + strip;
    };
    stepWidget(extra, 7, i => {
      draw(i); return [
        { title: "1. Confira as dimensões antes de multiplicar.", formula: "W (2 × 2) × x (2 × 1) → dimensão interna n = 2 coincide; saída terá 2 × 1." },
        { title: "2. Linha j = 1, coluna i = 1: multiplique W₁₁ por x₁.", formula: "W₁₁ × x₁ = 0,5 × 1 = 0,5" },
        { title: "3. Linha j = 1, coluna i = 2: multiplique W₁₂ por x₂.", formula: "W₁₂ × x₂ = 0,5 × 2 = 1,0" },
        { title: "4. Some a linha j = 1 e grave na 1ª posição de Wx.", formula: "(Wx)₁ = 0,5 + 1,0 = 1,5" },
        { title: "5. Passe para a linha j = 2, coluna i = 1: multiplique W₂₁ por x₁.", formula: "W₂₁ × x₁ = (−1,0) × 1 = −1,0" },
        { title: "6. Linha j = 2, coluna i = 2: multiplique W₂₂ por x₂.", formula: "W₂₂ × x₂ = 0,5 × 2 = 1,0" },
        { title: "7. Some a linha j = 2 e conclua o vetor de saída Wx.", formula: "(Wx)₂ = −1,0 + 1,0 = 0,0   →   Wx = [1,5; 0,0]ᵀ" }
      ][i]
    }, null, 0);
  }
  function functionMachineAnim(root) {
    root.innerHTML = '<section class="lab"><div class="lab-header"><h3>Execução da máquina: f : ℝ → ℝ,  f(x) = 2x + 1</h3><span>Animação</span></div><p class="lab-description">Escolha um número real x no domínio ℝ (negativo, zero, decimal ou inteiro) e acompanhe sua transformação até a saída f(x) ∈ ℝ.</p><div class="lab-controls"><div class="control-grid">' + select("fmx", "Entrada x ∈ ℝ", [["-1", "x = −1 (negativo)"], ["0", "x = 0 (zero)"], ["0.5", "x = 0,5 (decimal)"], ["2", "x = 2 (inteiro positivo)"]], "2") + '</div></div><div class="algebra-board"></div><div class="lab-extra"></div></section>';
    const board = $(root, ".algebra-board"), extra = $(root, ".lab-extra"), controls = $(root, ".lab-controls");
    const read = () => { const x = Number($(root, "#fmx").value), dbl = 2 * x, out = dbl + 1; return { x, dbl, out } };
    const box = (stage, at, label, val) => '<div class="dot-term ' + (stage === at ? "is-active" : stage > at ? "is-done" : "is-pending") + '"><small>' + label + '</small><b>' + val + '</b></div>';
    const draw = stage => {
      const { x, dbl, out } = read(), xf = fmt(x, x % 1 ? 1 : 0), df = fmt(dbl, dbl % 1 ? 1 : 0), of = fmt(out, out % 1 ? 1 : 0);
      board.innerHTML = '<div class="dot-terms" style="border-top:0;margin-top:0;padding-top:0">' +
        box(stage, 0, "Domínio ℝ (entrada)", "x = " + xf) +
        '<b class="algebra-symbol">→</b>' +
        box(stage, 1, "Multiplica por 2", stage >= 1 ? "2 × (" + xf + ") = " + df : "2 × x") +
        '<b class="algebra-symbol">→</b>' +
        box(stage, 2, "Soma 1", stage >= 2 ? df + " + 1 = " + of : "+ 1") +
        '<b class="algebra-symbol">→</b>' +
        box(stage, 3, "Contradomínio ℝ (saída)", stage >= 3 ? "f(" + xf + ") = " + of : "f(x) = ?") +
        '</div>';
    };
    const steps = stepWidget(extra, 4, i => {
      draw(i); const { x, dbl, out } = read(), xf = fmt(x, x % 1 ? 1 : 0), df = fmt(dbl, dbl % 1 ? 1 : 0), of = fmt(out, out % 1 ? 1 : 0); return [
        { title: "1. Receba uma entrada x pertencente ao domínio dos números reais (ℝ).", formula: "x = " + xf + "  ∈  ℝ" },
        { title: "2. Aplique a primeira parte da regra (2x): dobre o valor recebido.", formula: "2 × (" + xf + ") = " + df },
        { title: "3. Aplique a segunda parte da regra (+ 1): some 1 ao resultado parcial.", formula: df + " + 1 = " + of },
        { title: "4. Entregue a saída única f(x), que também pertence ao contradomínio ℝ.", formula: "f(" + xf + ") = " + of + "  ∈  ℝ" }
      ][i]
    }, () => { $(root, "#fmx").value = "2" }, 0);
    controls.oninput = () => steps.restart();
  }
  function nonlinearAnim(root) {
    const intervals = [[-2, -1], [0, 1], [1, 2], [2, 3]];
    root.innerHTML = '<section class="lab"><div class="lab-header"><h3>Mesmo passo +1 na entrada, variações diferentes na saída: g(t) = t²</h3><span>Animação</span></div><p class="lab-description">A seta azul mostra sempre o mesmo avanço horizontal (Δt = +1). O segmento laranja mostra como a variação vertical (Δg) muda conforme a posição na parábola.</p><canvas data-height="225" role="img" aria-label="Gráfico da parábola g(t) = t ao quadrado comparando passos iguais na entrada"></canvas><div class="lab-extra"></div></section>';
    const c = $(root, "canvas"), extra = $(root, ".lab-extra"); let stage = 0;
    const draw = () => {
      const [t0, t1] = intervals[stage], y0 = t0 * t0, y1 = t1 * t1;
      canvasDraw(c, (ctx, w, h) => {
        const ax = plotAxes(ctx, w, h, -2.5, 3.5, -0.8, 9.8, "t", "g(t)");
        curve(ctx, ax, t => t * t, -2.4, 3.12, css("--accent"), 2.5);
        line(ctx, ax.X(t0), ax.Y(y0), ax.X(t1), ax.Y(y0), css("--blue"), 2.6);
        line(ctx, ax.X(t1), ax.Y(y0), ax.X(t1), ax.Y(y1), css("--orange"), 2.8);
        circle(ctx, ax.X(t0), ax.Y(y0), 5, css("--blue"), css("--paper"), 1.8);
        circle(ctx, ax.X(t1), ax.Y(y1), 5.5, css("--orange"), css("--paper"), 1.8);
        txt(ctx, "Δt = +1", (ax.X(t0) + ax.X(t1)) / 2, ax.Y(y0) + (y1 >= y0 ? 14 : -14), css("--blue"), 11, "center", 700);
        const dy = y1 - y0;
        txt(ctx, "Δg = " + (dy > 0 ? "+" + dy : String(dy)), ax.X(t1) + (t1 >= 2 ? -34 : 34), (ax.Y(y0) + ax.Y(y1)) / 2, css("--orange"), 11, "center", 700);
      });
    };
    stepWidget(extra, 4, i => {
      stage = i; draw();
      const [t0, t1] = intervals[i], y0 = t0 * t0, y1 = t1 * t1, dy = y1 - y0;
      return {
        title: "De t = " + t0 + " para t = " + t1 + " (passo fixo Δt = +1):",
        formula: "g(" + t0 + ") = " + y0 + "  →  g(" + t1 + ") = " + y1 + "   |   variação Δg = " + (dy > 0 ? "+" + dy : dy) + (dy < 0 ? " (desceu)" : " (subiu)")
      };
    }, null, 0);
    redrawOnResize(c, draw);
  }
  function compositionOrderAnim(root) {
    root.innerHTML = '<section class="lab"><div class="lab-header"><h3>De dentro para fora: g(f(x)) versus f(g(x)) para x = 2</h3><span>Animação</span></div><p class="lab-description">Acompanhe as duas esteiras com f(x) = 2x + 1 e g(t) = t² e veja por que a ordem das funções muda a saída.</p><div class="algebra-board"></div><div class="lab-extra"></div></section>';
    const board = $(root, ".algebra-board"), extra = $(root, ".lab-extra");
    const box = (cls, label, val) => '<div class="dot-term ' + cls + '"><small>' + label + '</small><b>' + val + '</b></div>';
    const draw = s => {
      const c1 = [s === 0 ? "is-active" : "is-done", s === 1 ? "is-active" : s > 1 ? "is-done" : "is-pending", s === 2 ? "is-active" : s > 2 ? "is-done" : "is-pending"];
      const c2 = [s >= 3 ? "is-done" : "is-pending", s === 3 ? "is-active" : s > 3 ? "is-done" : "is-pending", s === 4 ? "is-active" : "is-pending"];
      board.innerHTML =
        '<div class="dot-terms" style="border-top:0;margin-top:0;padding-top:0">' +
        box(c1[0], "Entrada x", "2") +
        '<b class="algebra-symbol">→</b>' +
        box(c1[1], "1º interna: f(x) = 2x + 1", s >= 1 ? "f(2) = 5" : "?") +
        '<b class="algebra-symbol">→</b>' +
        box(c1[2], "2º externa: g(t) = t²", s >= 2 ? "g(5) = 25" : "?") +
        '</div>' +
        '<div class="dot-terms">' +
        box(c2[0], "Mesma entrada x", "2") +
        '<b class="algebra-symbol">→</b>' +
        box(c2[1], "Ordem invertida · 1º g(x)", s >= 3 ? "g(2) = 4" : "?") +
        '<b class="algebra-symbol">→</b>' +
        box(c2[2], "2º f(u) = 2u + 1", s >= 4 ? "f(4) = 9  (≠ 25)" : "?") +
        '</div>';
    };
    stepWidget(extra, 5, i => {
      draw(i); return [
        { title: "1. Comece pela entrada x = 2 na composição (g ∘ f)(x) = g(f(x)).", formula: "x = 2   (resolvemos de dentro para fora: primeiro f, depois g)" },
        { title: "2. Calcule o parêntese interno: f transforma x = 2 no valor intermediário t = 5.", formula: "t = f(2) = 2 × 2 + 1 = 5" },
        { title: "3. Entregue t = 5 à função externa g para obter a saída de g(f(2)).", formula: "g(f(2)) = g(5) = 5² = 25" },
        { title: "4. Agora compare invertendo a ordem para f(g(2)): g roda primeiro.", formula: "u = g(2) = 2² = 4" },
        { title: "5. Entregue u = 4 para f: o resultado é 9, mostrando que g(f(2)) ≠ f(g(2)).", formula: "f(g(2)) = f(4) = 2 × 4 + 1 = 9   ≠   25" }
      ][i]
    }, null, 0);
  }
  function activationStepAnim(root) {
    root.innerHTML = '<section class="lab"><div class="lab-header"><h3>Mesma pré-ativação z nas quatro funções φ(z)</h3><span>Animação</span></div><p class="lab-description">Escolha um valor de z e percorra as quatro fórmulas para ver como cada ativação transforma o mesmo número.</p><div class="lab-controls"><div class="control-grid">' + select("asz", "Pré-ativação z", [["-2", "z = −2 (negativo mais forte)"], ["-0.5", "z = −0,5 (2º neurônio da rede-base)"], ["0", "z = 0 (ponto central)"], ["1.5", "z = 1,5 (1º neurônio da rede-base)"], ["2", "z = 2 (positivo)"]], "-0.5") + '</div></div><div class="algebra-board"></div><div class="lab-extra"></div></section>';
    const board = $(root, ".algebra-board"), extra = $(root, ".lab-extra"), controls = $(root, ".lab-controls");
    const box = (cls, label, val) => '<div class="dot-term ' + cls + '"><small>' + label + '</small><b>' + val + '</b></div>';
    const read = () => { const z = Number($(root, "#asz").value); return { z, zf: fmt(z, z % 1 ? 1 : 0), id: z, rl: relu(z), sg: sigmoid(z), th: Math.tanh(z) } };
    const draw = s => {
      const r = read();
      const st = k => s === k ? "is-active" : s > k ? "is-done" : "is-pending";
      board.innerHTML = '<div class="dot-terms" style="border-top:0;margin-top:0;padding-top:0">' +
        box(s === 0 ? "is-active" : "is-done", "Seta pré-ativação", "z = " + r.zf) +
        '<b class="algebra-symbol">→</b>' +
        box(st(1), "Identidade: z", s >= 1 ? r.zf : "?") +
        box(st(2), "ReLU: max(0, z)", s >= 2 ? fmt(r.rl, r.rl % 1 ? 1 : 0) : "?") +
        box(st(3), "Sigmoide: σ(z)", s >= 3 ? fmt(r.sg, 4) : "?") +
        box(st(4), "tanh(z)", s >= 4 ? fmt(r.th, 4) : "?") +
        '</div>';
    };
    const steps = stepWidget(extra, 5, i => {
      draw(i); const r = read(), ez = fmt(Math.exp(-r.z), 4), ep = fmt(Math.exp(r.z), 4); return [
        { title: "1. Receba a pré-ativação z que saiu do somador ∑.", formula: "z = " + r.zf },
        { title: "2. Identidade: devolve o próprio valor real sem alterar sinal nem escala.", formula: "φ(" + r.zf + ") = " + r.zf },
        { title: "3. ReLU: compara 0 e z e fica com o maior dos dois.", formula: "ReLU(" + r.zf + ") = max(0; " + r.zf + ") = " + fmt(r.rl, r.rl % 1 ? 1 : 0) },
        { title: "4. Sigmoide logística: comprime z para o intervalo (0, 1) usando e⁻ᶻ.", formula: "σ(" + r.zf + ") = 1 / (1 + e⁻(" + r.zf + ")) = 1 / (1 + " + ez + ") = " + fmt(r.sg, 4) },
        { title: "5. Tangente hiperbólica: comprime z para (−1, 1), mantendo o sinal em torno de 0.", formula: "tanh(" + r.zf + ") = (" + ep + " − " + ez + ") / (" + ep + " + " + ez + ") = " + fmt(r.th, 4) }
      ][i]
    }, () => { $(root, "#asz").value = "-0.5" }, 0);
    controls.oninput = () => steps.restart();
  }
  function layerMatrixAnim(root) {
    root.innerHTML = '<section class="lab"><div class="lab-header"><h3>Do grafo de conexões para a matriz W: exemplo 3 → 2</h3><span>Animação</span></div><p class="lab-description">Com 3 entradas (i = 1, 2, 3) e 2 neurônios de destino (j = 1, 2), veja como cada neurônio forma uma linha de W (2 × 3) e como wⱼᵢ localiza uma seta específica.</p><canvas data-height="178" role="img" aria-label="Grafo de uma camada densa com 3 entradas conectadas a 2 neurônios de destino sincronizado com a matriz W 2 por 3"></canvas><div class="algebra-board"></div><div class="lab-extra"></div></section>';
    const c = $(root, "canvas"), board = $(root, ".algebra-board"), extra = $(root, ".lab-extra"); let stage = 0;
    const edgeState = (j, i) => {
      if (stage === 1) return j === 0 ? "active" : "";
      if (stage === 2) return j === 0 ? (i === 1 ? "active" : "done") : "";
      if (stage === 3) return j === 1 ? "active" : "done";
      return stage === 4 ? "done" : "";
    };
    const draw = () => {
      canvasDraw(c, (ctx, w, h) => {
        const X0 = w * .20, X1 = w * .78, Y0 = [h * .22, h * .52, h * .82], Y1 = [h * .34, h * .70], r = Math.min(19, w * .048);
        const blue = css("--blue"), green = css("--accent"), grey = css("--muted"), paper = css("--paper"), light = css("--accent-light"), lineCol = css("--line");
        txt(ctx, "Origem i (n₀ = 3)", X0, 13, grey, 10.5, "center", 650);
        txt(ctx, "Destino j (n₁ = 2)", X1, 13, grey, 10.5, "center", 650);
        for (let j = 0; j < 2; j++)for (let i = 0; i < 3; i++) {
          const st = edgeState(j, i), col = st === "active" ? blue : st === "done" ? green : lineCol, lw = st === "active" ? 2.7 : st === "done" ? 1.7 : 1.1;
          line(ctx, X0 + r, Y0[i], X1 - r, Y1[j], col, lw);
          if (stage === 2 && j === 0 && i === 1) txt(ctx, "w₁₂ (destino 1, origem 2)", (X0 + X1) / 2, Y0[1] - 17, blue, 11, "center", 700);
        }
        for (let i = 0; i < 3; i++) {
          const hi = stage === 1 || stage === 3 || stage === 4 || (stage === 2 && i === 1);
          circle(ctx, X0, Y0[i], r, paper, hi ? blue : lineCol, hi ? 2 : 1.3);
          txt(ctx, "x" + (i + 1), X0, Y0[i], blue, 12, "center", 650);
        }
        for (let j = 0; j < 2; j++) {
          const active = (stage === 1 && j === 0) || (stage === 2 && j === 0) || (stage === 3 && j === 1), done = (stage >= 3 && j === 0) || stage === 4;
          circle(ctx, X1, Y1[j], r + 2, active || done ? light : paper, active ? blue : done ? green : lineCol, active ? 2.5 : 1.8);
          txt(ctx, "j = " + (j + 1), X1, Y1[j] - 5, active ? blue : green, 10.5, "center", 700);
          txt(ctx, "+ b" + (j + 1), X1, Y1[j] + 8, grey, 9.5, "center", 600);
        }
      });
      const wCells = [0, 1].map(j => [0, 1, 2].map(i => {
        const st = edgeState(j, i), cls = st === "active" ? "cell-active" : st === "done" ? "cell-done" : (stage >= 1 && stage <= 3 && (stage <= 2 ? j === 1 : j === 0) && st === "" ? "cell-dim" : "");
        return '<i class="' + cls + '">w<sub>' + (j + 1) + (i + 1) + '</sub></i>';
      }).join("")).join("");
      const xCells = [0, 1, 2].map(i => '<i class="' + (stage === 2 ? (i === 1 ? "cell-active" : "cell-dim") : stage >= 1 ? "cell-done" : "") + '">x<sub>' + (i + 1) + '</sub></i>').join("");
      const bCells = [0, 1].map(j => '<i class="' + ((stage === 1 && j === 0) || (stage === 3 && j === 1) ? "cell-active" : (stage >= 2 && j === 0) || stage === 4 ? "cell-done" : "") + '">b<sub>' + (j + 1) + '</sub></i>').join("");
      const zCells = [0, 1].map(j => '<i class="' + ((stage === 1 && j === 0) || (stage === 3 && j === 1) ? "cell-active" : (stage >= 2 && j === 0) || stage === 4 ? "cell-done" : "") + '">' + (stage === 0 ? "?" : j === 0 || stage >= 3 ? "z<sub>" + (j + 1) + "</sub>" : "?") + '</i>').join("");
      board.innerHTML = '<div class="algebra-equation"><div class="algebra-object"><span>W (linhas = destino j)</span><div class="math-cells" style="--cols:3">' + wCells + '</div><small>2 × 3 (6 pesos)</small></div><b class="algebra-symbol">×</b><div class="algebra-object"><span>x</span><div class="math-cells" style="--cols:1">' + xCells + '</div><small>3 × 1</small></div><b class="algebra-symbol">+</b><div class="algebra-object"><span>b</span><div class="math-cells" style="--cols:1">' + bCells + '</div><small>2 × 1 (2 vieses)</small></div><b class="algebra-symbol">=</b><div class="algebra-object"><span>z</span><div class="math-cells ' + (stage === 4 ? "result" : "") + '" style="--cols:1">' + zCells + '</div><small>2 × 1</small></div></div>';
    };
    stepWidget(extra, 5, i => {
      stage = i; draw(); return [
        { title: "1. Conte origens e destinos para definir o formato de W.", formula: "3 entradas (colunas) → 2 neurônios (linhas):  W tem dimensão 2 × 3." },
        { title: "2. Neurônio de destino j = 1: suas 3 conexões formam a 1ª linha de W.", formula: "z₁ = w₁₁x₁ + w₁₂x₂ + w₁₃x₃ + b₁   (Linha 1 de W · x + b₁)" },
        { title: "3. Leitura do índice wⱼᵢ: linha j = destino, coluna i = origem.", formula: "w₁₂ fica na linha 1, coluna 2 → conecta a entrada x₂ ao neurônio j = 1." },
        { title: "4. Neurônio de destino j = 2: suas 3 conexões formam a 2ª linha de W.", formula: "z₂ = w₂₁x₁ + w₂₂x₂ + w₂₃x₃ + b₂   (Linha 2 de W · x + b₂)" },
        { title: "5. Camada completa em uma única expressão matricial (8 parâmetros).", formula: "z = Wx + b  (6 pesos + 2 vieses = 2 × (3 + 1) = 8 parâmetros)" }
      ][i]
    }, null, 0);
    redrawOnResize(c, draw);
  }
  function forwardLayer1Anim(root) {
    root.innerHTML = '<section class="lab"><div class="lab-header"><h3>Camada (1): acompanhando z₁⁽¹⁾, z₂⁽¹⁾, a₁⁽¹⁾ e a₂⁽¹⁾</h3><span>Animação</span></div><p class="lab-description">Veja como cada linha de W⁽¹⁾ e cada viés b⁽¹⁾ constroem z⁽¹⁾ e como a ReLU transforma z⁽¹⁾ em a⁽¹⁾.</p><div class="algebra-board"></div><div class="lab-extra"></div></section>';
    const board = $(root, ".algebra-board"), extra = $(root, ".lab-extra");
    const draw = s => {
      const r1 = s === 1 ? "cell-active" : s > 1 ? "cell-done" : "", r2 = s === 2 ? "cell-active" : s > 2 ? "cell-done" : s === 1 ? "cell-dim" : "";
      const wHtml = '<i class="' + r1 + '">0,5</i><i class="' + r1 + '">0,5</i><i class="' + r2 + '">−1,0</i><i class="' + r2 + '">0,5</i>';
      const xCls = s === 1 || s === 2 ? "cell-active" : s > 2 ? "cell-done" : "";
      const bHtml = '<i class="' + r1 + '">0,0</i><i class="' + r2 + '">−0,5</i>';
      const z1Cls = s === 1 ? "cell-active" : s >= 2 ? "cell-done" : "", z2Cls = s === 2 ? "cell-active" : s >= 3 ? "cell-done" : "";
      const a1Cls = s === 3 ? "cell-active" : s === 4 ? "cell-done" : "", a2Cls = s === 4 ? "cell-active" : "";
      board.innerHTML = '<div class="algebra-equation">' +
        '<div class="algebra-object"><span>W⁽¹⁾</span><div class="math-cells" style="--cols:2">' + wHtml + '</div><small>linhas j=1, 2</small></div>' +
        '<b class="algebra-symbol">×</b>' +
        '<div class="algebra-object"><span>a⁽⁰⁾ = x</span><div class="math-cells" style="--cols:1"><i class="' + xCls + '">1</i><i class="' + xCls + '">2</i></div><small>2 × 1</small></div>' +
        '<b class="algebra-symbol">+</b>' +
        '<div class="algebra-object"><span>b⁽¹⁾</span><div class="math-cells" style="--cols:1">' + bHtml + '</div><small>2 × 1</small></div>' +
        '<b class="algebra-symbol">=</b>' +
        '<div class="algebra-object"><span>z⁽¹⁾</span><div class="math-cells" style="--cols:1"><i class="' + z1Cls + '">' + (s >= 1 ? "z₁⁽¹⁾ = 1,5" : "z₁⁽¹⁾ = ?") + '</i><i class="' + z2Cls + '">' + (s >= 2 ? "z₂⁽¹⁾ = −0,5" : "z₂⁽¹⁾ = ?") + '</i></div><small>pré-ativação</small></div>' +
        '<b class="algebra-symbol">→</b>' +
        '<div class="algebra-object"><span>a⁽¹⁾ = ReLU(z⁽¹⁾)</span><div class="math-cells ' + (s === 4 ? "result" : "") + '" style="--cols:1"><i class="' + a1Cls + '">' + (s >= 3 ? "a₁⁽¹⁾ = 1,5" : "a₁⁽¹⁾ = ?") + '</i><i class="' + a2Cls + '">' + (s >= 4 ? "a₂⁽¹⁾ = 0,0" : "a₂⁽¹⁾ = ?") + '</i></div><small>saída da camada 1</small></div>' +
        '</div>';
    };
    stepWidget(extra, 5, i => {
      draw(i); return [
        { title: "1. Entregue a entrada a⁽⁰⁾ = x para a Camada (1).", formula: "a⁽⁰⁾ = x = [1; 2]ᵀ" },
        { title: "2. Calcule z₁⁽¹⁾ (camada 1, neurônio 1) usando a 1ª linha de W⁽¹⁾ e b₁⁽¹⁾.", formula: "z₁⁽¹⁾ = 0,5 × 1 + 0,5 × 2 + 0,0 = 1,5" },
        { title: "3. Calcule z₂⁽¹⁾ (camada 1, neurônio 2) usando a 2ª linha de W⁽¹⁾ e b₂⁽¹⁾.", formula: "z₂⁽¹⁾ = (−1,0) × 1 + 0,5 × 2 + (−0,5) = −0,5" },
        { title: "4. Aplique ReLU ao 1º neurônio: z₁⁽¹⁾ = 1,5 é positivo e permanece 1,5.", formula: "a₁⁽¹⁾ = ReLU(z₁⁽¹⁾) = max(0; 1,5) = 1,5" },
        { title: "5. Aplique ReLU ao 2º neurônio: z₂⁽¹⁾ = −0,5 é negativo e torna-se 0.", formula: "a₂⁽¹⁾ = ReLU(z₂⁽¹⁾) = max(0; −0,5) = 0,0   →   a⁽¹⁾ = [1,5; 0,0]ᵀ" }
      ][i]
    }, null, 0);
  }


  function forwardNotationAnim(root) {
    root.innerHTML =
      '<section class="lab">' +
      '<div class="lab-header"><h3>Mapa dos índices na propagação direta</h3><span>Animação</span></div>' +
      '<p class="lab-description">A rede 2→2→1 permanece visível. Cada passo sincroniza equação, sinapses (W), pré-ativação (z) e ativação (a).</p>' +
      '<div class="algebra-board"></div>' +
      '<div class="lab-extra"></div>' +
      '</section>';

    const board = $(root, ".algebra-board");
    const extra = $(root, ".lab-extra");

    // Layout 2 -> 2 -> 1 alinhado às fórmulas
    const L0 = [{ id: "x1", label: "x₁", y: 58 }, { id: "x2", label: "x₂", y: 126 }];
    const L1 = [{ id: "a1", label: "a₁", y: 58 }, { id: "a2", label: "a₂", y: 126 }];
    const L2 = [{ id: "y", label: "ŷ", y: 92 }];
    const X0 = 88, X1 = 330, X2 = 580;

    // Rótulo de estado na barra superior: z e a pertencem ao mesmo neurônio
    const pill = (title, sub, state) =>
      '<div class="algebra-object cell-' + state + '" style="min-width:86px">' +
      '<div class="math-cells" style="--cols:1"><i class="cell-' + state + '">' + title + '</i></div>' +
      '<small style="display:block;text-align:center;opacity:.75">' + sub + '</small>' +
      '</div>';

    // Nó com "divisão interna": borda/anel = z (soma + viés), núcleo = a (pós-ativação)
    const neuronSvg = (cx, cy, r, label, zState, aState, showBias) => {
      const zStroke = zState === "active" ? "var(--accent)" : zState === "done" ? "var(--muted)" : "var(--line)";
      const aFill = aState === "active" ? "var(--accent)" : aState === "done" ? "var(--blue)" : "var(--paper)";
      const aOp = aState === "dim" ? "0.22" : "1";
      const textCol = aState === "active" || aState === "done" ? "#fff" : "var(--ink, #111)";
      const pulse = zState === "active" || aState === "active" ? ' stroke-width="3.2"' : ' stroke-width="1.8"';

      return (
        '<g>' +
        // Anel externo = pré-ativação z (recebe W·a + b)
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 5) + '" fill="none" stroke="' + zStroke + '" stroke-dasharray="' + (zState === "active" ? "6 3" : "none") + '"' + pulse + ' opacity="' + (zState === "dim" ? ".3" : "1") + '"/>' +
        // Núcleo interno = ativação a = φ(z)
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + aFill + '" stroke="var(--line)" stroke-width="1.2" opacity="' + aOp + '"/>' +
        '<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="12" font-weight="600" fill="' + textCol + '">' + label + '</text>' +
        (showBias
          ? '<text x="' + cx + '" y="' + (cy - r - 10) + '" text-anchor="middle" font-size="10" fill="var(--accent)">+b</text>'
          : '') +
        '</g>'
      );
    };

    // Aresta sináptica com destaque por camada e por neurônio alvo (j)
    const edgeSvg = (x1, y1, x2, y2, mode, weightLabel) => {
      const stroke = mode === "active" ? "var(--accent)" : mode === "done" ? "var(--muted)" : "var(--line)";
      const width = mode === "active" ? "3" : mode === "done" ? "1.8" : "1.2";
      const op = mode === "active" ? "1" : mode === "done" ? "0.55" : "0.22";
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;

      return (
        '<g opacity="' + op + '">' +
        '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + stroke + '" stroke-width="' + width + '"/>' +
        (mode === "active"
          ? '<circle cx="' + mx + '" cy="' + my + '" r="4" fill="var(--accent)"/>' +
          '<text x="' + mx + '" y="' + (my - 7) + '" text-anchor="middle" font-size="10" font-weight="700" fill="var(--accent)">' + weightLabel + '</text>'
          : '') +
        '</g>'
      );
    };

    const stateOf = (step, target) => step === target ? "active" : step > target ? "done" : "dim";

    const draw = (s) => {
      // Passos:
      // 0: entrada a^(0) = x
      // 1: pré-ativação z^(1) (sinapses W^(1) + anel z + viés b^(1))
      // 2: ativação a^(1) = φ^(1)(z^(1)) (núcleo aceso)
      // 3: pré-ativação z^(2) (sinapses W^(2) + anel z + viés b^(2))
      // 4: saída a^(2) = ŷ = σ(z^(2)) (núcleo final aceso)

      const edges1 = [];
      L0.forEach((src, i) => {
        L1.forEach((dst, j) => {
          const mode = s === 1 ? "active" : s > 1 ? "done" : "dim";
          edges1.push(edgeSvg(X0 + 25, src.y, X1 - 25, dst.y, mode, "w" + (j + 1) + (i + 1) + "⁽¹⁾"));
        });
      });

      const edges2 = L1.map((src, i) => {
        const mode = s === 3 ? "active" : s > 3 ? "done" : "dim";
        return edgeSvg(X1 + 25, src.y, X2 - 25, L2[0].y, mode, "w" + (i + 1) + "⁽²⁾");
      });

      const l0Nodes = L0.map(n => neuronSvg(X0, n.y, 20, n.label, "done", stateOf(s, 0) === "dim" ? "done" : stateOf(s, 0), false)).join("");
      const l1Nodes = L1.map(n => neuronSvg(X1, n.y, 20, n.label, stateOf(s, 1), s >= 2 ? (s === 2 ? "active" : "done") : "dim", s === 1)).join("");
      const l2Nodes = neuronSvg(X2, L2[0].y, 22, L2[0].label, stateOf(s, 3), s >= 4 ? "active" : "dim", s === 3);

      const network =
        '<svg class="forward-network-map" viewBox="0 0 700 185" role="img" aria-label="Rede 2 para 2 para 1 sincronizada com o passo atual" style="width:100%;height:auto;margin-top:16px;border-top:1px solid var(--line);padding-top:12px">' +
        edges1.join("") +
        edges2.join("") +
        l0Nodes +
        l1Nodes +
        l2Nodes +
        '<text x="' + X0 + '" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="' + (s === 0 ? "var(--accent)" : "var(--muted)") + '">a⁽⁰⁾ = x</text>' +
        '<text x="' + X1 + '" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="' + (s === 1 || s === 2 ? "var(--accent)" : "var(--muted)") + '">camada 1 (z⁽¹⁾ → a⁽¹⁾)</text>' +
        '<text x="' + X2 + '" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="' + (s === 3 || s === 4 ? "var(--accent)" : "var(--muted)") + '">saída (z⁽²⁾ → ŷ)</text>' +
        '<text x="' + ((X0 + X1) / 2) + '" y="174" text-anchor="middle" font-size="11" fill="var(--muted)">W⁽¹⁾ (2×2)</text>' +
        '<text x="' + ((X1 + X2) / 2) + '" y="174" text-anchor="middle" font-size="11" fill="var(--muted)">W⁽²⁾ (1×2)</text>' +
        '</svg>';

      // Barra de equação sincronizada com os mesmos 5 estados (0..4)
      const bar =
        '<div class="algebra-equation" style="align-items:center;gap:8px;flex-wrap:wrap">' +
        pill("a⁽⁰⁾", "entrada", stateOf(s, 0)) +
        '<b class="algebra-symbol">→ W⁽¹⁾,+b⁽¹⁾</b>' +
        pill("z⁽¹⁾", "anel", stateOf(s, 1)) +
        '<b class="algebra-symbol">→ φ⁽¹⁾</b>' +
        pill("a⁽¹⁾", "núcleo", stateOf(s, 2)) +
        '<b class="algebra-symbol">→ W⁽²⁾,+b⁽²⁾</b>' +
        pill("z⁽²⁾", "anel", stateOf(s, 3)) +
        '<b class="algebra-symbol">→ σ</b>' +
        pill("a⁽²⁾ = ŷ", "saída", stateOf(s, 4)) +
        '</div>';

      // Resumo sincronizado: cada passo tem seu próprio indicador
      const terms = [
        ["passo 1", "a⁽⁰⁾"],
        ["passo 2", "z⁽¹⁾"],
        ["passo 3", "a⁽¹⁾"],
        ["passo 4", "z⁽²⁾"],
        ["passo 5", "a⁽²⁾"]
      ].map((t, idx) =>
        '<div class="dot-term cell-' + stateOf(s, idx) + '"><small>' + t[0] + '</small><b>' + t[1] + '</b></div>'
      ).join("");

      board.innerHTML = bar + network + '<div class="dot-terms">' + terms + '</div>';
    };

    const steps = stepWidget(extra, 5, (i) => {
      draw(i);
      return [
        { title: "1. Entrada na camada 0", formula: "a⁽⁰⁾ = x = [x₁, x₂]ᵀ" },
        { title: "2. Sinapses e pré-ativação da camada 1", formula: "zⱼ⁽¹⁾ = ∑ᵢ wⱼᵢ⁽¹⁾ aᵢ⁽⁰⁾ + bⱼ⁽¹⁾   (anel externo + viés)" },
        { title: "3. Ativação interna da camada 1", formula: "aⱼ⁽¹⁾ = φ⁽¹⁾(zⱼ⁽¹⁾)   (núcleo do neurônio)" },
        { title: "4. Sinapses e pré-ativação da saída", formula: "z⁽²⁾ = ∑ⱼ wⱼ⁽²⁾ aⱼ⁽¹⁾ + b⁽²⁾" },
        { title: "5. Predição final", formula: "a⁽²⁾ = ŷ = σ(z⁽²⁾)" }
      ][i];
    }, null, 0);

    redrawOnResize($(root, ".algebra-board"), () => draw(steps?.step || 0));
  }


  function forwardLayer2Anim(root) {
    root.innerHTML = '<section class="lab"><div class="lab-header"><h3>Da Camada (1) para a Camada (2): de a⁽¹⁾ até z⁽²⁾ e ŷ</h3><span>Animação</span></div><p class="lab-description">Acompanhe a passagem de bastão entre camadas: a⁽¹⁾ entra em W⁽²⁾a⁽¹⁾ + b⁽²⁾ para formar z⁽²⁾ e depois ŷ = σ(z⁽²⁾).</p><div class="algebra-board"></div><div class="lab-extra"></div></section>';
    const board = $(root, ".algebra-board"), extra = $(root, ".lab-extra");
    const box = (cls, label, val) => '<div class="dot-term ' + cls + '"><small>' + label + '</small><b>' + val + '</b></div>';
    const draw = s => {
      const w1 = s === 1 ? "cell-active" : s > 1 ? "cell-done" : "", w2 = s === 2 ? "cell-active" : s > 2 ? "cell-done" : "";
      const bCls = s === 3 ? "cell-active" : s > 3 ? "cell-done" : "";
      const zCls = s === 3 ? "cell-active" : s > 3 ? "cell-done" : "";
      const yCls = s === 4 ? "cell-active" : "";
      board.innerHTML = '<div class="algebra-equation">' +
        '<div class="algebra-object"><span>W⁽²⁾</span><div class="math-cells" style="--cols:2"><i class="' + w1 + '">0,8</i><i class="' + w2 + '">−0,4</i></div><small>1 × 2</small></div>' +
        '<b class="algebra-symbol">×</b>' +
        '<div class="algebra-object"><span>a⁽¹⁾ (da camada 1)</span><div class="math-cells" style="--cols:1"><i class="' + (s === 0 ? "cell-active" : w1) + '">a₁⁽¹⁾ = 1,5</i><i class="' + (s === 0 ? "cell-active" : w2) + '">a₂⁽¹⁾ = 0,0</i></div><small>2 × 1</small></div>' +
        '<b class="algebra-symbol">+</b>' +
        '<div class="algebra-object"><span>b⁽²⁾</span><div class="math-cells" style="--cols:1"><i class="' + bCls + '">−0,2</i></div><small>1 × 1</small></div>' +
        '<b class="algebra-symbol">=</b>' +
        '<div class="algebra-object"><span>z⁽²⁾</span><div class="math-cells" style="--cols:1"><i class="' + zCls + '">' + (s >= 3 ? "z⁽²⁾ = 1,0" : "z⁽²⁾ = ?") + '</i></div><small>logit (1 × 1)</small></div>' +
        '<b class="algebra-symbol">→</b>' +
        '<div class="algebra-object"><span>ŷ = σ(z⁽²⁾)</span><div class="math-cells ' + (s === 4 ? "result" : "") + '" style="--cols:1"><i class="' + yCls + '">' + (s >= 4 ? "0,7311" : "?") + '</i></div><small>predição</small></div>' +
        '</div>' +
        '<div class="dot-terms">' +
        box("is-done", "Camada (0)", "x = (1; 2)ᵀ") + '<b class="algebra-symbol">→</b>' +
        box("is-done", "z⁽¹⁾", "(1,5; −0,5)ᵀ") + '<b class="algebra-symbol">→</b>' +
        box(s === 0 ? "is-active" : "is-done", "a⁽¹⁾", "(1,5; 0,0)ᵀ") + '<b class="algebra-symbol">→</b>' +
        box(s >= 1 && s <= 3 ? "is-active" : s > 3 ? "is-done" : "is-pending", "z⁽²⁾", s >= 3 ? "1,0" : "?") + '<b class="algebra-symbol">→</b>' +
        box(s === 4 ? "is-done" : "is-pending", "ŷ = a⁽²⁾", s >= 4 ? "0,7311" : "?") +
        '</div>';
    };
    stepWidget(extra, 5, i => {
      draw(i); return [
        { title: "1. Passagem de bastão: a⁽¹⁾ (e não z⁽¹⁾!) torna-se a entrada da Camada (2).", formula: "a⁽¹⁾ = [a₁⁽¹⁾; a₂⁽¹⁾]ᵀ = [1,5; 0,0]ᵀ" },
        { title: "2. Multiplique o 1º peso de saída w₁₁⁽²⁾ pela ativação a₁⁽¹⁾.", formula: "w₁₁⁽²⁾ × a₁⁽¹⁾ = 0,8 × 1,5 = 1,2" },
        { title: "3. Multiplique o 2º peso de saída w₁₂⁽²⁾ pela ativação a₂⁽¹⁾ (que foi zerada).", formula: "w₁₂⁽²⁾ × a₂⁽¹⁾ = (−0,4) × 0,0 = 0,0" },
        { title: "4. Some as parcelas com o viés b⁽²⁾ para formar a pré-ativação z⁽²⁾.", formula: "z⁽²⁾ = 1,2 + 0,0 + (−0,2) = 1,0" },
        { title: "5. Aplique a sigmoide σ sobre z⁽²⁾ para obter a predição final ŷ.", formula: "ŷ = a⁽²⁾ = σ(1,0) = 1 / (1 + e⁻¹) ≈ 0,7310585786" }
      ][i]
    }, null, 0);
  }
  function softmaxStepAnim(root) {
    root.innerHTML = '<section class="lab"><div class="lab-header"><h3>Execução da Softmax: de C = 3 logits até pₖ e argmax</h3><span>Animação</span></div><p class="lab-description">Acompanhe como os três logits viram exponenciais positivas e depois frações que somam 1 (teste também o caso deslocado +1000 para ver a versão numericamente estável em ação).</p><div class="lab-controls"><div class="control-grid">' + select("smex", "Vetor de logits z", [["base", "z = (2; 1; 0) — exemplo do texto"], ["huge", "z = (1002; 1001; 1000) — teste de estabilidade (+1000)"], ["close", "z = (1; 1; 0) — empate entre classes 1 e 2"]], "base") + '</div></div><div class="algebra-board"></div><div class="lab-extra"></div></section>';
    const board = $(root, ".algebra-board"), extra = $(root, ".lab-extra"), controls = $(root, ".lab-controls");
    const presets = { base: [2, 1, 0], huge: [1002, 1001, 1000], close: [1, 1, 0] };
    const read = () => { const z = presets[$(root, "#smex").value] || presets.base, sm = normalizedExp(z); return { z, ...sm } };
    const draw = s => {
      const r = read();
      const zCells = r.z.map(v => '<i class="' + (s === 0 ? "cell-active" : "cell-done") + '">' + fmt(v, 0) + '</i>').join("");
      const shCells = r.z.map(v => '<i class="' + (s === 1 ? "cell-active" : s > 1 ? "cell-done" : "") + '">' + (s >= 1 ? fmt(v - r.m, 0) : "?") + '</i>').join("");
      const exCells = r.exp.map(v => '<i class="' + (s === 2 ? "cell-active" : s > 2 ? "cell-done" : "") + '">' + (s >= 2 ? fmt(v, 4) : "?") + '</i>').join("");
      const pCells = r.p.map((v, i) => '<i class="' + (s === 3 ? "cell-active" : s === 4 ? (i === r.classIndex ? "cell-active" : "cell-done") : "") + '">' + (s >= 3 ? fmt(v, 4) : "?") + '</i>').join("");
      board.innerHTML = '<div class="algebra-equation">' +
        '<div class="algebra-object"><span>Logits z</span><div class="math-cells" style="--cols:1">' + zCells + '</div><small>3 × 1</small></div>' +
        '<b class="algebra-symbol">→</b>' +
        '<div class="algebra-object"><span>z − m (m=' + fmt(r.m, 0) + ')</span><div class="math-cells" style="--cols:1">' + shCells + '</div><small>estável</small></div>' +
        '<b class="algebra-symbol">→</b>' +
        '<div class="algebra-object"><span>exp(z − m)</span><div class="math-cells" style="--cols:1">' + exCells + '</div><small>soma S = ' + (s >= 2 ? fmt(r.sum, 4) : "?") + '</small></div>' +
        '<b class="algebra-symbol">→</b>' +
        '<div class="algebra-object"><span>Softmax p</span><div class="math-cells ' + (s >= 3 ? "result" : "") + '" style="--cols:1">' + pCells + '</div><small>∑ pₖ = ' + (s >= 3 ? "1,0000" : "?") + '</small></div>' +
        '</div>' + (s === 4 ? '<p class="lab-description"><strong>Decisão argmax:</strong> o maior escore está no índice k = ' + (r.classIndex + 1) + ' (' + fmt(r.p[r.classIndex] * 100, 2) + '%) → <strong>ĉ = Classe ' + (r.classIndex + 1) + '</strong>.</p>' : '');
    };
    const steps = stepWidget(extra, 5, i => {
      draw(i); const r = read(); return [
        { title: "1. Receba os C = 3 logits brutos da camada de saída.", formula: "z = (" + r.z.map(v => fmt(v, 0)).join("; ") + ")ᵀ" },
        { title: "2. Subtraia o maior logit m = max(z) para evitar estouro numérico.", formula: "m = " + fmt(r.m, 0) + "   →   z − m = (" + r.z.map(v => fmt(v - r.m, 0)).join("; ") + ")ᵀ" },
        { title: "3. Aplique a exponencial a cada componente e some o denominador S.", formula: "exp(z − m) = (" + r.exp.map(v => fmt(v, 4)).join("; ") + ")ᵀ   |   S = " + fmt(r.sum, 4) },
        { title: "4. Divida cada exponencial por S para obter probabilidades que somam 1.", formula: "p = (" + r.p.map(v => fmt(v, 4)).join("; ") + ")ᵀ   |   p₁ + p₂ + p₃ = 1,0000" },
        { title: "5. Aplique ĉ = argmax pₖ para identificar o índice da classe vencedora.", formula: "maior valor = " + fmt(r.p[r.classIndex], 4) + " na posição k = " + (r.classIndex + 1) + "   →   ĉ = Classe " + (r.classIndex + 1) }
      ][i]
    }, () => { $(root, "#smex").value = "base" }, 0);
    controls.oninput = () => steps.restart();
  }
  function bceSwitchAnim(root) {
    root.innerHTML = '<section class="lab"><div class="lab-header"><h3>Interruptores da BCE: ℒ = −y ln(ŷ) − (1 − y) ln(1 − ŷ)</h3><span>Animação</span></div><p class="lab-description">Escolha o alvo real y ∈ {0, 1} e a predição ŷ da rede para ver qual metade da fórmula permanece ativa e qual zera.</p><div class="lab-controls"><div class="control-grid">' + select("bcey", "Alvo real y", [["1", "y = 1 (pertence à classe 1)"], ["0", "y = 0 (pertence à classe 0)"]], "1") + select("bcep", "Predição ŷ = σ(z)", [["0.7310585786", "ŷ ≈ 0,7311 (nossa rede-base com z = 1)"], ["0.95", "ŷ = 0,95 (alta confiança em 1)"], ["0.50", "ŷ = 0,50 (indeciso: 50% / 50%)"], ["0.10", "ŷ = 0,10 (baixa probabilidade em 1)"]], "0.7310585786") + '</div></div><div class="algebra-board"></div><div class="lab-extra"></div></section>';
    const board = $(root, ".algebra-board"), extra = $(root, ".lab-extra"), controls = $(root, ".lab-controls");
    const box = (cls, label, val) => '<div class="dot-term ' + cls + '"><small>' + label + '</small><b>' + val + '</b></div>';
    const read = () => { const y = Number($(root, "#bcey").value), p = Number($(root, "#bcep").value), pTrue = y === 1 ? p : 1 - p, loss = -Math.log(pTrue); return { y, p, pTrue, loss } };
    const draw = s => {
      const r = read(), t1On = r.y === 1;
      const c1 = s === 0 ? "is-pending" : t1On ? (s >= 2 ? "is-done" : "is-active") : "is-pending";
      const c2 = s === 0 ? "is-pending" : !t1On ? (s >= 2 ? "is-done" : "is-active") : "is-pending";
      board.innerHTML = '<div class="dot-terms" style="border-top:0;margin-top:0;padding-top:0">' +
        box(s === 0 ? "is-active" : "is-done", "Dados do exemplo", "y = " + r.y + " · ŷ = " + fmt(r.p, 4)) +
        '<b class="algebra-symbol">→</b>' +
        box(c1, "1º termo: −y · ln(ŷ)", s >= 1 ? (t1On ? "−1 · ln(" + fmt(r.p, 4) + ") (ATIVO)" : "0 · ln(" + fmt(r.p, 4) + ") = 0") : "−y ln(ŷ)") +
        '<b class="algebra-symbol">+</b>' +
        box(c2, "2º termo: −(1−y) · ln(1−ŷ)", s >= 1 ? (!t1On ? "−1 · ln(" + fmt(1 - r.p, 4) + ") (ATIVO)" : "0 · ln(" + fmt(1 - r.p, 4) + ") = 0") : "−(1−y) ln(1−ŷ)") +
        '</div>' +
        '<div class="dot-terms">' +
        box(s === 2 ? "is-active" : s > 2 ? "is-done" : "is-pending", "Prob. dada ao alvo certo", "p(alvo) = " + fmt(r.pTrue, 4)) +
        '<b class="algebra-symbol">→</b>' +
        box(s === 3 ? "is-done" : "is-pending", "Perda final ℒ_BCE", s >= 3 ? "−ln(" + fmt(r.pTrue, 4) + ") = " + fmt(r.loss, 4) : "?") +
        '</div>';
    };
    const steps = stepWidget(extra, 4, i => {
      draw(i); const r = read(); return [
        { title: "1. Leia o alvo verdadeiro y e a predição probabilística ŷ.", formula: "y = " + r.y + "   |   ŷ = " + fmt(r.p, 4) + "   (e 1 − ŷ = " + fmt(1 - r.p, 4) + ")" },
        { title: "2. Avalie os interruptores y e (1 − y): um vale 1 e o outro zera.", formula: r.y === 1 ? "y = 1 liga o 1º termo; (1 − y) = 0 anula o 2º termo." : "y = 0 anula o 1º termo; (1 − y) = 1 liga o 2º termo." },
        { title: "3. Identifique a probabilidade atribuída pelo modelo à classe verdadeira.", formula: r.y === 1 ? "Classe correta é 1  →  usamos ŷ = " + fmt(r.pTrue, 4) : "Classe correta é 0  →  usamos 1 − ŷ = " + fmt(r.pTrue, 4) },
        { title: "4. Aplique −ln(·) para obter a penalidade contínua ℒ_BCE.", formula: "ℒ_BCE = −ln(" + fmt(r.pTrue, 4) + ") = " + fmt(r.loss, 4) }
      ][i]
    }, () => { $(root, "#bcey").value = "1"; $(root, "#bcep").value = "0.7310585786" }, 0);
    controls.oninput = () => steps.restart();
  }
  function derivativeLimitAnim(root) {
    root.innerHTML = '<section class="lab"><div class="lab-header"><h3>Passo a passo: por que a derivada de x² é 2x?</h3><span>Animação</span></div><p class="lab-description">Acompanhe tanto a simplificação algébrica quanto os valores numéricos em x = 2 conforme o passo h encolhe até quase zero.</p><div class="lab-controls"><div class="control-grid">' + select("dlx", "Ponto x avaliado", [["-2", "x = −2 (ramo decrescente)"], ["0", "x = 0 (fundo da parábola)"], ["2", "x = 2 (exemplo do texto)"], ["3", "x = 3 (subida mais íngreme)"]], "2") + '</div></div><div class="algebra-board"></div><div class="lab-extra"></div></section>';
    const board = $(root, ".algebra-board"), extra = $(root, ".lab-extra"), controls = $(root, ".lab-controls");
    const box = (cls, label, val) => '<div class="dot-term ' + cls + '"><small>' + label + '</small><b>' + val + '</b></div>';
    const read = () => { const x = Number($(root, "#dlx").value); return { x, fx: x * x, d: 2 * x } };
    const draw = s => {
      const { x, fx, d } = read(), h = .1, fxh = (x + h) * (x + h), df = fxh - fx, sec = df / h;
      const st = k => s === k ? "is-active" : s > k ? "is-done" : "is-pending";
      board.innerHTML = '<div class="dot-terms" style="border-top:0;margin-top:0;padding-top:0">' +
        box(s === 0 ? "is-active" : "is-done", "1. Dois pontos", "f(x) = x² · f(x+h) = (x+h)²") +
        '<b class="algebra-symbol">→</b>' +
        box(st(1), "2. Expanda (x + h)²", s >= 1 ? "x² + 2xh + h²" : "?") +
        '<b class="algebra-symbol">→</b>' +
        box(st(2), "3. Subtraia f(x) = x²", s >= 2 ? "Δf = 2xh + h²" : "?") +
        '<b class="algebra-symbol">→</b>' +
        box(st(3), "4. Divida por h (h ≠ 0)", s >= 3 ? "Δf / h = 2x + h" : "?") +
        '<b class="algebra-symbol">→</b>' +
        box(s === 4 ? "is-done" : "is-pending", "5. Limite h → 0", s >= 4 ? "f′(x) = 2x = " + d : "?") +
        '</div>' +
        '<div class="dot-terms">' +
        box(s >= 3 ? "is-done" : "is-pending", "Com h = 0,1 em x = " + x, "secante = " + fmt(sec, 2)) +
        box(s >= 3 ? "is-done" : "is-pending", "Com h = 0,01", "secante = " + fmt(2 * x + .01, 2)) +
        box(s >= 4 ? "is-active" : "is-pending", "Com h = 0,001", "secante = " + fmt(2 * x + .001, 3)) +
        '<b class="algebra-symbol">→</b>' +
        box(s === 4 ? "is-done" : "is-pending", "Tangente exata (h → 0)", "f′(" + x + ") = " + d) +
        '</div>';
    };
    const steps = stepWidget(extra, 5, i => {
      draw(i); const { x, fx, d } = read(); return [
        { title: "1. Monte a variação entre x e um ponto vizinho x + h.", formula: "Para x = " + x + ":  f(" + x + ") = " + fx + "  e  f(" + x + " + h) = (" + x + " + h)²" },
        { title: "2. Desenvolva o quadrado (x + h)² = (x + h)(x + h).", formula: "(x + h)² = x² + 2xh + h²" },
        { title: "3. Calcule a diferença Δf = f(x + h) − f(x): o termo x² se cancela!", formula: "(x² + 2xh + h²) − x² = 2xh + h²" },
        { title: "4. Divida os dois termos restantes pelo passo h (com h ≠ 0).", formula: "(2xh + h²) / h = 2x + h   (em x = " + x + ", vale " + (2 * x) + " + h)" },
        { title: "5. Faça h → 0: a parcela + h desaparece e resta a derivada exata 2x.", formula: "lim (2x + h) = 2x   →   f′(" + x + ") = 2 × (" + x + ") = " + d }
      ][i]
    }, () => { $(root, "#dlx").value = "2" }, 0);
    controls.oninput = () => steps.restart();
  }
  const anims = { "dot-product": dotProductAnim, "matrix-vector": matrixVectorAnim, "function-machine": functionMachineAnim, "nonlinear-compare": nonlinearAnim, "composition-order": compositionOrderAnim, "activation-step": activationStepAnim, "layer-matrix-map": layerMatrixAnim, "forward-layer1": forwardLayer1Anim, "forward-layer2": forwardLayer2Anim, "forward-notation": forwardNotationAnim, "softmax-step": softmaxStepAnim, "bce-switch": bceSwitchAnim, "derivative-limit": derivativeLimitAnim };
  const labs = { architecture: architectureLab, "output-interpretation": outputLab, "learn-rule": ruleLab, "linear-algebra": algebraLab, "function-composition": functionsLab, neuron, activation: activationLab, xor: xorLab, forward: forwardLab, descent: descentLab, backprop: backpropLab, training: trainingLab };
  window.PortalLabs = { cleanup, extend(newLabs, newMath) { Object.assign(labs, newLabs); Object.assign(this.math, newMath) }, helpers: { $, fmt, clamp, sigmoid, relu, activation, derivative, css, canvasDraw, line, circle, txt, redrawOnResize, labFrame, range, select, value, setOutput, stat, stepWidget, plotAxes, curve, drawMLP, lossLogit, data, registerCleanup: f => cleanups.push(f) }, mount(root) { root.querySelectorAll("[data-lab]").forEach(el => { const f = labs[el.dataset.lab]; if (f) f(el) }); root.querySelectorAll("[data-anim]").forEach(el => { const f = anims[el.dataset.anim]; if (f) f(el) }) }, art, math: { base, forward, gradients, update, metrics, trainStep, rulePrediction, ruleMetrics, bestThreshold, algebra, functionValues, activationValues, logicTarget, logicScore, architecture, normalizedExp } };
})();
