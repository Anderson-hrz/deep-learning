(() => {
  "use strict";
  const { p, eq, note, bridge, deep, tab, Q, S, buildLesson } = window.ALGEBRA_LINEAR_HELPERS;
  const co = window.COURSE_CONTENT["algebra-linear"];

  const chapters = [
    {
      id: "multiplicacao-matrizes",
      chapter: 6,
      title: "Multiplicação de matrizes",
      time: "40 min",
      lead: "A operação central da álgebra linear: cada entrada da matriz resultante é um produto interno entre uma linha da primeira matriz e uma coluna da segunda.",
      goals: [
        "Verificar a compatibilidade dimensional antes de multiplicar matrizes.",
        "Calcular o produto AB entrada por entrada.",
        "Distinguir associatividade, distributividade e não comutatividade."
      ],
      sections: [
        S("A regra de compatibilidade dimensional",
          p("Se <b>A</b> possui dimensão <i>m</i> × <i>n</i> e <b>B</b> possui dimensão <i>n</i> × <i>p</i>, cada linha de <b>A</b> tem o mesmo comprimento <i>n</i> que cada coluna de <b>B</b>. Assim, cada entrada <i>c</i>ᵢⱼ da matriz produto <b>C</b> = <b>AB</b> (de dimensão <i>m</i> × <i>p</i>) é o produto interno da linha <i>i</i> de <b>A</b> pela coluna <i>j</i> de <b>B</b>:") +
          eq("A: m × n &nbsp; B: n × p &nbsp; ⇒ &nbsp; C = AB: m × p") +
          eq('<math display="block"><mrow><msub><mi>c</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>=</mo><munderover><mo>∑</mo><mrow><mi>k</mi><mo>=</mo><mn>1</mn></mrow><mi>n</mi></munderover><msub><mi>a</mi><mrow><mi>i</mi><mi>k</mi></mrow></msub><msub><mi>b</mi><mrow><mi>k</mi><mi>j</mi></mrow></msub></mrow></math>') +
          p("O índice <i>k</i> percorre a dimensão interna <i>n</i>; os índices <i>i</i> e <i>j</i> localizam a célula da saída. Se as dimensões internas não coincidirem, o produto <b>AB</b> não está definido.")
        ),
        S("Calculando uma célula de cada vez",
          p("Tome A = [1, 2, −1; 0, 3, 2] (2 × 3) e B = [2, 0; 1, 4; 3, −1] (3 × 2). A entrada <i>c</i>₁₁ vale 1 × 2 + 2 × 1 + (−1) × 3 = 1; a entrada <i>c</i>₁₂ vale 1 × 0 + 2 × 4 + (−1) × (−1) = 9. Repetindo o processo para a segunda linha obtemos (9, 10):") +
          eq("C = [1, 9; 9, 10]", "A matriz resultante tem dimensão 2 × 2.") +
          p("O produto matriz-vetor <b>Ax</b> é o caso particular em que <b>B</b> possui apenas uma coluna (<i>p</i> = 1).")
        ),
        S("Propriedades e importância da ordem",
          p("A multiplicação matricial é <strong>associativa</strong> — (<b>AB</b>)<b>C</b> = <b>A</b>(<b>BC</b>) quando os produtos existem — e <strong>distributiva</strong> em relação à soma — <b>A</b>(<b>B</b> + <b>C</b>) = <b>AB</b> + <b>AC</b>. Porém, <strong>não é comutativa em geral</strong>: para A = [1, 1; 0, 1] e B = [2, 0; 0, 1], temos AB = [2, 1; 0, 1], mas BA = [2, 2; 0, 1].") +
          note("Não confunda os dois produtos", "O produto matricial <b>AB</b> combina linhas inteiras por colunas inteiras por meio de produtos internos, ao passo que o produto de Hadamard <b>A ⊙ B</b> multiplica apenas entradas na mesma posição.") +
          bridge("Uma camada densa com m neurônios e n entradas usa uma matriz W ∈ ℝᵐˣⁿ. Para um lote X ∈ ℝⁿˣᴮ com B exemplos nas colunas, o produto matricial WX ∈ ℝᵐˣᴮ calcula todos os exemplos simultaneamente.")
        )
      ],
      lab: "matmul",
      quiz: [
        Q("Qual é a dimensão do produto de uma matriz 3 × 4 por outra 4 × 2?", ["3 × 2", "4 × 4", "2 × 3"], 0, "A dimensão interna 4 coincide e é somada; permanecem as dimensões externas 3 × 2."),
        Q("Para A = [1, 2; 3, 4] e x = (2, 1)ᵀ, quanto vale Ax?", ["(3, 7)ᵀ", "(4, 10)ᵀ", "(2, 4)ᵀ"], 1, "Primeira linha: 1 × 2 + 2 × 1 = 4; segunda linha: 3 × 2 + 4 × 1 = 10."),
        Q("É verdade que AB = BA para todas as matrizes quadradas?", ["Sim", "Apenas quando det = 1", "Não"], 2, "A multiplicação matricial não é comutativa em geral: a ordem das transformações importa.")
      ],
      summary: "Multiplicar matrizes equivale a organizar produtos internos entre linhas e colunas. Verificar dimensões internas e ordem dos fatores evita erros estruturais."
    },
    {
      id: "matrizes-transformacoes",
      chapter: 7,
      title: "Matrizes como transformações",
      time: "40 min",
      lead: "Uma matriz não é apenas uma tabela estática de números: ela gira, estica, inclina, reflete e projeta o espaço.",
      goals: [
        "Ler as colunas de uma matriz como as imagens dos vetores da base.",
        "Visualizar rotação, escala, cisalhamento, reflexão e projeção.",
        "Distinguir uma transformação linear estrita de uma transformação afim."
      ],
      sections: [
        S("O que a matriz faz com a grade do plano?",
          p("Uma matriz <b>A</b> de dimensão <i>m</i> × <i>n</i> define a transformação <i>T</i>(<b>x</b>) = <b>Ax</b> de ℝⁿ em ℝᵐ. Em duas dimensões, basta observar para onde <b>A</b> leva os vetores da base canônica <b>e</b>₁ = (1, 0)ᵀ e <b>e</b>₂ = (0, 1)ᵀ: suas imagens são exatamente a 1ª e a 2ª <strong>colunas de A</strong>:") +
          eq("A(x₁e₁ + x₂e₂) = x₁ Ae₁ + x₂ Ae₂") +
          p("Toda transformação linear preserva somas e multiplicações por escalar, mantendo a origem fixa em <b>0</b>. Retas continuam sendo retas (ou colapsam em um único ponto).")
        ),
        S("Transformações clássicas no plano",
          tab(["Transformação", "Matriz 2 × 2", "Efeito geométrico"], [
            ["Escala", "[2, 0; 0, 0,5]", "Estica no eixo x e comprime no eixo y"],
            ["Rotação", "[cos θ, −sin θ; sin θ, cos θ]", "Gira no sentido anti-horário para θ > 0"],
            ["Cisalhamento", "[1, k; 0, 1]", "Inclina as linhas verticais da grade"],
            ["Reflexão", "[−1, 0; 0, 1]", "Espelha o plano em torno do eixo vertical"],
            ["Projeção horizontal", "[1, 0; 0, 0]", "Anula a coordenada y, achatando o plano numa reta"]
          ], "notation-table") +
          p("Compor duas transformações <i>B</i>(<b>Ax</b>) equivale a multiplicar as matrizes na ordem <b>BA</b>: a matriz mais próxima de <b>x</b> atua primeiro.")
        ),
        S("Quando a origem se desloca: transformações afins",
          p("Somar um vetor constante <b>b</b> produz a transformação <strong>afim</strong> <i>T</i>(<b>x</b>) = <b>Ax</b> + <b>b</b>. Quando <b>b</b> ≠ <b>0</b>, ela não é linear no sentido estrito porque <i>T</i>(<b>0</b>) = <b>b</b> ≠ <b>0</b>:") +
          eq("<b>y</b> = <b>A</b><b>x</b> + <b>b</b>") +
          deep("Coordenadas homogêneas", p("Para <b>x</b> ∈ ℝ², pode-se acrescentar uma coordenada fixa igual a 1 e escrever a matriz 3 × 3 em blocos [A, b; 0, 0, 1], reunindo transformação linear e translação em um único produto matricial.")) +
          bridge("Cada camada densa calcula a transformação afim z = Wx + b seguida por uma ativação a = φ(z). Sem ativações não lineares, compor camadas afins continua gerando apenas outra transformação afim.")
        )
      ],
      lab: "transform",
      quiz: [
        Q("Quais são as imagens de e₁ e e₂ por uma matriz 2 × 2?", ["As linhas da matriz", "As colunas da matriz", "Sempre seus autovalores"], 1, "Multiplicar A por e₁ e e₂ seleciona a primeira e a segunda coluna de A."),
        Q("Se T(x) = Ax + b com b ≠ 0, então T é:", ["Afim, e não linear em sentido estrito", "Sempre ortogonal", "Uma norma"], 0, "Como T(0) = b ≠ 0, a origem é deslocada."),
        Q("Qual matriz realiza uma projeção sobre o eixo horizontal?", ["[0, 1; 1, 0]", "[1, 0; 0, 1]", "[1, 0; 0, 0]"], 2, "Mantém a coordenada x intacta e zera a coordenada y.")
      ],
      summary: "As colunas de uma matriz determinam completamente sua ação linear sobre o espaço. Adicionar um viés gera uma translação afim, e compor transformações equivale a multiplicar suas matrizes."
    },
    {
      id: "combinacoes-base-posto",
      chapter: 8,
      title: "Combinações lineares, base e posto",
      time: "40 min",
      lead: "Quantas direções independentes bastam para descrever um espaço? Essa noção prepara determinante, sistemas, PCA e SVD.",
      goals: [
        "Compreender combinação linear e espaço gerado (span).",
        "Reconhecer independência linear e base.",
        "Interpretar posto e núcleo em exemplos bidimensionais."
      ],
      sections: [
        S("Construir novos vetores com direções conhecidas",
          p("Dados <b>u</b> = (1, 1)ᵀ e <b>v</b> = (1, −1)ᵀ, podemos alcançar diversos pontos do plano formando combinações da forma <i>a</i><b>u</b> + <i>b</i><b>v</b> — por exemplo, 2<b>u</b> + <b>v</b> = (3, 1)ᵀ. O conjunto de todas as combinações lineares possíveis chama-se <strong>espaço gerado</strong> (<i>span</i>):") +
          eq("span{<b>u</b>, <b>v</b>} = {a<b>u</b> + b<b>v</b> : a, b ∈ ℝ}") +
          p("Em ℝ², dois vetores não nulos e não paralelos geram todo o plano. Se um for múltiplo escalar do outro, geram apenas uma reta passando pela origem.")
        ),
        S("Independência linear, base e dimensão",
          p("Vetores são <strong>linearmente independentes</strong> quando nenhum deles pode ser escrito como combinação dos demais — isto é, a única maneira de obter o vetor nulo é escolhendo todos os coeficientes iguais a zero:") +
          eq("a<b>u</b> + b<b>v</b> = <b>0</b> ⇒ a = b = 0 &nbsp; (independência linear)") +
          p("Uma <strong>base</strong> é um conjunto linearmente independente que gera todo o espaço, e a <strong>dimensão</strong> é o número de vetores em qualquer base. Os vetores de uma base não precisam ser perpendiculares; quando são unitários e ortogonais entre si, formam uma <strong>base ortonormal</strong>.")
        ),
        S("Posto e núcleo: o que sobrevive e o que é anulado",
          p("O <strong>posto</strong> — rank(<b>A</b>) — é a dimensão do espaço gerado pelas colunas de <b>A</b> (que coincide com a dimensão do espaço gerado pelas linhas). Já o <strong>núcleo</strong> — ker(<b>A</b>) — reúne todos os vetores <b>x</b> enviados ao zero (<b>Ax</b> = <b>0</b>):") +
          eq("rank(A) + dim ker(A) = n", "Teorema do posto-nulidade para uma matriz A com n colunas.") +
          p("A matriz A = [1, 1; 1, 1] tem posto 1 (suas duas colunas são idênticas) e o vetor (1, −1)ᵀ pertence ao seu núcleo, pois A(1, −1)ᵀ = (0, 0)ᵀ: entradas diferentes colapsam na mesma saída.") +
          bridge("Uma camada linear que reduz a dimensão de ℝⁿ para ℝᵐ com m < n inevitavelmente possui núcleo não trivial. A redução de posto também fundamenta compressão de matrizes.")
        )
      ],
      lab: "basis",
      quiz: [
        Q("Para u = (1, 2)ᵀ e v = (2, 4)ᵀ, o espaço gerado span{u, v} é:", ["Todo o plano ℝ²", "Uma reta passando pela origem", "Apenas o vetor nulo"], 1, "Como v = 2u, existe apenas uma direção independente."),
        Q("Os vetores de uma base precisam ser ortogonais entre si?", ["Sim, sempre", "Não", "Apenas em ℝ²"], 1, "Basta serem linearmente independentes e gerarem o espaço; ortogonalidade é um caso especial."),
        Q("Qual é o posto rank(A) da matriz A = [1, 1; 1, 1]?", ["0", "2", "1"], 2, "As duas colunas são iguais e não nulas, gerando uma reta (dimensão 1).")
      ],
      summary: "Independência linear significa ausência de redundância. O posto mede quantas direções sobrevivem à transformação, enquanto o núcleo descreve exatamente o que é anulado."
    },
    {
      id: "matrizes-especiais",
      chapter: 9,
      title: "Matrizes especiais, transposta, traço e potências",
      time: "35 min",
      lead: "Certas estruturas matriciais tornam as propriedades algébricas e geométricas imediatas de reconhecer.",
      goals: [
        "Reconhecer matrizes identidade, diagonais e triangulares.",
        "Calcular transposta, traço e potências de matrizes quadradas.",
        "Interpretar simetria e ortogonalidade."
      ],
      sections: [
        S("Padrões estruturais frequentes",
          tab(["Matriz", "Exemplo", "Propriedade principal"], [
            ["Nula", "[0, 0; 0, 0]", "Envia todo vetor para 0"],
            ["Identidade (I)", "[1, 0; 0, 1]", "Ix = x (não altera o vetor)"],
            ["Diagonal", "[3, 0; 0, 2]", "Entradas fora da diagonal principal são zero"],
            ["Triangular superior", "[2, 5; 0, 1]", "Zeros abaixo da diagonal principal"],
            ["Triangular inferior", "[2, 0; 5, 1]", "Zeros acima da diagonal principal"],
            ["Simétrica", "[2, 1; 1, 4]", "Igual à própria transposta: Aᵀ = A"]
          ], "notation-table") +
          p("A <strong>transposta</strong> troca linhas por colunas: (<b>A</b>ᵀ)ᵢⱼ = <i>a</i>ⱼᵢ. Se <b>A</b> é <i>m</i> × <i>n</i>, <b>A</b>ᵀ é <i>n</i> × <i>m</i>, e no produto a ordem se inverte: (<b>AB</b>)ᵀ = <b>B</b>ᵀ<b>A</b>ᵀ.")
        ),
        S("Traço e potências matriciais",
          p("O <strong>traço</strong> de uma matriz quadrada é a soma de sua diagonal principal — por exemplo, tr([2, 1; 3, 4]) = 2 + 4 = 6. A potência <b>A</b>² significa o produto matricial <b>AA</b> (não o quadrado elemento a elemento), e convenciona-se <b>A</b>⁰ = <b>I</b>:") +
          eq("tr(A) = ∑ᵢ aᵢᵢ &nbsp; &nbsp; A² = AA") +
          p("Para o cisalhamento A = [1, 1; 0, 1], temos A² = [1, 2; 0, 1]: aplicar o cisalhamento duas vezes dobra o deslocamento horizontal.") +
          note("Atenção sobre simetria", "Duas matrizes simétricas não comutam automaticamente; seu produto AB só é simétrico quando AB = BA.")
        ),
        S("Ortogonalidade como preservação de geometria",
          p("Uma matriz real quadrada <b>Q</b> é <strong>ortogonal</strong> quando <b>Q</b>ᵀ<b>Q</b> = <b>I</b>, o que significa que suas colunas formam uma base ortonormal e que sua inversa é simplesmente sua transposta (<b>Q</b>⁻¹ = <b>Q</b>ᵀ). Rotações e reflexões são ortogonais e preservam comprimentos e ângulos:") +
          eq("‖Qx‖₂² = xᵀ Qᵀ Q x = xᵀ I x = ‖x‖₂²") +
          deep("Matrizes complexas", p("No caso complexo, substitui-se a transposta pela transposta conjugada U*. A condição U*U = I define matrizes unitárias e A* = A define matrizes hermitianas (que no caso real coincidem com matrizes simétricas).")) +
          bridge("Matrizes de covariância são sempre simétricas. Transformações ortogonais preservam normas e aparecem diretamente em PCA, SVD e estratégias de inicialização de pesos.")
        )
      ],
      lab: "special",
      quiz: [
        Q("Qual matriz satisfaz Aᵀ = A (é simétrica)?", ["[1, 2; 3, 4]", "[2, 5; 5, 0]", "[0, 1; 0, 0]"], 1, "Os elementos fora da diagonal principal são espelhados: a₁₂ = a₂₁ = 5."),
        Q("Quanto vale o traço tr([2, 8; 1, 4])?", ["15", "8", "6"], 2, "Somamos apenas os elementos da diagonal principal: 2 + 4 = 6."),
        Q("Se Q é uma matriz real ortogonal, qual é a sua inversa Q⁻¹?", ["Qᵀ", "−Q", "Sempre Q²"], 0, "Como QᵀQ = I, a transposta de Q já é a sua inversa.")
      ],
      summary: "Matrizes especiais tornam propriedades transparentes: o traço soma a diagonal, potências compõem a transformação consigo mesma e matrizes ortogonais preservam normas e ângulos."
    }
  ];

  co.lessons.push(...chapters.map(buildLesson));
})();
