(function () {
    "use strict";
    const P = window.PortalLabs, m = P.math;
    const { $, fmt, clamp, sigmoid, css, canvasDraw, line, circle, txt, redrawOnResize, labFrame, range, select, value, setOutput, stat, plotAxes, registerCleanup, lossLogit } = P.helpers;
    const grid = s => '<div class="control-grid">' + s + '</div>', stats = s => '<div class="stat-grid">' + s + '</div>', vec = (a, n = 4) => '(' + a.map(v => fmt(v, n)).join('; ') + ')';
    const table = (heads, rows) => '<div class="table-wrap"><table><thead><tr>' + heads.map(v => '<th>' + v + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(v => '<td>' + v + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
    const opts = (arr) => arr.map(v => [String(v), String(v)]);
    const defaults = { task: "xor", dataSeed: 42, seed: 7, trainN: 90, noise: 0, width: 8, depth: 1, width2: 4, act: "tanh", init: "auto", eta: .15, etaB: .4, initB: "auto", lambda: 0, batch: 15, epochs: 300 };
    const taskNames = { linear: "Linear", xor: "XOR em quadrantes", circles: "Círculos concêntricos" };
    const initNames = { auto: "Automática (Glorot/He)", symmetric: "Simétrica", zero: "Zeros" };
    const revealed = new Set();
    try { for (const k of JSON.parse(localStorage.getItem("aprender-por-dentro:revealed-holdout") || "[]")) revealed.add(k) } catch { }
    function markRevealed(k) { revealed.add(k); try { localStorage.setItem("aprender-por-dentro:revealed-holdout", JSON.stringify([...revealed])) } catch { } }

    // Seeded dataset and general dense binary MLP (pure functions).
    function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
    function shuffled(a, rng) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { let j = Math.floor(rng() * (i + 1));[b[i], b[j]] = [b[j], b[i]] } return b }
    function cleanLabel(task, x) { return task === "linear" ? Number(x[0] + .65 * x[1] >= 0) : task === "xor" ? Number((x[0] >= 0) !== (x[1] >= 0)) : Number(x[0] ** 2 + x[1] ** 2 <= 2 / Math.PI) }
    function syntheticData(task, seed, trainN = 90, noise = 0) {
        if (!Object.hasOwn(taskNames, task) || !Number.isInteger(trainN) || trainN < 2 || trainN > 90 || trainN % 2 || noise < 0 || noise > 1) throw Error("Configuração inválida de dados");
        const rng = seeded(seed), groups = [[], []]; let id = 0;
        while (groups.some(g => g.length < 75)) { let x = [rng() * 2 - 1, rng() * 2 - 1], y = cleanLabel(task, x); if (groups[y].length < 75) groups[y].push({ id: id++, x, y, clean: y }) }
        const a = groups.map(g => shuffled(g, rng)), mix = lst => shuffled(lst, rng);
        // Full split is identical for all sizes and noise levels with this task/seed.
        const rawTrain = mix([...a[0].slice(0, 45), ...a[1].slice(0, 45)]), val = mix([...a[0].slice(45, 60), ...a[1].slice(45, 60)]), test = mix([...a[0].slice(60), ...a[1].slice(60)]);
        const keep = new Set([...rawTrain.filter(d => d.y === 0).slice(0, trainN / 2), ...rawTrain.filter(d => d.y === 1).slice(0, trainN / 2)].map(d => d.id));
        const train = rawTrain.filter(d => keep.has(d.id)).map(d => ({ ...d })), noisy = shuffled(train, seeded(seed ^ 0x48b941)).slice(0, Math.round(trainN * noise)), flip = new Set(noisy.map(d => d.id));
        train.forEach(d => { if (flip.has(d.id)) d.y = 1 - d.y }); return { train, val, test, unused: 90 - trainN, flipped: flip.size }
    }
    function initDense(widths, act, seed, kind = "auto") {
        if (widths[0] !== 2 || widths.at(-1) !== 1 || widths.length < 2 || widths.some(n => !Number.isInteger(n) || n < 1)) throw Error("Arquitetura inválida");
        const rng = seeded(seed); return { widths: widths.slice(), act, layers: widths.slice(1).map((nout, l) => { const nin = widths[l], out = l === widths.length - 2, limit = !out && act === "relu" ? Math.sqrt(6 / nin) : Math.sqrt(6 / (nin + nout)); const pick = () => kind === "zero" ? 0 : kind === "symmetric" ? .2 : ((2 * rng() - 1) * limit); return { W: Array.from({ length: nout }, () => Array.from({ length: nin }, pick)), b: Array(nout).fill(0) } }) }
    }
    const denseClone = n => ({ widths: n.widths.slice(), act: n.act, layers: n.layers.map(l => ({ W: l.W.map(r => r.slice()), b: l.b.slice() })) });
    function denseForward(n, x) { const a = [x], z = []; for (let l = 0; l < n.layers.length; l++) { const p = n.layers[l], v = p.W.map((r, j) => r.reduce((s, w, i) => s + w * a[l][i], p.b[j])); z.push(v); a.push(v.map(t => l === n.layers.length - 1 ? sigmoid(t) : n.act === "relu" ? Math.max(0, t) : Math.tanh(t))) } return { a, z, q: z.at(-1)[0], pred: a.at(-1)[0] } }
    function denseGrad(n, x, y) { const r = denseForward(n, x), L = n.layers.length, delta = Array(L), g = Array(L); delta[L - 1] = [r.pred - y]; for (let l = L - 1; l >= 0; l--) { g[l] = { W: delta[l].map(d => r.a[l].map(a => d * a)), b: delta[l].slice() }; if (l > 0) delta[l - 1] = n.layers[l - 1].b.map((_, j) => n.layers[l].W.reduce((s, w, k) => s + w[j] * delta[l][k], 0) * (n.act === "relu" ? Number(r.z[l - 1][j] > 0) : 1 - r.a[l][j] ** 2)) } return { r, delta, g, loss: lossLogit(r.q, y) } }
    function denseBatch(n, batch, lambda = 0) {
        if (!batch.length) throw Error("Lote vazio"); const g = n.layers.map(l => ({ W: l.W.map(row => row.map(() => 0)), b: l.b.map(() => 0) })); let mean = 0;
        for (const d of batch) { const r = denseGrad(n, d.x, d.y); mean += r.loss / batch.length; r.g.forEach((l, k) => { l.W.forEach((row, j) => row.forEach((v, i) => g[k].W[j][i] += v / batch.length)); l.b.forEach((v, j) => g[k].b[j] += v / batch.length) }) }
        let penalty = 0; n.layers.forEach((l, k) => l.W.forEach((row, j) => row.forEach((w, i) => { penalty += lambda * w * w; g[k].W[j][i] += 2 * lambda * w }))); return { g, mean, objective: mean + penalty }
    }
    function denseUpdate(n, g, eta) { return { ...n, layers: n.layers.map((l, k) => ({ W: l.W.map((r, j) => r.map((w, i) => w - eta * g[k].W[j][i])), b: l.b.map((b, j) => b - eta * g[k].b[j]) })) } }
    function denseEpoch(n, train, eta, batch, lambda, epoch, orderSeed) { const order = shuffled(train, seeded((orderSeed + Math.imul(epoch, 2654435761)) >>> 0)), b = Math.min(batch, order.length); for (let start = 0; start < order.length; start += b)n = denseUpdate(n, denseBatch(n, order.slice(start, start + b), lambda).g, eta); return n }
    function denseMetrics(n, data) { let loss = 0, ok = 0; const confusion = [[0, 0], [0, 0]]; for (const d of data) { const r = denseForward(n, d.x), pred = Number(r.pred >= .5); loss += lossLogit(r.q, d.y); ok += Number(pred === d.y); confusion[d.y][pred]++ } return { loss: loss / data.length, acc: ok / data.length, confusion, n: data.length } }
    function paramCount(n) { return n.layers.reduce((s, l) => s + l.W.length * l.W[0].length + l.b.length, 0) }
    function newRun(config, ds) {
        const widths = [2, ...(config.depth ? [config.width] : []), ...(config.depth === 2 ? [config.width2] : []), 1], net = initDense(widths, config.act, config.seed, config.init), train = denseMetrics(net, ds.train), val = denseMetrics(net, ds.val);
        return { net, epoch: 0, iter: 0, config: { ...config }, history: [{ train: train.loss, val: val.loss }], train, val, best: { net: denseClone(net), epoch: 0, train, val } }
    }
    function runEpoch(run, ds) {
        const c = run.config, next = denseEpoch(run.net, ds.train, c.eta, c.batch, c.lambda, run.epoch + 1, c.dataSeed ^ 0x1357), train = denseMetrics(next, ds.train), val = denseMetrics(next, ds.val);
        if (!Number.isFinite(train.loss) || !Number.isFinite(val.loss)) return false;
        run.net = next; run.epoch++; run.iter += Math.ceil(ds.train.length / Math.min(c.batch, ds.train.length)); run.train = train; run.val = val; run.history.push({ train: train.loss, val: val.loss });
        if (val.loss < run.best.val.loss) run.best = { net: denseClone(next), epoch: run.epoch, train, val }; return true
    }
    function chooseCheckpoint(runs) { let best = 0; for (let i = 1; i < runs.length; i++)if (runs[i].best.val.loss < runs[best].best.val.loss) best = i; return { index: best, checkpoint: runs[best].best } }
    function summaryStats(values) { const mean = values.reduce((a, b) => a + b, 0) / values.length; return { mean, sd: values.length > 1 ? Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / (values.length - 1)) : null } }
    // Canvas views. Values drawn from the model; colors are consistent with earlier lessons.
    function boundary(ctx, x0, y0, w, h, net, points, title) {
        const left = x0 + 29, top = y0 + 24, size = Math.max(60, Math.min(w - 49, h - 50)), X = x => left + (x + 1) / 2 * size, Y = y => top + (1 - y) / 2 * size, sz = 38;
        ctx.save(); ctx.beginPath(); ctx.rect(left, top, size, size); ctx.clip();
        for (let i = 0; i < sz; i++)for (let j = 0; j < sz; j++) { const px = -1 + 2 * (i + .5) / sz, py = 1 - 2 * (j + .5) / sz, p = denseForward(net, [px, py]).pred; ctx.globalAlpha = .10 + .33 * Math.abs(p - .5) * 2; ctx.fillStyle = css(p >= .5 ? "--blue" : "--orange"); ctx.fillRect(left + i * size / sz, top + j * size / sz, size / sz + .7, size / sz + .7) }
        ctx.globalAlpha = 1; line(ctx, left, Y(0), left + size, Y(0), css("--line"), 1, [3, 3]); line(ctx, X(0), top, X(0), top + size, css("--line"), 1, [3, 3]);
        points.forEach(d => { const color = css(d.y ? "--blue" : "--orange"), r = d.split === "val" ? 3.8 : 3; if (d.split === "val") { ctx.fillStyle = css("--paper"); ctx.fillRect(X(d.x[0]) - r, Y(d.x[1]) - r, r * 2, r * 2); ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.strokeRect(X(d.x[0]) - r, Y(d.x[1]) - r, r * 2, r * 2) } else if (d.split === "test") { ctx.beginPath(); ctx.moveTo(X(d.x[0]), Y(d.x[1]) - 4.5); ctx.lineTo(X(d.x[0]) + 4.5, Y(d.x[1])); ctx.lineTo(X(d.x[0]), Y(d.x[1]) + 4.5); ctx.lineTo(X(d.x[0]) - 4.5, Y(d.x[1])); ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = css("--paper"); ctx.stroke() } else circle(ctx, X(d.x[0]), Y(d.x[1]), r, color, css("--paper"), 1); });
        ctx.restore(); txt(ctx, title, left + size / 2, y0 + 10, css("--ink"), 11, "center", 650); line(ctx, left, top + size, left + size, top + size, css("--muted")); line(ctx, left, top, left, top + size, css("--muted"));[-1, 0, 1].forEach(k => { txt(ctx, k, X(k), top + size + 12, css("--muted"), 9); txt(ctx, k, left - 9, Y(k), css("--muted"), 9, "right") }); txt(ctx, "x₁", left + size, top + size + 24, css("--muted"), 10, "right"); txt(ctx, "x₂", left - 11, top - 8, css("--muted"), 10, "left");
    }
    function historyPlot(ctx, w, h, runs, selected) {
        const mx = Math.max(5, ...runs.map(r => r.epoch)), max = Math.max(.8, ...runs.flatMap(r => r.history.flatMap(v => [v.train, v.val]))) * 1.12, ax = plotAxes(ctx, w, h, 0, mx, 0, max, "Época", "BCE média");
        runs.forEach((r, k) => { const clr = css(k === 0 ? "--blue" : "--orange"), best = r.best;["train", "val"].forEach(key => { ctx.beginPath(); ctx.strokeStyle = clr; ctx.lineWidth = key === "train" ? 1.5 : 2.6; ctx.setLineDash(key === "train" ? [5, 4] : []); r.history.forEach((v, i) => i ? ctx.lineTo(ax.X(i), ax.Y(v[key])) : ctx.moveTo(ax.X(i), ax.Y(v[key]))); ctx.stroke(); ctx.setLineDash([]) }); circle(ctx, ax.X(best.epoch), ax.Y(best.val.loss), 5, css("--paper"), clr, 2); if (selected?.index === k) circle(ctx, ax.X(best.epoch), ax.Y(best.val.loss), 2, clr, null) });
    }
    function splitPlot(ctx, w, h, ds, stage) {
        const total = ds.train.length + ds.val.length + ds.test.length + ds.unused, parts = [["Treino", ds.train.length, css("--blue")], ["Validação", ds.val.length, css("--accent")], ["Teste reservado", ds.test.length, css("--orange")]], left = 24, width = w - 48;
        txt(ctx, total + " exemplos gerados", w / 2, 18, css("--ink"), 13, "center", 650);
        let seq = 0; for (let k = 0; k < parts.length; k++) { const [label, n, color] = parts[k], y = 55 + k * 74; txt(ctx, label, left, y, css("--ink"), 13, "left", 650); txt(ctx, stage >= k + 1 ? n + " exemplos" : "Aguardando divisão", w - left, y, css("--muted"), 11, "right"); ctx.globalAlpha = .16; ctx.fillStyle = color; ctx.fillRect(left, y + 15, width, 19); ctx.globalAlpha = 1; if (stage >= k + 1) { ctx.fillStyle = color; ctx.fillRect(left, y + 15, width * n / total, 19); txt(ctx, Math.round(n / total * 100) + "%", left + width * n / total + 7, y + 25, css("--muted"), 10, "left") }; seq += n }
    }
    // Shared experiment UI; each chapter uses only its relevant controls.
    function experimentLab(root, mode) {
        const pair = mode === "split" || mode === "compare", final = mode === "final", gen = mode === "gen", split = mode === "split", compare = mode === "compare";
        const { c, controls, extra } = labFrame(root, split ? "Organizador de dados" : gen ? "Generalização visual" : compare ? "Comparador de configurações" : "Playground de redes neurais", split ? "Separe os conjuntos, treine duas configurações e selecione por validação." : gen ? "Treine com diferentes quantidades de dados, ruído e capacidade." : compare ? "Compare duas execuções sob as mesmas condições experimentais." : "Configure uma MLP densa e inspecione seus cálculos, do forward ao teste reservado.", split ? 292 : pair ? 300 : 320);
        const labRoot = $(root, ".lab"), pfx = "cv" + mode, ID = k => pfx + k;
        const sel = (k, label, arr, cur) => select(ID(k), label, arr, String(cur)), rng = (k, label, min, max, step, cur) => range(ID(k), label, min, max, step, cur);
        const local = { ...defaults, ...(split ? { task: "linear", eta: .05, etaB: .35, width: 4, epochs: 120 } : compare ? { eta: .03, etaB: .25, width: 4, epochs: 150 } : gen ? { trainN: 30, noise: 10, width: 16, eta: .15, epochs: 300 } : {}) };
        const controlHTML = split ? sel("dataSeed", "Semente dos dados", opts([11, 42, 77, 123]), local.dataSeed) :
            sel("task", "Tarefa", Object.entries(taskNames), local.task) + sel("dataSeed", "Semente dos dados", opts([11, 42, 77, 123]), local.dataSeed) + (gen || final ? sel("trainN", "Exemplos de treino", opts([12, 30, 60, 90]), local.trainN) + rng("noise", "Rótulos invertidos (%)", 0, 30, 5, local.noise) : "");
        const archHTML = (gen || compare || final ? sel("width", "Neurônios da 1ª camada", opts([2, 4, 8, 16]), local.width) : "") + (final ? sel("depth", "Camadas ocultas", opts([0, 1, 2]), local.depth) + sel("width2", "Neurônios da 2ª camada", opts([2, 4, 8, 16]), local.width2) : "") + (compare || final ? sel("act", "Ativação oculta", [["relu", "ReLU"], ["tanh", "tanh"]], local.act) + sel("seed", "Semente dos pesos", opts([7, 19, 31, 71]), local.seed) + sel("init", pair ? "Inicialização A" : "Inicialização", Object.entries(initNames), local.init) : "");
        const trainHTML = rng("eta", pair ? "Taxa η A" : "Taxa η", .01, .5, .01, local.eta) + (pair ? rng("etaB", "Taxa η B", .01, .5, .01, local.etaB) : "") + (compare ? sel("initB", "Inicialização B", Object.entries(initNames), local.initB) : "") + (gen || final ? rng("lambda", "Regularização λ", 0, .1, .005, local.lambda) : "") + (compare || final ? sel("batch", "Tamanho do lote", [["5", "5"], ["15", "15"], ["30", "30"], ["90", "Completo (até 90)"]], local.batch) : "") + sel("epochs", "Limite de épocas", opts([50, 100, 120, 150, 200, 300, 500]), local.epochs);
        controls.innerHTML = (split ? '<div class="step-info" id="' + ID("splitinfo") + '"></div><div class="toolrow"><button class="secondary" data-cv="split-prev">← Anterior</button><button class="primary" data-cv="split-play">▶ Distribuir</button><button class="secondary" data-cv="split-next">Próximo →</button></div>' : "") +
            '<details class="experiment-config" open><summary>Dados e configuração</summary>' + grid(controlHTML + archHTML + trainHTML) + '</details><div class="toolrow"><button class="primary" data-cv="play">▶ Treinar</button><button class="secondary" data-cv="step">+1 época</button><button class="secondary" data-cv="reset">↺ Reiniciar</button></div><div class="toolrow"><button class="secondary" data-cv="freeze">Congelar melhor checkpoint</button><button class="secondary" data-cv="test">Revelar teste</button>' + (compare ? '<button class="secondary" data-cv="seeds">Comparar 3 sementes</button>' : "") + (final ? '<button class="secondary" data-cv="export">Exportar ficha (.json)</button>' : "") + '</div>';
        const chart = document.createElement("canvas"); chart.dataset.height = "225"; chart.setAttribute("role", "img"); chart.setAttribute("aria-label", "Curvas de perda de treino e validação por época"); chart.className = "experiment-chart"; extra.appendChild(chart);
        const summary = document.createElement("div"); extra.appendChild(summary);
        const inspector = document.createElement("div"); extra.appendChild(inspector);
        const btn = k => $(controls, '[data-cv="' + k + '"]'), input = k => $(controls, "#" + ID(k)), get = (k) => input(k) ? (['task', 'act', 'init', 'initB'].includes(k) ? input(k).value : Number(input(k).value)) : local[k];
        let conf, ds, runs, stage = split ? 0 : 3, timer = null, splitTimer = null, frozen = null, testResult = null, msg = "", seedResults = null, selectedExample = 0, selectedLayer = 0, selectedNeuron = 0, selectedWeight = 0, lastExportUrl = null, seedJob = null;
        const holdKey = () => conf.task + ":" + conf.dataSeed;
        const stop = () => { if (timer !== null) clearInterval(timer); timer = null; btn("play").textContent = "▶ Treinar" };
        const stopSplit = () => { if (splitTimer !== null) clearInterval(splitTimer); splitTimer = null; if (split) btn("split-play").textContent = "▶ Distribuir" };
        function readConfig() { const o = {}; Object.keys(local).forEach(k => o[k] = get(k)); o.noise = o.noise / 100; return o }
        function reset(restore = false, keepStage = false) { stop(); stopSplit(); seedJob = null; if (restore) Object.keys(local).forEach(k => { if (input(k)) input(k).value = String(local[k]) }); conf = readConfig(); ds = syntheticData(conf.task, conf.dataSeed, conf.trainN, conf.noise); runs = [newRun(conf, ds)]; if (pair) runs.push(newRun({ ...conf, eta: conf.etaB, init: conf.initB }, ds)); stage = split ? (keepStage ? stage : 0) : 3; frozen = null; testResult = null; msg = ""; seedResults = null; selectedExample = selectedLayer = selectedNeuron = selectedWeight = 0; draw() }
        function selectCheckpoint() { if (!runs[0].epoch || frozen) return; stop(); frozen = chooseCheckpoint(runs); msg = "Configuração " + (pair ? (frozen.index === 0 ? "A" : "B") : "selecionada") + ", época " + frozen.checkpoint.epoch + ". Parâmetros congelados pela menor BCE de validação; empates mantêm a primeira opção."; draw() }
        function reveal() { if (!frozen || testResult) return; const reused = revealed.has(holdKey()); testResult = denseMetrics(frozen.checkpoint.net, ds.test); markRevealed(holdKey()); msg = reused ? "Este conjunto já foi revelado antes: o resultado não deve ser tratado como avaliação final independente de uma nova seleção." : "Teste avaliado somente com o checkpoint congelado. Para nova seleção, mantenha outro teste confirmatório independente."; draw() }
        function tick(n = 1) {
            if (frozen || stage < 3) return; for (let i = 0; i < n && runs[0].epoch < conf.epochs; i++) {// stage all candidates; commit only if all are finite
                const staged = runs.map(r => ({ ...r, history: r.history.slice() })); if (!staged.every(r => runEpoch(r, ds))) { stop(); msg = "Treinamento interrompido: valor não finito. Reduza η e reinicie."; break } runs = staged
            }
            if (runs[0].epoch >= conf.epochs) { stop(); msg = "Limite de épocas atingido. Congele o checkpoint ou reinicie." } draw()
        }
        function drawControls() {
            Object.keys(local).forEach(k => { const e = input(k); if (e && e.type === "range") setOutput(root, ID(k), Number(e.value)); if (e) e.disabled = !!frozen });
            if (final) { input("width").closest(".control").hidden = conf.depth === 0; input("width2").closest(".control").hidden = conf.depth !== 2; input("act").closest(".control").hidden = conf.depth === 0 }
            btn("play").disabled = stage < 3 || !!frozen || !!seedJob || runs[0].epoch >= conf.epochs; btn("step").disabled = btn("play").disabled; btn("freeze").disabled = stage < 3 || !runs[0].epoch || !!frozen || !!seedJob; btn("test").disabled = !frozen || !!testResult;
            if (compare) btn("seeds").disabled = !!frozen || timer !== null || !!seedJob;
            if (split) { btn("split-prev").disabled = stage === 0 || runs[0].epoch > 0 || !!frozen; btn("split-next").disabled = stage === 3 || runs[0].epoch > 0 || !!frozen; btn("split-play").disabled = stage === 3 || runs[0].epoch > 0 || !!frozen; $(controls, "#" + ID("splitinfo")).innerHTML = '<b>Etapa ' + (stage + 1) + ' de 4</b><p>' + ["Gere 150 exemplos balanceados.", "Separe 90 para ajustar os parâmetros.", "Separe 30 para comparar configurações.", "Reserve 30 para a avaliação final. Agora treine."][stage] + '</p>' }
        }
        function drawCanvas() {
            canvasDraw(c, (ctx, w, h) => {
                if (split && !runs[0].epoch && !frozen) { splitPlot(ctx, w, h, ds, stage); return }
                const data = ds.train.map(d => ({ ...d, split: "train" })).concat(ds.val.map(d => ({ ...d, split: "val" })), testResult ? ds.test.map(d => ({ ...d, split: "test" })) : []);
                if (pair && !frozen) { const small = w < 470; if (small) { boundary(ctx, (w - 260) / 2, 0, 260, 245, runs[0].net, data, "A · atual"); boundary(ctx, (w - 260) / 2, 245, 260, 245, runs[1].net, data, "B · atual") } else { boundary(ctx, 0, 0, w / 2, h, runs[0].net, data, "A · atual"); boundary(ctx, w / 2, 0, w / 2, h, runs[1].net, data, "B · atual") } }
                else { const net = frozen ? frozen.checkpoint.net : runs[0].net; boundary(ctx, (w - Math.min(w, h - 4)) / 2, 0, Math.min(w, h - 4), h, net, data, frozen ? "Checkpoint congelado · época " + frozen.checkpoint.epoch : "Fronteira atual · época " + runs[0].epoch) }
            }); if (!chart.hidden) canvasDraw(chart, (ctx, w, h) => historyPlot(ctx, w, h, runs, frozen))
        }
        function drawInspector() {
            if (!final && !compare) { inspector.innerHTML = ""; return }
            const q = frozen ? frozen.checkpoint.net : runs[0].net, idx = clamp(selectedExample, 0, ds.train.length - 1), d = ds.train[idx], r = denseGrad(q, d.x, d.y); selectedExample = idx;
            if (compare) { const names = ["A", "B"]; inspector.innerHTML = '<h4>Simetria dos neurônios ocultos</h4><p class="lab-description">Exemplo fixo de treino nº ' + (ds.train[0].id + 1) + '. Redes A/B no estado atual, não necessariamente o checkpoint congelado. Diferenças entre os dois primeiros neurônios (antes e depois de treinar) ajudam a observar a simetria.</p>' + table(["Rede", "a₁ e a₂", "δ₁ e δ₂", "|a₁−a₂|"], runs.map((v, i) => { const s = denseGrad(v.net, ds.train[0].x, ds.train[0].y); return [names[i], vec(s.r.a[1].slice(0, 2)), vec(s.delta[0].slice(0, 2)), fmt(Math.abs(s.r.a[1][0] - s.r.a[1][1]), 6)] })); return }
            selectedLayer = clamp(selectedLayer, 0, q.layers.length - 1); const l = q.layers[selectedLayer]; selectedNeuron = clamp(selectedNeuron, 0, l.b.length - 1); selectedWeight = clamp(selectedWeight, 0, l.W[selectedNeuron].length - 1);
            const j = selectedNeuron, k = selectedWeight, i = selectedLayer, w = l.W[j][k], a = r.r.a[i][k], delta = r.delta[i][j], gradient = r.g[i].W[j][k], sum = l.W[j].reduce((s, v, k) => s + v * r.r.a[i][k], l.b[j]);
            inspector.innerHTML = '<details open class="parameter-inspector"><summary>Inspecionar forward e backpropagation de um exemplo</summary>' + grid(select(ID("ex"), "Exemplo de treino", ds.train.map((d, i) => [String(i), "#" + (d.id + 1) + " · y=" + d.y]), String(idx)) + select(ID("il"), "Camada", q.layers.map((l, k) => [String(k), String(k + 1)]), String(i)) + select(ID("ij"), "Neurônio", l.b.map((v, k) => [String(k), String(k + 1)]), String(j)) + select(ID("ik"), "Peso de entrada", l.W[j].map((v, k) => [String(k), String(k + 1)]), String(k))) +
                '<p>x = ' + vec(d.x, 4) + '; y = ' + d.y + '; ŷ = ' + fmt(r.r.pred, 6) + '; BCE = ' + fmt(r.loss, 6) + '</p>' + table(["Camada", "z (pré-ativação)", "a (ativação)", "δ"], q.layers.map((_, k) => [k + 1, vec(r.r.z[k], 3), vec(r.r.a[k + 1], 3), vec(r.delta[k], 3)])) +
                '<div class="step-info"><b>Neurônio ' + (j + 1) + ' da camada ' + (i + 1) + '</b><p class="step-formula">z = ' + l.W[j].map((v, k) => '(' + fmt(v, 4) + ' × ' + fmt(r.r.a[i][k], 4) + ')').join(' + ') + ' + (' + fmt(l.b[j], 4) + ') = ' + fmt(sum, 6) + '</p><p class="step-formula">∂ℒ/∂w = δ × a de entrada = ' + fmt(delta, 6) + ' × ' + fmt(a, 6) + ' = ' + fmt(gradient, 7) + '</p><p>Valor do peso: ' + fmt(w, 6) + '; gradiente do viés = ' + fmt(delta, 7) + '. Gradiente individual da BCE, sem L2; o treino usa média do lote e acrescenta 2λw quando λ&gt;0.</p></div></details>';
            [["ex", v => { selectedExample = v }], ["il", v => { selectedLayer = v; selectedNeuron = selectedWeight = 0 }], ["ij", v => { selectedNeuron = v; selectedWeight = 0 }], ["ik", v => { selectedWeight = v }]].forEach(([k, fn]) => $(inspector, "#" + ID(k)).onchange = e => { fn(Number(e.target.value)); drawInspector() })
        }
        function drawSummary() {
            const count = (arr, y) => arr.filter(d => d.y === y).length, active = frozen ? frozen.checkpoint : runs[0], net = active.net;
            let html = stats(stat("Arquitetura", net.widths.join("→")) + stat("Parâmetros", paramCount(net)) + stat("Época atual", runs[0].epoch) + stat("Atualizações A", runs[0].iter));
            if (split && stage < 3) { summary.innerHTML = '<p class="lab-description">Complete a divisão para liberar o treinamento. Nenhum resultado de teste será usado na seleção.</p>'; return } html += table(["Conjunto", "n", "Classe 0", "Classe 1"], [["Treino", ds.train.length, count(ds.train, 0), count(ds.train, 1)], ["Validação", ds.val.length, count(ds.val, 0), count(ds.val, 1)], ["Teste reservado", ds.test.length, "—", "—"]]) + '<p class="lab-description">Rótulos invertidos no treino: ' + ds.flipped + ' de ' + ds.train.length + '. ' + (ds.unused ? ds.unused + " exemplos do treino original não utilizados. " : "") + 'Círculos: treino; quadrados vazados: validação; losangos: teste (somente após revelação). Azul = classe 1, laranja = classe 0. Fundo: previsão da rede.</p>';
            html += table(["Rede", "BCE treino atual", "BCE val. atual", "Melhor época", "Melhor BCE val."], runs.map((r, i) => [pair ? i === 0 ? "A" : "B" : "MLP", fmt(r.train.loss, 5), fmt(r.val.loss, 5), r.best.epoch, fmt(r.best.val.loss, 5)])) + '<p class="lab-description">Gráfico: linha tracejada = treino, contínua = validação; anel = melhor época de validação. ' + (pair ? "Azul = A; laranja = B. " : "") + 'BCE sem L2; ordem de lotes determinística.</p>';
            if (frozen) { const r = frozen.checkpoint; html += '<div class="note"><strong>Checkpoint selecionado</strong> ' + (pair ? (frozen.index ? "B" : "A") + " · " : "") + 'Época ' + r.epoch + ' · BCE treino ' + fmt(r.train.loss, 5) + ' · BCE validação ' + fmt(r.val.loss, 5) + ' · acurácia validação ' + fmt(100 * r.val.acc, 1) + '%.</div>' }
            if (testResult) html += stats(stat("Acurácia de teste", fmt(testResult.acc * 100, 1) + "%") + stat("BCE de teste", fmt(testResult.loss, 5))) + table(["Alvo / previsão", "Classe 0", "Classe 1"], [["Classe 0", ...testResult.confusion[0]], ["Classe 1", ...testResult.confusion[1]]]);
            if (seedResults) html += '<h4>Três sementes · orçamento fixo de ' + conf.epochs + ' épocas</h4>' + table(["Semente", "Melhor BCE val. A", "Melhor BCE val. B"], seedResults.map(v => [v.seed, fmt(v.a, 5), fmt(v.b, 5)])) + table(["Resumo", "A", "B"], [["Média", ...["a", "b"].map(k => fmt(summaryStats(seedResults.map(v => v[k])).mean, 5))], ["Desvio padrão amostral", ...["a", "b"].map(k => fmt(summaryStats(seedResults.map(v => v[k])).sd, 5))]]) + '<p class="lab-description">As repetições são independentes da trajetória exibida; não usam teste. Sementes dos pesos: 7, 19 e 31, dados e orçamento fixos.</p>';
            if (msg) html += '<p class="step-info" role="status">' + msg + '</p>';
            if (revealed.has(holdKey()) && !testResult) html += '<div class="note"><strong>Atenção:</strong> este teste já foi revelado neste navegador. Uma nova seleção não representa uma avaliação final independente desse mesmo conjunto.</div>';
            summary.innerHTML = html;
        }
        function draw() { drawControls(); chart.hidden = split && stage < 3; const w = c.getBoundingClientRect().width || 500; c.dataset.height = split && !runs[0].epoch && !frozen ? "292" : pair && !frozen && w < 470 ? "490" : pair ? "300" : "320"; drawCanvas(); drawSummary(); drawInspector() }
        btn("play").onclick = () => { if (timer !== null) { stop(); drawControls(); return } if (frozen || stage < 3) return; btn("play").textContent = "Ⅱ Pausar"; timer = setInterval(() => tick(3), 125); drawControls() };
        btn("step").onclick = () => { stop(); tick(1) };
        btn("reset").onclick = () => reset(false, false);
        btn("freeze").onclick = selectCheckpoint; btn("test").onclick = reveal;
        if (split) { const go = n => { stage = clamp(n, 0, 3); if (stage === 3) stopSplit(); draw() }; btn("split-prev").onclick = () => { stopSplit(); go(stage - 1) }; btn("split-next").onclick = () => { stopSplit(); go(stage + 1) }; btn("split-play").onclick = () => { if (splitTimer !== null) return stopSplit(); btn("split-play").textContent = "Ⅱ Pausar"; splitTimer = setInterval(() => go(stage + 1), 650) } }
        if (compare) btn("seeds").onclick = () => {
            if (frozen || timer !== null || seedJob) return;
            seedResults = null; const job = { conf: { ...conf }, data: ds, seeds: [7, 19, 31], k: 0, results: [], a: null, b: null, epoch: 0 }; seedJob = job;
            function begin() { const seed = job.seeds[job.k]; job.a = newRun({ ...job.conf, seed }, job.data); job.b = newRun({ ...job.conf, seed, eta: job.conf.etaB, init: job.conf.initB }, job.data); job.epoch = 0 }
            function chunk() {
                if (seedJob !== job || !root.isConnected) return;
                for (let i = 0; i < 5 && job.epoch < job.conf.epochs; i++) { if (!runEpoch(job.a, job.data) || !runEpoch(job.b, job.data)) { seedJob = null; msg = "Uma repetição encontrou valor não finito; reduza a taxa e repita."; draw(); return } job.epoch++ }
                if (job.epoch >= job.conf.epochs) { job.results.push({ seed: job.seeds[job.k], a: job.a.best.val.loss, b: job.b.best.val.loss }); job.k++; if (job.k === 3) { seedResults = job.results; seedJob = null; msg = "Comparação concluída sem consultar o teste."; draw(); return } begin() }
                msg = "Comparando sementes: " + (job.k + 1) + "/3 · época " + job.epoch + "/" + job.conf.epochs + " (alterar configurações cancela)."; drawSummary(); setTimeout(chunk, 0)
            }
            begin(); msg = "Calculando três repetições…"; drawControls(); drawSummary(); setTimeout(chunk, 0)
        };
        if (final) btn("export").onclick = () => {
            const q = frozen ? frozen.checkpoint : runs[0], net = q.net, d = ds.train[selectedExample], r = denseGrad(net, d.x, d.y), layer = selectedLayer, neuron = selectedNeuron, weight = selectedWeight;
            const report = { curso: "Redes Neurais por dentro", tarefa: conf.task, config: conf, arquitetura: net.widths, numeroParametros: paramCount(net), n: { treino: ds.train.length, validacao: ds.val.length, teste: ds.test.length }, ruidoTreino: ds.flipped, epocaAtual: runs[0].epoch, epocaDoModelo: q.epoch, checkpointCongelado: !!frozen, treino: q.train, validacao: q.val, teste: testResult || null, inspecao: { exemplo: d, forward: r.r, delta: r.delta, perda: r.loss, gradienteIndividual: r.g, camada: layer + 1, neuronio: neuron + 1, peso: weight + 1, valorPeso: net.layers[layer].W[neuron][weight], gradientePeso: r.g[layer].W[neuron][weight] }, parametros: net.layers, historico: runs[0].history, interpretacao: "Preencha: o que funcionou, possíveis causas de erros, limitações e hipótese a verificar.", aviso: "Dados sintéticos; teste só é independente se não influenciar a seleção." };
            if (lastExportUrl) URL.revokeObjectURL(lastExportUrl); lastExportUrl = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" })); const a = document.createElement("a"); a.href = lastExportUrl; a.download = "ficha_experimento_mlp.json"; a.click()
        };
        controls.oninput = e => { if (frozen) return; const t = e.target; if (t.tagName === "INPUT" || t.tagName === "SELECT") reset(false, split && stage === 3) };
        reset(false); redrawOnResize(c, () => { const w = c.getBoundingClientRect().width || 500, newHeight = split && !runs[0].epoch && !frozen ? 292 : pair && !frozen && w < 470 ? 490 : pair ? 300 : 320; c.dataset.height = String(newHeight); drawCanvas() }); registerCleanup(() => { stop(); stopSplit(); seedJob = null; if (lastExportUrl) URL.revokeObjectURL(lastExportUrl) })
    }
    P.extend({ "split-organizer": r => experimentLab(r, "split"), "generalization-view": r => experimentLab(r, "gen"), "configuration-compare": r => experimentLab(r, "compare"), "final-playground": r => experimentLab(r, "final") }, { seeded, syntheticData, cleanLabel, initDense, denseClone, denseForward, denseGrad, denseBatch, denseUpdate, denseEpoch, denseMetrics, paramCount, newRun, runEpoch, chooseCheckpoint, summaryStats });
})();
