(() => {
  "use strict";
  const { p, eq, note, bridge, deep, tab, Q, S, buildLesson } = window.ALGEBRA_LINEAR_HELPERS;
  const co = window.COURSE_CONTENT["algebra-linear"];

  const chapters = [
    {
      id: "determinante",
      chapter: 10,
      title: "Determinante: área, orientação e invertibilidade",
      time: "40 min",
      lead: "O determinante mede como uma transformação quadrada altera áreas, volumes e orientação.",
      goals: [
        "Calcular determinante 2 × 2 e interpretar seu sinal.",
        "Reconhecer singularidade e sua relação com o posto.",
        "Entender a expansão por cofatores em matrizes 3 × 3."
      ],
      sections: [
        S("A área muda quando a grade muda",
          p("A imagem do quadrado unitário pela matriz A é o paralelogramo formado por suas colunas. Sua área é |det(A)|. O sinal do determinante distingue preservação de orientação (positivo) de inversão (negativo); quando é zero, o paralelogramo perde área.") +
          eq("A = [a, b; c, d] &nbsp; ⇒ &nbsp; det(A) = ad − bc") +
          p("Para A = [2, 1; 1, 3], det(A) = 6 − 1 = 5. Para A = [1, 2; 2, 4], det(A) = 4 − 4 = 0: as colunas da segunda matriz são linearmente dependentes.")
        ),
        S("Propriedades fundamentais",
          tab(
            ["Propriedade", "Interpretação"],
            [
              ["det(I) = 1", "Identidade preserva área"],
              ["det(AB) = det(A)det(B)", "Fatores de escala orientada se multiplicam"],
              ["det(Aᵀ) = det(A)", "Transpor mantém o determinante"],
              ["det(A) = 0 ⇔ rank(A) < n", "Perda de dimensão para matriz quadrada n × n"],
              ["det(A⁻¹) = 1/det(A)", "Quando A é invertível"]
            ]
          ) +
          p("Para uma matriz triangular, o determinante é o produto dos elementos da diagonal. Em n dimensões, |det(A)| é o fator de volume n-dimensional.")
        ),
        S("Mais de duas dimensões",
          p("Em 3 × 3, expandir pela primeira linha combina três determinantes menores com sinais +, −, +. Por exemplo, para A = [2, 1, 0; 1, 3, 1; 0, 2, 4]:") +
          eq("det(A) = 2(3 × 4 − 1 × 2) − 1(1 × 4 − 1 × 0) + 0 = 16") +
          p("Em matrizes maiores, métodos de eliminação são normalmente mais eficientes do que enumerar cofatores. Trocar duas linhas troca o sinal; multiplicar uma linha por c multiplica det por c; adicionar um múltiplo de outra linha não altera det.") +
          bridge("Uma matriz singular perde informação em alguma direção. O determinante não é uma medida completa de estabilidade: matrizes com determinante não nulo ainda podem ser mal condicionadas.")
        )
      ],
      lab: "det",
      quiz: [
        Q("det([2, 1; 1, 3]) vale:", ["5", "7", "6"], 0, "2 × 3 − 1 × 1 = 5."),
        Q("Qual o significado geométrico de det = 0 em 2D?", ["Área negativa", "Área colapsada", "Rotação de 90°"], 1, "As colunas não geram um paralelogramo de área positiva."),
        Q("Uma matriz com det = −2 transforma a área unitária em:", ["−2 unidades de área", "0,5 unidade", "2 unidades, com orientação invertida"], 2, "A área é |det|; o sinal descreve a orientação.")
      ],
      summary: "O determinante quantifica a escala orientada de volume. Determinante zero equivale a singularidade para matrizes quadradas."
    },
    {
      id: "inversa-sistemas",
      chapter: 11,
      title: "Inversa e sistemas de equações",
      time: "45 min",
      lead: "Se conhecemos o resultado de uma transformação, é possível recuperar suas entradas? Depende da matriz.",
      goals: [
        "Interpretar Ax = b como sistema de equações lineares.",
        "Resolver um sistema 2 × 2 por eliminação.",
        "Diferenciar solução única, infinitas soluções e incompatibilidade."
      ],
      sections: [
        S("O sistema como encontro de retas",
          p("Uma equação 2x + y = 5 representa uma reta no plano (x, y). A equação x + 2y = 4 representa outra. Resolver as duas simultaneamente corresponde a encontrar a interseção. Podemos agrupar as equações em A u = b.") +
          eq("A = [2, 1; 1, 2] &nbsp; u = (x, y)ᵀ &nbsp; b = (5, 4)ᵀ") +
          p("Multiplique a primeira equação por 1/2 e subtraia da segunda: (2 − 0,5)y = 4 − 2,5, logo y = 1. Pela primeira equação, x = 2. A solução é u = (2, 1)ᵀ.")
        ),
        S("A matriz inversa",
          p("Quando A é quadrada e invertível, A⁻¹ desfaz a transformação: A⁻¹A = AA⁻¹ = I. Multiplicando Ax = b pela inversa obtemos x = A⁻¹b. Para matrizes 2 × 2:") +
          eq('<math display="block"><mrow><msup><mi>A</mi><mrow><mo>−</mo><mn>1</mn></mrow></msup><mo>=</mo><mfrac><mn>1</mn><mrow><mi>a</mi><mi>d</mi><mo>−</mo><mi>b</mi><mi>c</mi></mrow></mfrac><mfenced open="[" close="]"><mtable><mtr><mtd><mi>d</mi></mtd><mtd><mo>−</mo><mi>b</mi></mtd></mtr><mtr><mtd><mo>−</mo><mi>c</mi></mtd><mtd><mi>a</mi></mtd></mtr></mtable></mfenced></mrow></math>', "A = [a, b; c, d], ad − bc ≠ 0.") +
          p("No exemplo A = [2, 1; 1, 2], A⁻¹ = (1/3)[2, −1; −1, 2]. Inverter cada elemento isoladamente não produz a inversa matricial.")
        ),
        S("Nem todo sistema tem solução única",
          p("Se as retas forem coincidentes, há infinitas soluções. Se forem paralelas distintas, nenhuma. Em geral, Ax = b é consistente quando b pertence à imagem de A. Se houver uma solução e o núcleo for não trivial, podemos adicionar a ela qualquer vetor do núcleo.") +
          note("Na prática numérica", "Em sistemas grandes, evita-se calcular explicitamente a inversa A⁻¹ para resolver Ax = b; métodos de fatoração direta são mais estáveis e econômicos. Um determinante muito pequeno ou uma matriz quase singular exige atenção à sensibilidade.") +
          bridge("Alguns modelos resolvem sistemas lineares diretamente. Redes neurais profundas, porém, são ajustadas por gradientes; a retropropagação não consiste em inverter a matriz de pesos.")
        )
      ],
      lab: "solve",
      quiz: [
        Q("Qual é a solução de 2x + y = 5 e x + 2y = 4?", ["(1, 2)", "(2, 1)", "(3, 0)"], 1, "Substituindo (2, 1) obtemos 2(2) + 1 = 5 e 2 + 2(1) = 4."),
        Q("Quando uma matriz A quadrada admite inversa?", ["Quando det(A) ≠ 0", "Quando todos os elementos são positivos", "Sempre"], 0, "det(A) ≠ 0 equivale a posto completo."),
        Q("Duas equações proporcionais com termos independentes também proporcionais têm:", ["Nenhuma solução", "Exatamente uma", "Infinitas soluções (retas coincidentes)"], 2, "Ambas descrevem a mesma reta, no caso de duas incógnitas com equação não trivial.")
      ],
      summary: "Uma inversa recupera entradas somente quando a transformação é bijetiva. Sistemas singulares podem ter nenhuma ou infinitas soluções."
    },
    {
      id: "definitude-formas-quadraticas",
      chapter: 12,
      title: "Definitude e formas quadráticas",
      time: "35 min",
      lead: "A expressão xᵀAx mede uma quantidade escalar associada a uma direção. Seu sinal caracteriza a matriz simétrica.",
      goals: [
        "Ler xᵀAx como uma sequência de produtos.",
        "Distinguir matriz positiva definida, semidefinida e indefinida.",
        "Relacionar curvatura, covariância e autovalores."
      ],
      sections: [
        S("De matriz a escalar",
          p("Escolha uma matriz simétrica A e um vetor não nulo x. Primeiro calcule Ax; depois tome o produto interno xᵀ(Ax). O resultado é um escalar chamado forma quadrática. Para A = [a, c; c, b] e x = (x₁, x₂)ᵀ:") +
          eq("q(x) = xᵀAx = a x₁² + 2c x₁x₂ + b x₂²") +
          p("A = [2, 0; 0, 1] retorna 2x₁² + x₂², positivo para todo x ≠ 0. Em contraste, A = [1, 0; 0, −1] retorna x₁² − x₂² e muda de sinal de acordo com a direção.")
        ),
        S("Classificação por sinais",
          tab(
            ["Tipo de A real simétrica", "Condição"],
            [
              ["Positiva definida (PD)", "q(x) > 0 para todo x ≠ 0"],
              ["Positiva semidefinida (PSD)", "q(x) ≥ 0 para todo x"],
              ["Negativa definida (ND)", "q(x) < 0 para todo x ≠ 0"],
              ["Negativa semidefinida (NSD)", "q(x) ≤ 0 para todo x"],
              ["Indefinida", "Existem direções com q > 0 e direções com q < 0"]
            ]
          ) +
          p("Uma matriz definida também é semidefinida no sentido não estrito. Observar xᵀAx ao longo de direções unitárias fornece uma interpretação geométrica; testar apenas algumas direções, porém, não prova a classificação geral.")
        ),
        S("Como verificar e para que serve",
          p("Para uma matriz real simétrica, todos os autovalores reais positivos caracterizam PD; todos não negativos caracterizam PSD. Se existe um autovalor positivo e outro negativo, a matriz é indefinida. Veremos autovalores na próxima lição.") +
          deep("Critério 2 × 2", p("Para A = [a, c; c, b], PD equivale a a > 0 e ab − c² > 0. PSD equivale a a ≥ 0, b ≥ 0 e ab − c² ≥ 0. Para matrizes simétricas de maior dimensão há critérios por menores principais, decomposições e autovalores.")) +
          bridge("Matrizes de covariância são PSD. Em funções suaves, a matriz Hessiana reúne as segundas derivadas: sua definitude ajuda a interpretar a curvatura local, mas não garante por si só mínimo global de uma função não convexa.")
        )
      ],
      lab: "definite",
      quiz: [
        Q("A = [1, 0; 0, −1] é:", ["PD", "Indefinida", "NSD"], 1, "q(e₁) = 1 e q(e₂) = −1."),
        Q("A = [1, 0; 0, 0] é PSD?", ["Sim, mas não PD", "Não", "É PD"], 0, "q(x) = x₁² ≥ 0, mas q(e₂) = 0."),
        Q("O que significa A ser PD?", ["xᵀAx ≥ 0 só em e₁", "Todos os elementos são positivos", "xᵀAx > 0 para todo x ≠ 0"], 2, "A condição envolve todas as direções não nulas.")
      ],
      summary: "Definitude classifica o sinal da forma quadrática. Para matrizes simétricas, os autovalores fornecem um critério completo."
    },
    {
      id: "autovalores-autovetores",
      chapter: 13,
      title: "Autovalores e autovetores",
      time: "45 min",
      lead: "Algumas direções especiais continuam na mesma reta após uma transformação. Essas direções revelam sua estrutura.",
      goals: [
        "Entender a equação Av = λv.",
        "Encontrar autovalores e autovetores em casos simples.",
        "Reconhecer os limites da diagonalização."
      ],
      sections: [
        S("Uma direção especial",
          p("Uma transformação geralmente muda tanto o módulo quanto a direção de um vetor. Se v ≠ 0 e Av é um múltiplo de v, chamamos v de autovetor e λ de autovalor. A direção pode ter seu sentido invertido se λ < 0 ou ser anulada se λ = 0.") +
          eq("Av = λv &nbsp; &nbsp; v ≠ 0") +
          p("Para A = [3, 0; 0, 1], e₁ é autovetor com λ = 3 e e₂ é autovetor com λ = 1. Já (1, 1)ᵀ vira (3, 1)ᵀ e não é autovetor.")
        ),
        S("Como descobrir esses números",
          p("Reorganizando a equação, obtemos (A − λI)v = 0. Para existir v ≠ 0, a matriz A − λI precisa ser singular, logo det(A − λI) = 0. Para matrizes 2 × 2, a equação característica é λ² − tr(A)λ + det(A) = 0.") +
          eq("det(A − λI) = 0") +
          p("Exemplo: A = [2, 1; 1, 2]. Temos det(A − λI) = (2 − λ)² − 1 = λ² − 4λ + 3, com raízes λ = 3 e λ = 1. Para λ = 3, v = (1, 1)ᵀ; para λ = 1, v = (1, −1)ᵀ. Qualquer múltiplo não nulo continua sendo autovetor.")
        ),
        S("Quando uma base de autovetores existe",
          p("Matrizes reais simétricas possuem uma base ortonormal de autovetores, conforme o teorema espectral: A = QΛQᵀ, em que Λ é diagonal com os autovalores. Uma matriz geral pode ter autovalores complexos ou não possuir autovetores independentes suficientes para diagonalização.") +
          deep("Decomposição e ambiguidade", p("Se os autovalores se repetem, a escolha de base no autoespaço pode não ser única. O sinal de um autovetor real também é arbitrário. Um autovalor negativo não é um valor singular negativo: valores singulares são sempre não negativos.")) +
          bridge("Na PCA, os autovetores da covariância são os eixos principais de variação dos dados, e seus autovalores são as variâncias nessas direções.")
        )
      ],
      lab: "eigen",
      quiz: [
        Q("Se Av = −2v e v ≠ 0, λ é:", ["2", "−2", "0"], 1, "O fator escalar é o autovalor; o sentido é invertido."),
        Q("Qual equação determina os autovalores?", ["det(A − λI) = 0", "det(A) = 1", "Av = 0 para todo v"], 0, "A − λI precisa ter núcleo não trivial."),
        Q("Toda matriz real quadrada possui base real de autovetores?", ["Sim", "Só se det > 0", "Não"], 2, "Uma rotação de 90° não possui autodireção real; outras matrizes podem ser defeituosas.")
      ],
      summary: "Autovalores quantificam o que ocorre em direções especiais. Matrizes reais simétricas admitem uma decomposição ortogonal completa."
    }
  ];

  chapters.forEach(item => co.lessons.push(buildLesson(item)));
})();
