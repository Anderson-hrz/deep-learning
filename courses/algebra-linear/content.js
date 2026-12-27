(() => {
  "use strict";
  const id = "algebra-linear";
  const title = "Álgebra Linear";
  const description = "Dos números às transformações. Aprenda a organizar grandezas, combinar vetores, interpretar matrizes e compreender as decomposições por meio de explicações matemáticas, exemplos e laboratórios interativos.";

  const esc = t => String(t ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const p = t => "<p>" + t + "</p>";
  const eq = (t, c = "") => '<div class="math-block al-eq">' + t + (c ? '<small>' + c + '</small>' : "") + '</div>';
  const note = (t, d) => '<div class="note"><strong>' + t + '</strong>' + d + '</div>';
  const bridge = t => '<div class="bridge"><strong>Conexão com redes neurais</strong>' + t + '</div>';
  const deep = (t, d) => '<details><summary>Aprofundamento: ' + t + '</summary>' + d + '</details>';
  const tab = (head, rows, cls) =>
    '<div class="table-wrap"><table' + (cls ? ' class="' + cls + '"' : '') + '><thead><tr>' +
    head.map(x => '<th>' + x + '</th>').join("") + '</tr></thead><tbody>' +
    rows.map(r => '<tr>' + r.map(x => '<td>' + x + '</td>').join("") + '</tr>').join("") + '</tbody></table></div>';
  const Q = (question, options, correct, why) => ({ question, options, correct, why });
  const S = (heading, body) => ({ title: heading, body });

  function buildLesson(cfg) {
    const num = String(cfg.chapter).padStart(2, "0");
    const sectionsHtml = cfg.sections.map((s, i) =>
      '<h2 id="sec-' + (i + 1) + '">' + (i + 1) + '. ' + esc(s.title) + '</h2>' + s.body
    ).join("");
    const labSectionNum = cfg.sections.length + 1;
    const quizSectionNum = cfg.sections.length + 2;
    const quizHtml = cfg.quiz.map((q, i) =>
      '<form class="quiz" data-correct="' + q.correct + '" data-explanation="' + esc(q.why) + '">' +
      '<p>' + (i + 1) + '. ' + esc(q.question) + '</p>' +
      q.options.map((o, j) =>
        '<label><input required type="radio" name="al-' + cfg.chapter + '-' + i + '" value="' + j + '"><span>' + esc(o) + '</span></label>'
      ).join("") +
      '<button class="secondary" type="submit">Verificar resposta</button><p class="feedback" aria-live="polite"></p></form>'
    ).join("");

    return {
      id: cfg.id,
      chapter: num,
      status: "complete",
      title: cfg.title,
      time: cfg.time,
      subtitle: cfg.lead,
      goals: cfg.goals,
      body:
        sectionsHtml +
        '<h2 id="laboratorio">' + labSectionNum + '. Laboratório interativo</h2>' +
        '<div class="lab-mount" data-lab="al-' + cfg.lab + '"></div>' +
        '<h2 id="exercicios">' + quizSectionNum + '. Verifique sua compreensão</h2>' +
        quizHtml +
        '<div class="note"><strong>Síntese</strong>' + esc(cfg.summary) + '</div>'
    };
  }

  window.ALGEBRA_LINEAR_HELPERS = { p, eq, note, bridge, deep, tab, Q, S, buildLesson };

  window.COURSE_CATALOG.push({
    id,
    title,
    category: "Matemática",
    summary: description,
    artwork: "linear-algebra",
    level: "Iniciante",
    duration: "20 lições",
    tags: ["Matemática", "Vetores e Matrizes", "Simulações"]
  });

  window.COURSE_CONTENT[id] = {
    id,
    title,
    description,
    courseGoals: [
      "Interpretar dimensões, vetores, matrizes e calcular produtos vetoriais e matriciais.",
      "Visualizar transformações lineares e afins, posto, determinantes e soluções de sistemas.",
      "Compreender propriedades de normas, covariância, definitude, autovalores e autovetores.",
      "Entender PCA, decomposição em valores singulares (SVD) e pseudoinversa de Moore–Penrose."
    ],
    overviewText: "Trilha completa de álgebra linear em cinco módulos, voltada à compreensão matemática e geométrica, sem exigir programação prévia.",
    modules: [
      { title: "I. Objetos e operações", range: "01–05", state: "Completo", ids: ["escalares-vetores-matrizes-tensores", "operacoes-elemento-a-elemento", "vetores-modulo-direcao", "produto-interno-angulo-projecao", "outros-produtos"] },
      { title: "II. Matrizes e transformações", range: "06–09", state: "Completo", ids: ["multiplicacao-matrizes", "matrizes-transformacoes", "combinacoes-base-posto", "matrizes-especiais"] },
      { title: "III. Estrutura e sistemas", range: "10–13", state: "Completo", ids: ["determinante", "inversa-sistemas", "definitude-formas-quadraticas", "autovalores-autovetores"] },
      { title: "IV. Distâncias e dados", range: "14–17", state: "Completo", ids: ["normas-metricas", "covariancia-correlacao", "distancia-mahalanobis", "divergencia-kl"] },
      { title: "V. Decomposições", range: "18–20", state: "Completo", ids: ["pca", "svd", "pseudoinversa-minimos-quadrados"] }
    ],
    lessons: [],
    glossary: [
      ["ℝⁿ", "Conjunto dos vetores reais de n componentes."],
      ["xᵢ", "Componente i de x; índices matemáticos começam em 1."],
      ["A ∈ ℝᵐˣⁿ", "Matriz real com m linhas e n colunas."],
      ["aᵢⱼ", "Elemento localizado na linha i e coluna j de uma matriz."],
      ["Ordem / forma", "Quantidade de eixos e tamanho de cada eixo de um arranjo numérico."],
      ["ᵀ", "Transposição: troca linhas por colunas."],
      ["u · v", "Produto interno (ou produto escalar), cujo resultado é um escalar."],
      ["⊙", "Produto de Hadamard, multiplicação elemento a elemento."],
      ["⊗", "Produto de Kronecker, multiplicação matricial por blocos."],
      ["‖x‖ₚ", "Norma Lp do vetor x, para p ≥ 1."],
      ["span", "Espaço gerado por todas as combinações lineares de um conjunto de vetores."],
      ["rank(A)", "Posto: dimensão do espaço gerado pelas colunas (ou linhas) de A."],
      ["ker(A)", "Núcleo: conjunto de vetores x tais que Ax = 0."],
      ["I", "Matriz identidade de ordem compatível."],
      ["det(A)", "Determinante de uma matriz quadrada."],
      ["tr(A)", "Traço: soma dos elementos da diagonal principal de uma matriz quadrada."],
      ["A⁻¹", "Matriz inversa de A, quando A é quadrada e não singular."],
      ["PD / PSD", "Matriz simétrica positiva definida / positiva semidefinida."],
      ["λ", "Autovalor associado a um autovetor não nulo v: Av = λv."],
      ["μ", "Vetor de médias das observações."],
      ["Xc", "Matriz de observações centralizadas pela média."],
      ["S", "Matriz de covariância amostral (com N − 1 no denominador)."],
      ["ρ", "Coeficiente de correlação linear de Pearson."],
      ["D_KL(P ∥ Q)", "Divergência de Kullback–Leibler entre distribuições P e Q."],
      ["Vₖ", "Matriz com os k primeiros componentes principais nas colunas."],
      ["U, Σ, Vᵀ", "Fatores ortogonais e diagonal da decomposição em valores singulares (SVD)."],
      ["σᵢ", "i-ésimo valor singular, sempre não negativo."],
      ["A⁺", "Pseudoinversa de Moore–Penrose."],
      ["‖A‖F", "Norma de Frobenius: raiz da soma dos quadrados de todas as entradas da matriz."]
    ],
    references: [
      { title: "Math for Deep Learning — Ronald T. Kneusel", detail: "No Starch Press, 2021. Capítulos 5 (Linear Algebra) e 6 (More Linear Algebra).", url: "https://nostarch.com/math-deep-learning" }
    ]
  };
})();
