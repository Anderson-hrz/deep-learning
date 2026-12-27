(() => {
  "use strict";
  const { p, eq, note, bridge, tab, Q, S, buildLesson } = window.ALGEBRA_LINEAR_HELPERS;
  const co = window.COURSE_CONTENT["algebra-linear"];

  const chapters = [
    {
      id: "escalares-vetores-matrizes-tensores",
      chapter: 1,
      title: "Escalares, vetores, matrizes e tensores",
      time: "25 min",
      lead: "Organizar grandezas relacionadas em estruturas numéricas é o primeiro passo para operar com vários dados simultaneamente na matemática.",
      goals: [
        "Distinguir escalares, vetores, matrizes e estruturas com mais eixos.",
        "Ler dimensões e índices sem confundir linha com coluna.",
        "Relacionar cada objeto matemático a medidas e tabelas reais."
      ],
      sections: [
        S("Uma observação pode reunir vários números",
          p("Imagine um conjunto de medições em uma sala: primeiro registramos apenas a temperatura, 24. Se também registrarmos a umidade (60) e a luminosidade (300), passamos a ter três grandezas numéricas relacionadas. Na matemática, organizamos esses números conforme quantas direções (ou <strong>eixos</strong>) usamos para estruturá-los:") +
          tab(["Objeto", "Exemplo", "Dimensão / Forma"], [
            ["Escalar", "24", "Um único número (0 eixos)"],
            ["Vetor", "(24, 60, 300)ᵀ", "3 × 1 (1 eixo com 3 componentes)"],
            ["Matriz", "3 observações × 3 grandezas", "3 × 3 (2 eixos: linhas × colunas)"],
            ["Arranjo de ordem 3", "Grade colorida: altura × largura × canais", "H × W × C (3 eixos)"]
          ], "notation-table") +
          p("A <strong>forma</strong> (ou dimensão por eixo) informa quantos elementos existem em cada direção. A <strong>ordem</strong> (quantidade de eixos) não deve ser confundida com o <em>posto</em> de uma matriz, conceito que estudaremos mais adiante.")
        ),
        S("A linguagem da álgebra linear",
          p("Na notação matemática deste curso, vetores são sempre escritos como <strong>colunas</strong>. Escrevemos <b>x</b> ∈ ℝⁿ quando <b>x</b> possui <i>n</i> componentes reais. Uma matriz <b>A</b> ∈ ℝᵐˣⁿ possui <i>m</i> linhas e <i>n</i> colunas, e o símbolo <i>a</i>ᵢⱼ identifica o número na <strong>linha <i>i</i></strong> e na <strong>coluna <i>j</i></strong>:") +
          eq("<b>x</b> = (x₁, x₂, …, xₙ)ᵀ &nbsp; &nbsp; <b>A</b> = [aᵢⱼ]", "ᵀ indica transposição (troca entre linha e coluna); ℝ é o conjunto dos números reais.") +
          p("Os índices matemáticos começam sempre em <strong>1</strong>: a primeira posição de um vetor é <i>x</i>₁ e o elemento superior esquerdo de uma matriz é <i>a</i>₁₁. Um vetor-coluna com <i>n</i> entradas tem dimensão <i>n</i> × 1, enquanto sua transposta (um vetor-linha) tem dimensão 1 × <i>n</i>.")
        ),
        S("Estruturas com três ou mais eixos",
          p("Quando empilhamos várias matrizes do mesmo tamanho, obtemos uma estrutura de <strong>3 eixos</strong> — por exemplo, 4 linhas × 5 colunas × 3 planos. Empilhando 8 dessas estruturas, chegamos a 4 eixos (8 × 4 × 5 × 3). Em qualquer caso, a quantidade total de números é o produto dos tamanhos de cada eixo: 8 × 4 × 5 × 3 = 480 elementos.") +
          note("Atenção à terminologia", "Em ciência de dados e aprendizado de máquina, costuma-se chamar de <em>tensor</em> qualquer grade numérica com múltiplos eixos. O conceito abstrato de tensor na geometria diferencial é mais específico; nesta trilha trabalhamos com a organização por eixos e índices.") +
          bridge("A entrada de uma rede neural densa é um vetor-coluna; os pesos de cada camada formam matrizes. Conjuntos de imagens e lotes de dados exigem estruturas com três ou quatro eixos.")
        )
      ],
      lab: "shape",
      quiz: [
        Q("Qual é a dimensão de uma matriz com 3 linhas e 5 colunas?", ["5 × 3", "3 × 5", "15"], 1, "Na convenção matricial, o primeiro número indica a quantidade de linhas e o segundo indica a quantidade de colunas."),
        Q("Uma estrutura de dimensões 4 × 6 × 3 contém quantos números no total?", ["13", "24", "72"], 2, "Multiplicamos os tamanhos dos três eixos: 4 × 6 × 3 = 72."),
        Q("Qual é a dimensão de um vetor-coluna com 4 componentes?", ["4 × 1", "1 × 4", "4 × 4"], 0, "Um vetor-coluna possui 4 linhas e 1 coluna.")
      ],
      summary: "A dimensão informa como os números estão agrupados em eixos. Índices localizam cada entrada (linha antes de coluna), e a orientação entre linha e coluna precisa ser explícita nas operações matriciais."
    },
    {
      id: "operacoes-elemento-a-elemento",
      chapter: 2,
      title: "Operações elemento a elemento e expansão de dimensões",
      time: "30 min",
      lead: "Veja como duas matrizes de mesma forma são combinadas posição por posição e por que nem todo produto é uma multiplicação matricial.",
      goals: [
        "Efetuar somas, subtrações e produtos componente a componente.",
        "Reconhecer o produto de Hadamard (⊙).",
        "Entender a regra de expansão compatível (broadcasting) e reconhecer dimensões incompatíveis."
      ],
      sections: [
        S("Operar na mesma posição",
          p("Quando duas matrizes <b>A</b> e <b>B</b> têm exatamente o mesmo número de linhas e de colunas, somá-las significa combinar os números que ocupam a <strong>mesma posição</strong> (<i>i</i>, <i>j</i>). O mesmo vale para a subtração e para o produto elemento a elemento, conhecido como <strong>produto de Hadamard</strong>:") +
          eq("(A + B)ᵢⱼ = aᵢⱼ + bᵢⱼ &nbsp; &nbsp; (A ⊙ B)ᵢⱼ = aᵢⱼ bᵢⱼ", "⊙ indica o produto de Hadamard (posição por posição).") +
          p("Para A = [1, 2; 3, 4] e B = [2, 5; 1, 3], temos A + B = [3, 7; 4, 7] e A ⊙ B = [2, 10; 3, 12]. O produto matricial AB, estudado na lição 06, segue outra regra completamente diferente.")
        ),
        S("Multiplicação por escalar e expansão compatível (broadcasting)",
          p("Multiplicar uma matriz por um escalar <i>c</i> equivale a multiplicar todas as suas entradas por <i>c</i>. Mais geralmente, quando combinamos uma matriz com um vetor que tem o mesmo número de colunas (ou o mesmo número de linhas), podemos estender esse vetor repetindo seus valores ao longo do eixo de tamanho 1 — convenção chamada <strong>broadcasting</strong>:") +
          tab(["Forma de A", "Forma de B", "Resultado da combinação"], [
            ["2 × 3", "Escalar", "2 × 3 — mesmo escalar aplicado a todas as células"],
            ["2 × 3", "1 × 3 (linha)", "2 × 3 — vetor repetido em cada linha"],
            ["2 × 3", "2 × 1 (coluna)", "2 × 3 — valor repetido ao longo das colunas"],
            ["2 × 3", "1 × 2", "Incompatível — eixos finais 3 e 2 não coincidem"]
          ], "notation-table") +
          p("A regra de compatibilidade compara os eixos da direita para a esquerda: em cada eixo, os tamanhos devem ser <strong>iguais</strong> ou um deles deve valer <strong>1</strong>. Quando essa condição falha, a operação não está definida.")
        ),
        S("Por que isso aparece tanto em análise de dados?",
          p("Ao centralizar uma tabela de dados <b>X</b> com <i>N</i> observações nas linhas e <i>d</i> atributos nas colunas, subtraímos de cada coluna a sua respectiva média — um vetor de comprimento <i>d</i> repetido igualmente em todas as <i>N</i> linhas. A mesma ideia ocorre ao somar um vetor de vieses a um conjunto de resultados.") +
          note("Cuidado matemático", "Em divisões elemento a elemento, denominadores nulos tornam o resultado indefinido. Além disso, lembre que broadcasting é uma notação abreviada para repetição de vetores, não uma alteração das regras da multiplicação matricial.") +
          bridge("Na retropropagação de uma rede neural, a derivada da função de ativação multiplica as sensibilidades elemento a elemento (⊙). Já a combinação linear da camada usa produto matricial, não Hadamard.")
        )
      ],
      lab: "array",
      quiz: [
        Q("Se A e B têm dimensão 2 × 3, qual é a dimensão de A ⊙ B?", ["2 × 3", "3 × 2", "2 × 2"], 0, "Cada célula de A ⊙ B combina exatamente a célula correspondente de A com a de B."),
        Q("Qual forma pode ser somada por expansão compatível a uma matriz 2 × 3?", ["1 × 5", "1 × 2", "2 × 1"], 2, "O eixo das colunas vale 1 e se repete nas 3 colunas, enquanto o número de linhas (2) coincide."),
        Q("Para a = 2 e b = 3 na mesma posição (i, j), qual é o resultado no produto de Hadamard?", ["5", "6", "1"], 1, "O produto de Hadamard multiplica os elementos correspondentes: 2 × 3 = 6.")
      ],
      summary: "Operações elemento a elemento preservam a correspondência exata das posições. A expansão compatível repete escalares ou vetores quando os eixos concordam ou valem 1; a multiplicação matricial é outra operação."
    },
    {
      id: "vetores-modulo-direcao",
      chapter: 3,
      title: "Vetores, módulo e direção",
      time: "35 min",
      lead: "Uma lista de dois números também pode ser interpretada como uma seta no plano. Vamos dar significado geométrico às operações vetoriais.",
      goals: [
        "Somar e subtrair vetores e multiplicá-los por escalares.",
        "Calcular o módulo euclidiano e normalizar um vetor não nulo.",
        "Distinguir ponto, deslocamento e vetor-coluna."
      ],
      sections: [
        S("De coordenadas a deslocamentos",
          p("Em um plano com dois eixos, o vetor <b>u</b> = (3, 2)ᵀ representa um deslocamento de três unidades na horizontal e duas na vertical. Quando desenhamos a seta partindo da origem (0, 0), sua ponta coincide com essas coordenadas. Podemos transladar a seta pelo plano sem alterar o deslocamento que ela representa:") +
          eq("<b>u</b> + <b>v</b> = (u₁ + v₁, u₂ + v₂)ᵀ &nbsp; &nbsp; c <b>u</b> = (cu₁, cu₂)ᵀ") +
          p("Para <b>u</b> = (3, 2)ᵀ e <b>v</b> = (−1, 1)ᵀ, a soma é (2, 3)ᵀ. Geometricamente, basta apoiar a base de <b>v</b> na ponta de <b>u</b>: a seta resultante liga a origem à ponta final. Subtrair <b>v</b> equivale a somar −<b>v</b>.")
        ),
        S("O comprimento da seta (módulo euclidiano)",
          p("O comprimento — ou <strong>módulo euclidiano</strong> — decorre diretamente do teorema de Pitágoras. Em <i>n</i> dimensões, elevamos cada componente ao quadrado, somamos e extraímos a raiz quadrada:") +
          eq('<math display="block"><mrow><mo>∥</mo><mi>u</mi><msub><mo>∥</mo><mn>2</mn></msub><mo>=</mo><msqrt><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>n</mi></munderover><msup><msub><mi>u</mi><mi>i</mi></msub><mn>2</mn></msup></msqrt></mrow></math>') +
          p("Se <b>u</b> = (3, 4)ᵀ, temos ‖<b>u</b>‖₂ = √(3² + 4²) = 5. Dividindo <b>u</b> pelo seu módulo obtemos o <strong>vetor unitário</strong> û = <b>u</b> / ‖<b>u</b>‖₂ = (0,6; 0,8)ᵀ, que preserva direção e sentido com comprimento exatamente igual a 1. Para o vetor nulo <b>0</b>, essa divisão não existe.")
        ),
        S("O efeito geométrico do escalar",
          p("Multiplicar um vetor por 2 dobra seu comprimento sem mudar o sentido. Multiplicar por −1 inverte o sentido mantendo o comprimento. Multiplicar por 0 gera o vetor nulo. Transpor <b>u</b> converte a coluna em linha sem alterar seus componentes.") +
          note("Escala nos dados", "Em um vetor de grandezas físicas como (temperatura, preço, idade), cada eixo possui uma unidade distinta. A geometria continua válida, mas a escolha de unidades altera comprimentos e distâncias.") +
          bridge("As representações internas de uma rede neural são vetores. Normalização e escalas afetam diretamente os valores que atravessam camadas e medidas de similaridade.")
        )
      ],
      lab: "vectors",
      quiz: [
        Q("Para u = (3, 2)ᵀ e v = (−1, 1)ᵀ, quanto vale u + v?", ["(4, 1)ᵀ", "(2, 3)ᵀ", "(3, 2)ᵀ"], 1, "Somamos componente a componente: 3 + (−1) = 2 e 2 + 1 = 3."),
        Q("Qual é o módulo euclidiano de (6, 8)ᵀ?", ["14", "100", "10"], 2, "‖u‖₂ = √(6² + 8²) = √(36 + 64) = √100 = 10."),
        Q("Qual é o vetor unitário associado a (0, 0)ᵀ?", ["Não existe nessa direção", "(1, 1)ᵀ", "(0, 0)ᵀ"], 0, "Não é possível dividir um vetor de módulo zero pelo próprio zero.")
      ],
      summary: "A álgebra vetorial traduz-se geometricamente em deslocamentos e mudanças de escala. Normalizar separa direção de comprimento sempre que o vetor é não nulo."
    },
    {
      id: "produto-interno-angulo-projecao",
      chapter: 4,
      title: "Produto interno, ângulo e projeção",
      time: "40 min",
      lead: "Como medir o quanto duas direções se alinham? O produto interno responde a essa pergunta com um único número.",
      goals: [
        "Calcular o produto interno e interpretar seu sinal.",
        "Relacionar produto interno, ângulo, norma e ortogonalidade.",
        "Projetar um vetor sobre uma direção dada."
      ],
      sections: [
        S("Multiplicar pares correspondentes e somar",
          p("Dois vetores de mesmo comprimento podem ser combinados em um único escalar multiplicando cada par de componentes da mesma posição e somando todos os produtos. Para <b>u</b> = (3, 2)ᵀ e <b>v</b> = (2, 1)ᵀ, o produto interno vale 3 × 2 + 2 × 1 = 8:") +
          eq('<math display="block"><mrow><mi>u</mi><mo>·</mo><mi>v</mi><mo>=</mo><msup><mi>u</mi><mi>T</mi></msup><mi>v</mi><mo>=</mo><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>n</mi></munderover><msub><mi>u</mi><mi>i</mi></msub><msub><mi>v</mi><mi>i</mi></msub></mrow></math>') +
          p("Em notação matricial, multiplicamos um vetor-linha (1 × <i>n</i>) por um vetor-coluna (<i>n</i> × 1), resultando em um escalar (1 × 1).")
        ),
        S("O sinal carrega informação geométrica",
          p("Geometricamente, o produto interno conecta os comprimentos dos dois vetores ao cosseno do ângulo θ entre eles:") +
          eq("<b>u</b> · <b>v</b> = ‖<b>u</b>‖₂ ‖<b>v</b>‖₂ cos θ") +
          p("Para vetores não nulos, cos θ = (<b>u</b> · <b>v</b>) / (‖<b>u</b>‖₂ ‖<b>v</b>‖₂). Produto positivo indica ângulo agudo (mesmo sentido geral); zero indica ângulo reto (vetores <strong>ortogonais</strong>); negativo indica ângulo obtuso (sentidos opostos). Para o vetor nulo não definimos ângulo.") +
          tab(["u", "v", "u · v", "Relação geométrica"], [
            ["(2, 0)ᵀ", "(3, 0)ᵀ", "+6", "Mesma direção e sentido (0°)"],
            ["(2, 0)ᵀ", "(0, 3)ᵀ", "0", "Perpendiculares / ortogonais (90°)"],
            ["(2, 0)ᵀ", "(−3, 0)ᵀ", "−6", "Sentidos opostos (180°)"]
          ])
        ),
        S("Projeção ortogonal: a sombra em uma direção",
          p("A <strong>projeção</strong> de <b>u</b> sobre <b>v</b> é o vetor na reta definida por <b>v</b> mais próximo da ponta de <b>u</b>. O vetor resíduo <b>r</b> = <b>u</b> − projᵥ <b>u</b> é sempre perpendicular a <b>v</b>:") +
          eq('<math display="block"><mrow><msub><mi>proj</mi><mi>v</mi></msub><mi>u</mi><mo>=</mo><mfrac><mrow><msup><mi>u</mi><mi>T</mi></msup><mi>v</mi></mrow><mrow><msup><mi>v</mi><mi>T</mi></msup><mi>v</mi></mrow></mfrac><mi>v</mi><mo>,</mo><mspace width="0.7em"/><mi>v</mi><mo>≠</mo><mn>0</mn></mrow></math>') +
          p("Por exemplo, projetando <b>u</b> = (3, 2)ᵀ sobre <b>v</b> = (2, 0)ᵀ, obtemos o fator 6 / 4 = 1,5, a projeção (3, 0)ᵀ e o resíduo ortogonal (0, 2)ᵀ.") +
          bridge("O produto interno é o núcleo de cada neurônio artificial e compara representações vetoriais; projeções ortogonais são a base geométrica da PCA e dos mínimos quadrados.")
        )
      ],
      lab: "dot",
      quiz: [
        Q("Qual é o produto interno de (1, 2)ᵀ e (3, 4)ᵀ?", ["(3, 8)ᵀ", "11", "10"], 1, "1 × 3 + 2 × 4 = 3 + 8 = 11."),
        Q("Se dois vetores não nulos têm produto interno igual a zero, qual é o ângulo entre eles?", ["0°", "180°", "90°"], 2, "cos θ = 0 corresponde a 90° (vetores ortogonais)."),
        Q("Qual é a projeção de (2, 5)ᵀ sobre (1, 0)ᵀ?", ["(2, 0)ᵀ", "(0, 5)ᵀ", "(2, 5)ᵀ"], 0, "A projeção sobre o eixo horizontal preserva apenas a componente horizontal.")
      ],
      summary: "O produto interno resume alinhamento em um único escalar. A projeção extrai a parcela de um vetor ao longo de outra direção, deixando um resíduo perpendicular."
    },
    {
      id: "outros-produtos",
      chapter: 5,
      title: "Produtos externo, vetorial e de Kronecker",
      time: "35 min",
      lead: "Há várias maneiras de multiplicar vetores e matrizes; o tipo e a dimensão do resultado dependem da operação escolhida.",
      goals: [
        "Diferenciar produto interno (escalar) de produto externo (matriz).",
        "Entender o produto vetorial em ℝ³ e seu significado de área.",
        "Interpretar o produto de Kronecker como construção por blocos."
      ],
      sections: [
        S("Produto externo: todas as combinações de pares",
          p("Em vez de somar os produtos correspondentes, o <strong>produto externo</strong> multiplica cada componente de <b>u</b> ∈ ℝᵐ por cada componente de <b>v</b> ∈ ℝⁿ, formando uma matriz de dimensão <i>m</i> × <i>n</i>:") +
          eq("(<b>u</b> <b>v</b>ᵀ)ᵢⱼ = uᵢ vⱼ &nbsp; &nbsp; <b>u</b> ∈ ℝᵐ, <b>v</b> ∈ ℝⁿ") +
          p("Por exemplo, <b>u</b> = (2, −1)ᵀ e <b>v</b> = (1, 3, 4)ᵀ geram a matriz 2 × 3 igual a [2, 6, 8; −1, −3, −4]. Cada linha é uma cópia de <b>v</b>ᵀ escalada por um elemento de <b>u</b>.")
        ),
        S("Produto vetorial: perpendicular a dois vetores em ℝ³",
          p("No espaço tridimensional ℝ³, o <strong>produto vetorial</strong> <b>u</b> × <b>v</b> devolve um novo vetor perpendicular simultaneamente a <b>u</b> e a <b>v</b>, com sentido dado pela regra da mão direita e módulo igual à área do paralelogramo formado pelos dois vetores:") +
          eq("<b>u</b> × <b>v</b> = (u₂v₃ − u₃v₂, u₃v₁ − u₁v₃, u₁v₂ − u₂v₁)ᵀ") +
          p("Se <b>u</b> = (1, 0, 0)ᵀ e <b>v</b> = (0, 1, 0)ᵀ, obtemos <b>u</b> × <b>v</b> = (0, 0, 1)ᵀ. Trocar a ordem inverte o sinal (<b>v</b> × <b>u</b> = −(<b>u</b> × <b>v</b>)), e vetores paralelos resultam no vetor nulo.")
        ),
        S("Produto de Kronecker: multiplicação por blocos",
          p("No produto de Kronecker <b>A</b> ⊗ <b>B</b>, cada entrada <i>a</i>ᵢⱼ de <b>A</b> é substituída pelo bloco inteiro <i>a</i>ᵢⱼ<b>B</b>. Se <b>A</b> é <i>m</i> × <i>n</i> e <b>B</b> é <i>p</i> × <i>q</i>, o resultado tem dimensão (<i>mp</i>) × (<i>nq</i>) — sem exigir compatibilidade entre dimensões internas:") +
          eq("<b>A</b> ⊗ <b>B</b> = [aᵢⱼ <b>B</b>] em blocos") +
          p("Para A = [1, 2; 0, −1] e B = [2, 1; 0, 3], obtemos quatro blocos 2 × 2 (B, 2B, 0B e −B), formando uma matriz 4 × 4.") +
          bridge("O produto externo aparece diretamente no cálculo do gradiente dos pesos de uma camada densa (δ aᵀ). O produto de Kronecker surge em estruturas matriciais avançadas, enquanto o produto vetorial é típico de geometria 3D.")
        )
      ],
      lab: "products",
      quiz: [
        Q("Se u tem dimensão 3 e v tem dimensão 4, qual é a dimensão de uvᵀ?", ["3 × 4", "4 × 3", "Escalar"], 0, "Cada componente de u combina-se com cada componente de v, formando uma matriz 3 × 4."),
        Q("Em ℝ³, qual é o resultado de e₁ × e₂?", ["e₁", "−e₃", "e₃"], 2, "Pela regra da mão direita nos eixos cartesianos usuais, e₁ × e₂ = e₃."),
        Q("Qual é a dimensão de A ⊗ B para A (2 × 3) e B (3 × 2)?", ["2 × 2", "6 × 6", "3 × 3"], 1, "Multiplicamos os tamanhos correspondentes: (2 × 3) linhas por (3 × 2) colunas = 6 × 6.")
      ],
      summary: "Dependendo do produto escolhido, o resultado pode ser um escalar, um vetor perpendicular ou uma matriz em blocos. Sempre verifique a operação e a dimensão esperada antes de calcular."
    }
  ];

  co.lessons.push(...chapters.map(buildLesson));
})();
