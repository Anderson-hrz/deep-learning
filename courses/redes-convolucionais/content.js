(() => {
  "use strict";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const p = t => "<p>" + t + "</p>";
  const eq = (t, c = "") => '<div class="al-eq">' + t + (c ? "<small>" + c + "</small>" : "") + "</div>";
  const note = (t, d) => '<div class="note"><strong>' + t + "</strong>" + d + "</div>";
  const bridge = t => '<div class="bridge"><strong>Conexão prática</strong>' + t + "</div>";
  const deep = (t, d) => '<details class="deep"><summary>Aprofundamento: ' + t + "</summary><div>" + d + "</div></details>";
  const tab = (head, rows) => '<div class="table-wrap"><table><thead><tr>' + head.map(x => "<th>" + x + "</th>").join("") + "</tr></thead><tbody>" + rows.map(r => "<tr>" + r.map(x => "<td>" + x + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
  const Q = (question, options, correct, why) => ({ question, options, correct, why });
  const S = (title, body) => ({ title, body });

  function buildLesson(item) {
    const num = String(item.chapter).padStart(2, "0");
    const sectionsHtml = item.sections.map((s, i) => '<h2 id="sec-' + (i + 1) + '">' + (i + 1) + ". " + esc(s.title) + "</h2>" + s.body).join("");
    const quizzesHtml = item.quiz.map((q, qi) =>
      '<form class="quiz" data-correct="' + q.correct + '" data-explanation="' + esc(q.why) + '">' +
      "<p>" + (qi + 1) + ". " + esc(q.question) + "</p>" +
      q.options.map((opt, oi) => '<label><input required type="radio" name="cnn-q-' + item.id + "-" + qi + '" value="' + oi + '"><span>' + esc(opt) + "</span></label>").join("") +
      '<button class="secondary" type="submit">Verificar resposta</button><p class="feedback" aria-live="polite"></p></form>'
    ).join("");
    const labHtml = '<h2 id="laboratorio">' + (item.sections.length + 1) + '. Laboratório interativo</h2><div class="lab-mount" data-lab="cnn-' + esc(item.lab) + '"></div>';
    const checkHtml = '<h2 id="verificacao">' + (item.sections.length + 2) + ". Verifique sua compreensão</h2>" + quizzesHtml + '<div class="objective"><strong>Síntese</strong><p>' + esc(item.summary) + "</p></div>";
    return {
      id: item.id,
      chapter: num,
      title: item.title,
      subtitle: item.lead,
      time: item.time,
      goals: item.goals,
      body: sectionsHtml + labHtml + checkHtml
    };
  }

  window.CNN_HELPERS = { p, eq, note, bridge, deep, tab, Q, S, buildLesson };

  window.COURSE_CATALOG = window.COURSE_CATALOG || [];
  if (!window.COURSE_CATALOG.some(c => c.id === "redes-convolucionais")) {
    window.COURSE_CATALOG.push({
      id: "redes-convolucionais",
      title: "Redes Convolucionais",
      category: "Visão Computacional",
      level: "Intermediário",
      duration: "18 lições",
      artwork: "cnn",
      summary: "Dos pixels à U-Net: entenda convolução 2D, stride, padding, canais, pooling, campo receptivo, retropropagação em filtros, treinamento local e segmentação semântica."
    });
  }

  window.COURSE_CONTENT = window.COURSE_CONTENT || {};
  window.COURSE_CONTENT["redes-convolucionais"] = {
    description: "Dos pixels à U-Net. Entenda a operação que transforma imagens em mapas de características, acompanhe a matemática do treinamento e construa sua intuição sobre classificação e segmentação.",
    overviewText: "Em cada lição, começamos pela ideia concreta, introduzimos a notação matemática, fazemos contas e experimentamos no laboratório interativo.",
    courseGoals: [
      "Calcular uma convolução 2D e prever dimensões, parâmetros e campo receptivo.",
      "Acompanhar o forward pass, interpretar mapas de características, logits e funções de perda.",
      "Explicar como gradientes atualizam filtros compartilhados e treinar uma CNN pequena.",
      "Compreender segmentação semântica, decoders, upsampling e conexões da U-Net."
    ],
    modules: [
      {
        title: "Módulo I · Da imagem ao filtro",
        range: "01 a 05",
        state: "Completo",
        ids: ["pixels-tensores", "localidade-pesos", "convolucao-2d", "geometria-convolucao", "canais-mapas"]
      },
      {
        title: "Módulo II · Da operação à rede",
        range: "06 a 10",
        state: "Completo",
        ids: ["relu-ativacoes", "pooling", "campo-receptivo", "propagacao-direta-cnn", "probabilidade-perda"]
      },
      {
        title: "Módulo III · Como a rede aprende",
        range: "11 a 14",
        state: "Completo",
        ids: ["gradientes-filtro", "treinamento-local", "generalizacao-cnn", "batchnorm-residuos"]
      },
      {
        title: "Módulo IV · Da classe ao pixel",
        range: "15 a 18",
        state: "Completo",
        ids: ["classes-por-pixel", "upsampling-decoder", "arquitetura-unet", "interpretacao-limites"]
      }
    ],
    lessons: [],
    glossary: [
      ["X[i,j,c]", "Intensidade ou ativação na linha i, coluna j e canal c."],
      ["H, W, C", "Altura, largura e quantidade de canais."],
      ["N", "Número de exemplos do lote."],
      ["K[u,v,c,o]", "Peso do kernel na posição (u,v), do canal de entrada c para o canal de saída o."],
      ["b", "Viés, um escalar por filtro na convolução padrão."],
      ["s, p, d", "Stride (passo), padding (preenchimento) e dilatação."],
      ["K_eff", "Extensão efetiva do kernel: d(K − 1) + 1."],
      ["Z", "Pré-ativação: resultado afim antes da função de ativação."],
      ["A", "Mapa de características após a ativação."],
      ["ReLU", "Função de ativação max(0, z)."],
      ["GAP", "Global Average Pooling: média espacial de cada canal."],
      ["r, j", "Campo receptivo teórico e salto acumulado."],
      ["z", "Logits na cabeça de classificação."],
      ["p̂", "Probabilidades previstas."],
      ["ℒ", "Função de perda (objetivo de treinamento)."],
      ["∇", "Gradiente, vetor de derivadas parciais."],
      ["η", "Taxa de aprendizado."],
      ["δ", "Gradiente da perda em relação à pré-ativação local."],
      ["γ, β", "Escala e deslocamento treináveis na BatchNorm."],
      ["TP, FP, FN", "Verdadeiros positivos, falsos positivos e falsos negativos."],
      ["Dice, IoU", "Métricas de sobreposição de máscaras de segmentação."],
      ["Encoder / decoder", "Caminhos de extração de características e recuperação da resolução espacial."],
      ["Skip connection", "Conexão que liga camadas não consecutivas (por soma residual ou concatenação)."],
      ["CAM", "Class Activation Map: mapa de contribuição espacial para uma classe em arquitetura compatível."]
    ],
    references: [
      {
        title: "Goodfellow, Bengio e Courville — Deep Learning (2016)",
        url: "https://www.deeplearningbook.org/",
        detail: "Capítulo de redes convolucionais: formulação matemática, pooling, variantes e intuição."
      },
      {
        title: "LeCun et al. — Gradient-Based Learning Applied to Document Recognition (1998)",
        url: "https://ieeexplore.ieee.org/document/726791",
        detail: "Artigo clássico sobre arquiteturas convolucionais aplicadas ao reconhecimento de caracteres."
      },
      {
        title: "Ronneberger, Fischer e Brox — U-Net (2015)",
        url: "https://arxiv.org/abs/1505.04597",
        detail: "Arquitetura encoder-decoder com skip connections para segmentação biomédica."
      },
      {
        title: "He et al. — Deep Residual Learning for Image Recognition (2016)",
        url: "https://arxiv.org/abs/1512.03385",
        detail: "Blocos residuais e fluxo de gradiente em redes profundas."
      }
    ]
  };
})();
