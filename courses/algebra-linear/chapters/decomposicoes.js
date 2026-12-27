(() => {
  "use strict";
  const { p, eq, note, bridge, deep, Q, S, buildLesson } = window.ALGEBRA_LINEAR_HELPERS;
  const co = window.COURSE_CONTENT["algebra-linear"];

  const chapters = [
    {
      id: "pca",
      chapter: 18,
      title: "PCA: análise de componentes principais",
      time: "50 min",
      lead: "Em vez de descartar atributos arbitrariamente, podemos procurar direções que explicam a maior parte da variabilidade.",
      goals: [
        "Centralizar dados e calcular eixos principais.",
        "Relacionar variância explicada aos autovalores.",
        "Projetar e reconstruir dados em dimensão menor."
      ],
      sections: [
        S("A nuvem tem direções preferenciais",
          p("Imagine pontos distribuídos ao longo de uma faixa inclinada. Projetá-los no eixo horizontal pode perder muita informação. A PCA procura uma direção unitária na qual a projeção dos pontos centralizados tenha variância máxima. Uma segunda direção deve ser ortogonal à primeira.") +
          eq("v₁ = arg max [vᵀ S v] &nbsp; sujeito a ‖v‖₂ = 1") +
          p("A solução é um autovetor associado ao maior autovalor da matriz de covariância. O segundo maior autovalor descreve a maior variância restante em direção ortogonal, e essa ideia estende-se para d dimensões.")
        ),
        S("Procedimento em etapas",
          p("Para X com N observações nas linhas, centralizamos: Xc = X − 1μᵀ. Calculamos S = XcᵀXc / (N − 1). Obtemos autovetores ortonormais de S, ordenados pelos autovalores decrescentes, que são não negativos. Retemos k deles como colunas de Vₖ ∈ ℝᵈˣᵏ.") +
          eq("Z = Xc Vₖ &nbsp; &nbsp; X̂ = Z Vₖᵀ + 1μᵀ") +
          eq("Variância explicada acumulada = (λ₁ + … + λₖ) / (λ₁ + … + λ_d)", "Quando a variância total é positiva.") +
          p("Z tem dimensão N × k: são coordenadas novas, não necessariamente uma seleção de colunas originais. X̂ pode ser usado para visualizar o erro de reconstrução.")
        ),
        S("Quanto preservar?",
          p("A PCA minimiza o erro quadrático de reconstrução entre subespaços lineares de dimensão k para os dados centralizados. Contudo, variância elevada não garante importância para uma tarefa supervisionada. Se os atributos têm escalas muito diferentes, pode ser útil padronizá-los antes.") +
          note("Evite vazamento de dados", "Ao usar PCA em problemas supervisionados, ajuste a média, a eventual escala e os componentes apenas no conjunto de treinamento; aplique a mesma transformação à validação e ao teste, sem reajustar os componentes com os dados de teste.") +
          bridge("A PCA é uma técnica linear de redução dimensional. Diferentemente de um autoencoder não linear, seus componentes são obtidos diretamente da estrutura de variância dos dados.")
        )
      ],
      lab: "pca",
      quiz: [
        Q("O primeiro componente principal é associado a:", ["Menor autovalor", "Maior autovalor da covariância", "Primeira coluna de X"], 1, "Ele maximiza a variância da projeção unitária."),
        Q("Se Xc é N × d e Vₖ é d × k, Z tem dimensão:", ["k × N", "d × k", "N × k"], 2, "O produto matricial conserva as dimensões externas."),
        Q("Ajustar a PCA antes de dividir treino e teste pode:", ["Causar vazamento de informação", "Garantir generalização", "Não ter efeito nunca"], 0, "A transformação incorporaria estatísticas dos dados reservados para avaliação.")
      ],
      summary: "A PCA centraliza os dados, encontra eixos ortogonais de variância e projeta para uma nova base. Reduz a dimensão, mas não garante preservar informação discriminativa."
    },
    {
      id: "svd",
      chapter: 19,
      title: "SVD: decomposição em valores singulares",
      time: "50 min",
      lead: "Uma transformação linear pode ser decomposta em mudanças de base e escalas não negativas, inclusive se a matriz for retangular.",
      goals: [
        "Entender os papéis de U, Σ e Vᵀ.",
        "Interpretar valores singulares e elipses.",
        "Relacionar SVD, posto, aproximação e PCA."
      ],
      sections: [
        S("Uma sequência que explica uma transformação",
          p("Para qualquer matriz real A de dimensão m × n, existe uma decomposição em valores singulares. A forma completa possui U ∈ ℝᵐˣᵐ e V ∈ ℝⁿˣⁿ ortogonais e Σ ∈ ℝᵐˣⁿ retangular diagonal com valores singulares não negativos em ordem decrescente.") +
          eq("A = U Σ Vᵀ") +
          p("Em ℝ², pense em três operações: Vᵀ expressa a entrada em eixos apropriados; Σ escala cada coordenada; U forma a saída na base final. U e V podem incluir reflexões. Um círculo unitário torna-se elipse, ou colapsa se algum valor singular for zero.")
        ),
        S("De onde vêm os valores singulares?",
          p("AᵀA é simétrica PSD. Seus autovetores formam as colunas de V; os valores singulares σᵢ são raízes quadradas dos autovalores não negativos. Para σᵢ > 0, temos uᵢ = Avᵢ / σᵢ. As direções restantes completam uma base ortonormal.") +
          eq("AᵀA vᵢ = σᵢ² vᵢ &nbsp; &nbsp; Avᵢ = σᵢ uᵢ") +
          p("Exemplo: A = [3, 0; 0, −1]. Seus valores singulares são 3 e 1, e não 3 e −1. O sinal da segunda componente é absorvido nas bases ortogonais. O posto é o número de valores singulares estritamente positivos.")
        ),
        S("Aproximar matrizes e recuperar PCA",
          p("Na SVD reduzida, A = Σᵢ σᵢ uᵢ vᵢᵀ, somando termos de posto um. Reter os k maiores valores singulares produz uma aproximação de posto no máximo k ótima no erro de Frobenius (teorema de Eckart–Young–Mirsky). A norma de Frobenius é a raiz da soma dos quadrados de todos os elementos.") +
          eq("‖A − Aₖ‖²_F = Σᵢ₍ᵢ>k₎ σᵢ²") +
          p("Para Xc, os vetores singulares direitos são os eixos principais da PCA e λᵢ = σᵢ² / (N − 1). Valores repetidos podem tornar não única a escolha dos vetores, sem alterar a decomposição do subespaço correspondente.") +
          bridge("A SVD é usada em aproximações de baixo posto, compressão de matrizes de pesos e análise espectral. Na prática numérica empregam-se algoritmos estáveis; a demonstração 2 × 2 aqui destaca a geometria.")
        )
      ],
      lab: "svd",
      quiz: [
        Q("Valores singulares podem ser negativos?", ["Sim", "Não", "Só para reflexão"], 1, "São raízes quadradas não negativas dos autovalores de AᵀA."),
        Q("Qual é a forma usual da SVD de A?", ["UΣVᵀ", "VΣUᵀ sempre", "AᵀA"], 0, "U e V são bases ortogonais de saída e de entrada."),
        Q("Se σ₁ = 4 e σ₂ = 0, rank(A) é:", ["2", "0", "1"], 2, "Há apenas um valor singular estritamente positivo.")
      ],
      summary: "A SVD decompõe qualquer matriz real em bases ortogonais e escalas não negativas. Ela esclarece a geometria da transformação e permite aproximações de baixo posto."
    },
    {
      id: "pseudoinversa-minimos-quadrados",
      chapter: 20,
      title: "Pseudoinversa e mínimos quadrados",
      time: "50 min",
      lead: "Quando não existe uma inversa comum, ainda podemos buscar a melhor solução aproximada de um sistema.",
      goals: [
        "Calcular a pseudoinversa a partir de uma SVD.",
        "Entender mínimos quadrados e a solução de menor norma.",
        "Consolidar a álgebra linear aplicada à regressão e a redes neurais."
      ],
      sections: [
        S("O que fazer quando Ax = b não pode ser resolvido?",
          p("Se A possui mais linhas do que colunas, podem existir mais equações do que incógnitas, e as observações podem não ser perfeitamente compatíveis. Buscamos x que minimize ‖Ax − b‖₂². O vetor Ax̂ é a projeção ortogonal de b sobre o espaço das colunas de A.") +
          eq("x̂ = arg minₓ ‖Ax − b‖₂²") +
          p("Se A possui colunas linearmente independentes, a solução é única e satisfaz AᵀAx̂ = Aᵀb. A expressão (AᵀA)⁻¹Aᵀb vale nesse caso, mas formar explicitamente as equações normais pode prejudicar a estabilidade numérica.")
        ),
        S("Pseudoinversa de Moore–Penrose",
          p("Se A = UΣVᵀ, construímos Σ⁺ transpondo a diagonal retangular, substituindo os valores singulares positivos por seus recíprocos e mantendo zeros como zeros. A⁺ tem dimensão n × m quando A é m × n.") +
          eq("A⁺ = VΣ⁺Uᵀ &nbsp; &nbsp; x̂ = A⁺b") +
          p("Esse x̂ minimiza o resíduo e, quando existem várias soluções de mínimos quadrados, é a de menor norma euclidiana. Quando A é quadrada e invertível, A⁺ = A⁻¹.") +
          deep("Quatro propriedades", p("A pseudoinversa única satisfaz AA⁺A = A, A⁺AA⁺ = A⁺, (AA⁺)ᵀ = AA⁺ e (A⁺A)ᵀ = A⁺A. Em cálculos numéricos aproximados, valores singulares muito pequenos podem ser truncados conforme uma tolerância definida."))
        ),
        S("Aplicação: ajuste de uma reta",
          p("Considere os pontos (0, 1), (1, 3) e (2, 2). Desejamos ajustar y ≈ β₀ + β₁t. Escrevemos A com linhas [1, tᵢ], b com os valores observados e x = (β₀, β₁)ᵀ. São três equações para dois parâmetros.") +
          eq("A = [1, 0; 1, 1; 1, 2] &nbsp; b = (1, 3, 2)ᵀ") +
          p("Os mínimos quadrados produzem β₀ = 1,5 e β₁ = 0,5, com predições (1,5; 2; 2,5) e resíduo b − Ax = (−0,5; 1; −0,5). A soma dos quadrados dos resíduos é 1,5. No laboratório, altere os dados e compare com o caso de colunas dependentes.") +
          bridge("A regressão linear pode ser resolvida por mínimos quadrados. Uma rede multicamada não linear, em geral, não admite solução fechada por pseudoinversa e requer otimização iterativa. Esta trilha prepara a leitura de Wx + b, gradientes, PCA e decomposições matriciais.") +
          note("Você concluiu a trilha", "Agora você consegue interpretar a organização dos dados, multiplicação matricial, transformações geométricas, sistemas lineares, autovalores, métricas, covariância e decomposições. O próximo passo natural é aprofundar cálculo diferencial e otimização.")
        )
      ],
      lab: "pseudo",
      quiz: [
        Q("Qual dimensão tem A⁺ quando A é 3 × 2?", ["3 × 2", "2 × 3", "3 × 3"], 1, "A pseudoinversa opera com as dimensões invertidas."),
        Q("Quando há várias soluções de mínimos quadrados, A⁺b escolhe:", ["A de maior norma", "Uma aleatória", "A de menor norma euclidiana"], 2, "Essa é uma propriedade fundamental da pseudoinversa de Moore–Penrose."),
        Q("Para b fora da imagem de A, Ax̂ por mínimos quadrados é:", ["A projeção de b sobre a imagem de A", "Sempre b", "Sempre zero"], 0, "A projeção ortogonal minimiza a distância euclidiana ao alvo.")
      ],
      summary: "A pseudoinversa generaliza a inversa e encontra a solução de mínimos quadrados de menor norma, concluindo o percurso dos objetos básicos às decomposições matriciais."
    }
  ];

  chapters.forEach(item => co.lessons.push(buildLesson(item)));
})();
