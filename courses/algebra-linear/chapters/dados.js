(() => {
  "use strict";
  const { p, eq, note, bridge, tab, Q, S, buildLesson } = window.ALGEBRA_LINEAR_HELPERS;
  const co = window.COURSE_CONTENT["algebra-linear"];

  const chapters = [
    {
      id: "normas-metricas",
      chapter: 14,
      title: "Normas e métricas de distância",
      time: "40 min",
      lead: "Há várias maneiras de medir o tamanho de uma diferença. A escolha muda a geometria do problema.",
      goals: [
        "Calcular as normas L1, L2 e L∞.",
        "Construir uma distância a partir de uma norma.",
        "Distinguir norma, métrica e medidas de discrepância."
      ],
      sections: [
        S("Uma norma transforma um vetor em um tamanho",
          p("Uma norma precisa ser não negativa, valer zero somente no vetor nulo, obedecer à homogeneidade ‖cx‖ = |c|‖x‖ e à desigualdade triangular ‖x + y‖ ≤ ‖x‖ + ‖y‖. As normas Lₚ para p ≥ 1 são exemplos clássicos.") +
          eq('<math display="block"><mrow><msub><mrow><mo>∥</mo><mi>x</mi><mo>∥</mo></mrow><mi>p</mi></msub><mo>=</mo><msup><mfenced><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>n</mi></munderover><msup><mfenced open="|" close="|"><msub><mi>x</mi><mi>i</mi></msub></mfenced><mi>p</mi></msup></mfenced><mfrac><mn>1</mn><mi>p</mi></mfrac></msup></mrow></math>', "p ≥ 1; L∞ é o máximo dos valores absolutos.") +
          tab(
            ["Norma", "Fórmula", "x = (3, 4)"],
            [
              ["L1", "Σ|xᵢ|", "7"],
              ["L2", "√Σxᵢ²", "5"],
              ["L∞", "maxᵢ|xᵢ|", "4"]
            ]
          )
        ),
        S("Distância entre dois pontos",
          p("Para medir a diferença entre x e y, usamos d(x, y) = ‖x − y‖. L1 gera a distância de Manhattan, L2 a distância euclidiana e L∞ a distância de Chebyshev. Em dois eixos, suas bolas unitárias são um losango, um círculo e um quadrado, respectivamente.") +
          eq("dₚ(x, y) = ‖x − y‖ₚ") +
          p("Para x = (1, 2) e y = (4, 6), a diferença é (−3, −4), então d₁ = 7, d₂ = 5 e d∞ = 4. A distância não depende da ordem dos pontos.")
        ),
        S("Nem toda medida é norma ou distância",
          p("O chamado L0 conta quantas componentes são não nulas; não é norma, pois não obedece à homogeneidade. O quadrado da norma L2 também não é uma norma. Métricas exigem simetria, identidade de indiscerníveis, não negatividade e desigualdade triangular.") +
          note("Similaridade não é distância", "A similaridade cosseno mede o ângulo entre vetores não nulos. A expressão 1 − cos θ não é uma métrica em geral; a divergência KL também não é uma métrica.") +
          bridge("A regularização L1 usa a soma dos módulos; a regularização L2 frequentemente penaliza a soma dos quadrados. Distâncias entre vetores de representação dependem da escala e da medida escolhida.")
        )
      ],
      lab: "norm",
      quiz: [
        Q("Para (−3, 4), ‖x‖₁ é:", ["1", "7", "5"], 1, "|−3| + |4| = 7."),
        Q("Para o mesmo vetor, ‖x‖∞ é:", ["4", "7", "25"], 0, "Maior magnitude entre as componentes."),
        Q("L2 ao quadrado é norma?", ["Sim", "Apenas em duas dimensões", "Não"], 2, "‖cx‖₂² = c²‖x‖₂², e não |c|‖x‖₂².")
      ],
      summary: "Normas fornecem tamanhos; a norma da diferença fornece uma métrica. Diferentes medidas definem diferentes geometrias de vizinhança."
    },
    {
      id: "covariancia-correlacao",
      chapter: 15,
      title: "Covariância e correlação",
      time: "45 min",
      lead: "Uma nuvem de pontos pode variar mais em certas direções do que em outras. A covariância organiza essa informação.",
      goals: [
        "Centralizar observações pela média.",
        "Calcular covariância e interpretar seu sinal.",
        "Construir uma matriz de covariância amostral."
      ],
      sections: [
        S("Retirar a posição média",
          p("Considere N observações com d atributos, organizadas nas linhas de X ∈ ℝᴺˣᵈ. A média μ de cada atributo é calculada sobre as N observações. Subtraímos μ de cada observação para obter Xc. A nuvem desloca-se para ficar centrada na origem; as diferenças entre os pontos não mudam.") +
          eq("μⱼ = (1/N) Σᵢ xᵢⱼ &nbsp; &nbsp; xᶜᵢⱼ = xᵢⱼ − μⱼ") +
          p("Por exemplo, os pontos (0, 1), (1, 2) e (2, 3) têm média (1, 2). Centralizados, tornam-se (−1, −1), (0, 0) e (1, 1).")
        ),
        S("Covariância mede variação conjunta",
          p("Se dois atributos tendem a ficar acima ou abaixo da média juntos, o produto de seus desvios tende a ser positivo. Se um cresce enquanto o outro diminui, tende a ser negativo. A covariância amostral usa N − 1 no denominador (N ≥ 2).") +
          eq('<math display="block"><mrow><msub><mi>S</mi><mrow><mi>j</mi><mi>k</mi></mrow></msub><mo>=</mo><mfrac><mn>1</mn><mrow><mi>N</mi><mo>−</mo><mn>1</mn></mrow></mfrac><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>N</mi></munderover><mo>(</mo><msub><mi>x</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>−</mo><msub><mi>μ</mi><mi>j</mi></msub><mo>)</mo><mo>(</mo><msub><mi>x</mi><mrow><mi>i</mi><mi>k</mi></mrow></msub><mo>−</mo><msub><mi>μ</mi><mi>k</mi></msub><mo>)</mo></mrow></math>') +
          eq("S = (Xcᵀ Xc) / (N − 1) &nbsp; &nbsp; S ∈ ℝᵈˣᵈ") +
          p("Para os três pontos anteriores, S = [1, 1; 1, 1]. Os elementos da diagonal são variâncias; fora da diagonal estão as covariâncias. A versão descritiva populacional utiliza N em vez de N − 1.")
        ),
        S("Correlação e propriedades",
          p("A correlação linear de Pearson é ρ = S₁₂ / √(S₁₁ S₂₂), quando ambas as variâncias são positivas. Ela varia entre −1 e 1 e não depende da unidade de escala positiva dos atributos. Correlação zero não exclui relações não lineares; correlação não implica causalidade.") +
          p("S é simétrica e PSD, pois zᵀSz = ‖Xc z‖₂² / (N − 1) ≥ 0. Se há atributos redundantes ou poucas observações, S pode ser singular.") +
          bridge("A PCA usa a covariância para descobrir direções de maior variância. A normalização das entradas e a variabilidade dos atributos influenciam diretamente o treinamento.")
        )
      ],
      lab: "cov",
      quiz: [
        Q("Ao centralizar as colunas de X, o que ocorre com sua média?", ["Fica zero", "Fica um", "Varia conforme a ordem"], 0, "Subtraímos a média de cada atributo de todos os seus valores."),
        Q("Qual a dimensão da matriz S para N amostras e d atributos?", ["N × N", "d × d", "N × d"], 1, "A matriz descreve covariâncias entre os d atributos."),
        Q("Covariância zero garante independência em geral?", ["Sim", "Só se d = 2", "Não"], 2, "Pode haver dependência não linear mesmo com covariância zero.")
      ],
      summary: "Covariância descreve a variância de cada atributo e o modo como variam juntos. Ela conecta um conjunto de dados a uma matriz simétrica PSD."
    },
    {
      id: "distancia-mahalanobis",
      chapter: 16,
      title: "Distância de Mahalanobis",
      time: "35 min",
      lead: "Se os dados já variam muito em uma direção, uma diferença nessa direção pode ser menos surpreendente.",
      goals: [
        "Distinguir a distância euclidiana da distância ponderada pela covariância.",
        "Interpretar elipses de mesma distância.",
        "Reconhecer a necessidade de covariância invertível (ou regularização)."
      ],
      sections: [
        S("O contexto da nuvem importa",
          p("Em uma nuvem alongada, dois deslocamentos de mesmo módulo euclidiano podem ter significados diferentes: um segue a direção mais variável, outro atravessa uma direção estreita. A distância de Mahalanobis considera a escala e a correlação dos atributos.") +
          eq('<math display="block"><mrow><msub><mi>d</mi><mi>M</mi></msub><mo>(</mo><mi>x</mi><mo>,</mo><mi>y</mi><mo>)</mo><mo>=</mo><msqrt><msup><mrow><mo>(</mo><mi>x</mi><mo>−</mo><mi>y</mi><mo>)</mo></mrow><mi>T</mi></msup><msup><mi>S</mi><mrow><mo>−</mo><mn>1</mn></mrow></msup><mo>(</mo><mi>x</mi><mo>−</mo><mi>y</mi><mo>)</mo></msqrt></mrow></math>', "S simétrica positiva definida, usualmente uma matriz de covariância.") +
          p("Se S = I, a expressão volta a ser a distância euclidiana. Se S é diagonal, cada diferença é normalizada por seu desvio padrão.")
        ),
        S("Um exemplo concreto",
          p("Com S = [4, 0; 0, 1] e ponto de referência na origem, o deslocamento (2, 0) tem distância euclidiana 2 e distância de Mahalanobis 1. Já (0, 2) tem distância euclidiana 2 e Mahalanobis 2, pois o primeiro atributo varia mais.") +
          eq("dᴹ² = d₁² / 4 + d₂² &nbsp; (S diagonal do exemplo)") +
          p("Quando S possui covariâncias não nulas, a elipse gira. As curvas de mesma distância são elipses cujas orientações e comprimentos dependem dos autovetores e autovalores de S.")
        ),
        S("Quando o cálculo é válido",
          p("Se S for singular, a inversa comum não existe. Uma estratégia é usar S + λI com λ > 0 para regularizar uma covariância PSD; outra, em contextos apropriados, é empregar a pseudoinversa, sabendo que direções anuladas podem tornar a medida uma pseudométrica. Não se deve tratar a singularidade como mero erro de arredondamento.") +
          bridge("Essa medida aparece em detecção de anomalias, classificação estatística e análise de características. Ela complementa, mas não substitui, a avaliação de generalização.")
        )
      ],
      lab: "mahal",
      quiz: [
        Q("Se S = I, a distância de Mahalanobis coincide com:", ["Manhattan", "Euclidiana", "Divergência KL"], 1, "A inversa de I é I; a expressão torna-se a norma L2 da diferença."),
        Q("Com S = [4, 0; 0, 1] e d = (2, 0), d_M vale:", ["1", "2", "4"], 0, "√(4/4) = 1."),
        Q("Para S singular, podemos usar diretamente S⁻¹?", ["Sim", "Só se d for pequeno", "Não"], 2, "A inversa não existe; é necessário tratamento apropriado.")
      ],
      summary: "Mahalanobis transforma distâncias usando a geometria da covariância. Exige cuidado quando a covariância é singular ou mal condicionada."
    },
    {
      id: "divergencia-kl",
      chapter: 17,
      title: "Divergência de Kullback–Leibler",
      time: "30 min",
      lead: "As probabilidades também formam vetores, mas compará-las exige respeitar sua interpretação.",
      goals: [
        "Comparar distribuições discretas de probabilidade.",
        "Interpretar a divergência KL e sua assimetria.",
        "Relacionar KL à entropia cruzada sem confundi-la com distância."
      ],
      sections: [
        S("Duas distribuições para os mesmos eventos",
          p("Imagine dois eventos, chuva e não chuva. A distribuição P atribui 0,8 e 0,2; Q atribui 0,5 e 0,5. Ambas têm probabilidades não negativas que somam 1. A divergência KL mede a discrepância de P em relação a Q.") +
          eq('<math display="block"><mrow><msub><mi>D</mi><mi>KL</mi></msub><mo>(</mo><mi>P</mi><mo>∥</mo><mi>Q</mi><mo>)</mo><mo>=</mo><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>C</mi></munderover><msub><mi>p</mi><mi>i</mi></msub><mi>ln</mi><mfrac><msub><mi>p</mi><mi>i</mi></msub><msub><mi>q</mi><mi>i</mi></msub></mfrac></mrow></math>', "Usamos logaritmo natural, em nats.") +
          p("Para p = (0,8; 0,2) e q = (0,5; 0,5), KL ≈ 0,1927. Inverter a ordem resulta em ≈ 0,2231. Termos individuais podem ser negativos, mas a soma é sempre não negativa.")
        ),
        S("Casos extremos e interpretação",
          p("Se pᵢ = 0, o termo correspondente é definido como zero. Se pᵢ > 0 e qᵢ = 0, a divergência é +∞. Temos KL = 0 quando as distribuições coincidem. KL não é uma métrica: em geral não é simétrica e não satisfaz a desigualdade triangular.") +
          note("Não confundir", "Não é correto chamar KL de norma vetorial. Trata-se de uma divergência entre distribuições, na qual a ordem P ∥ Q importa.")
        ),
        S("A conexão com entropia cruzada",
          p("A entropia H(P) = −Σ pᵢ ln(pᵢ) descreve a incerteza de P. A entropia cruzada H(P, Q) = −Σ pᵢ ln(qᵢ) compara P com Q. Vale H(P, Q) = H(P) + D_KL(P ∥ Q). Se P permanece fixa, minimizar a entropia cruzada equivale a minimizar KL em relação a Q.") +
          bridge("Na classificação, o alvo em codificação one-hot é uma distribuição concentrada na classe correta. Sua entropia é zero, de modo que a entropia cruzada reduz-se a −ln da probabilidade atribuída a essa classe.")
        )
      ],
      lab: "kl",
      quiz: [
        Q("KL(P ∥ Q) é sempre igual a KL(Q ∥ P)?", ["Sim", "Não", "Somente para distribuições binárias"], 1, "A ordem altera os pesos e os logaritmos."),
        Q("Se P = Q, KL é:", ["1", "0", "−1"], 1, "Todos os termos positivos de P têm ln(1) = 0."),
        Q("Se pᵢ > 0 e qᵢ = 0, o termo corresponde a:", ["+∞", "0", "−∞"], 0, "Q atribui probabilidade nula a um evento que P considera possível.")
      ],
      summary: "KL compara distribuições de forma assimétrica. Minimizar entropia cruzada com alvo fixo equivale a minimizar KL em relação à previsão."
    }
  ];

  chapters.forEach(item => co.lessons.push(buildLesson(item)));
})();
