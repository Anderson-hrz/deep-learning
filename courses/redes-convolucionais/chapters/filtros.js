(() => {
  "use strict";
  const { p, eq, note, bridge, deep, tab, Q, S, buildLesson } = window.CNN_HELPERS;
  const co = window.COURSE_CONTENT["redes-convolucionais"];

  const chapters = [
    {
      id: "pixels-tensores",
      chapter: 1,
      title: "Uma imagem é uma coleção de números",
      time: "20 min",
      lead: "Antes de entender a rede, precisamos entender como uma imagem entra nela.",
      goals: [
        "Ler intensidades e coordenadas.",
        "Distinguir canais de cor e dimensões de um tensor.",
        "Interpretar normalização sem perder o significado dos pixels."
      ],
      sections: [
        S("Do que uma imagem é feita?",
          p("Dê zoom em uma fotografia até enxergar quadradinhos. Cada quadradinho é um pixel: uma medida em determinada posição. Uma imagem de tons de cinza pode ser representada por uma matriz X de H linhas e W colunas, em que números menores aparecem mais escuros e números maiores mais claros.") +
          eq("X ∈ ℝ<sup>H×W</sup> &nbsp; · &nbsp; X[i,j]", "i representa a linha (vertical); j representa a coluna (horizontal).") +
          p("Uma imagem digital de 8 bits normalmente usa valores inteiros de 0 a 255. Podemos dividir por 255 para obter intensidades entre 0 e 1. Isso altera a escala numérica, não a organização espacial.")
        ),
        S("Canais e lotes",
          p("Uma imagem RGB guarda três intensidades por pixel: vermelho, verde e azul. A representação H×W×3 empilha três matrizes na direção dos canais. Uma rede pode trabalhar também com imagens de um canal, como muitas imagens de ultrassom em modo B.") +
          tab(["Objeto", "Dimensão (HWC)", "Quantidade"], [["Cinza 5×5", "5×5×1", "25"], ["RGB 5×5", "5×5×3", "75"], ["Lote de 8 RGB", "8×5×5×3", "600"]]) +
          note("Convenção", "Neste curso, a matemática usa X[i,j,c] (altura, largura, canal); índices começam em 0 nas janelas e nos laboratórios.")
        ),
        S("Por que a localização importa?",
          p("Se reorganizarmos aleatoriamente os números de uma imagem, ainda teremos as mesmas intensidades, mas os contornos desaparecem. A CNN utiliza a relação espacial entre pixels vizinhos; esse é seu ponto de partida.") +
          bridge("Uma imagem médica pode conter intensidades semelhantes em tecidos diferentes. O padrão espacial, os contornos e a vizinhança oferecem informações adicionais.")
        )
      ],
      lab: "pixels",
      quiz: [
        Q("Quantos números existem em uma imagem RGB de 4×5?", ["20", "60", "12"], 1, "4×5×3 = 60."),
        Q("Em X[i,j,c], o índice c indica o quê?", ["Canal", "Classe prevista", "Linha"], 0, "c seleciona o canal."),
        Q("Dividir os pixels por 255 modifica o quê?", ["A ordem espacial", "A escala das intensidades", "O número de canais"], 1, "A posição e o formato espacial não mudam.")
      ],
      summary: "Uma imagem é um tensor de intensidades organizado espacialmente; canais e lote são eixos diferentes."
    },
    {
      id: "localidade-pesos",
      chapter: 2,
      title: "Por que não usar somente uma rede densa?",
      time: "25 min",
      lead: "A CNN introduz duas ideias decisivas: observar regiões locais e reutilizar os mesmos pesos.",
      goals: [
        "Comparar uma camada densa e uma convolucional.",
        "Entender localização e compartilhamento de pesos.",
        "Distinguir equivariância e invariância."
      ],
      sections: [
        S("A rede densa vê tudo de uma vez",
          p("Uma camada densa transforma uma entrada vetorial em saídas usando pesos independentes. Para uma imagem H×W×C, achatar os pixels produz HWC componentes. Uma camada densa de M neurônios usa M(HWC + 1) parâmetros, incluindo vieses.") +
          eq("z = W x + b &nbsp; · &nbsp; W ∈ ℝ<sup>M×(HWC)</sup>") +
          p("O achatamento não perde números por si só, mas uma camada densa não impõe que pixels próximos recebam tratamento local nem que o mesmo padrão seja procurado em locais diferentes.")
        ),
        S("A ideia da janela móvel",
          p("Em vez de conectar cada saída a toda a imagem, conectamos uma saída a uma pequena região, por exemplo 3×3. O mesmo conjunto de nove pesos percorre todas as posições possíveis. Cada filtro aprende um teste local; várias posições fornecem várias respostas.") +
          eq("P<sub>conv</sub> = C<sub>out</sub>(K<sub>h</sub>K<sub>w</sub>C<sub>in</sub> + 1)", "Um viés por canal de saída; convolução padrão, sem grupos.") +
          p("Exemplo: em 32×32×3, uma camada densa com 16 saídas tem 49.168 parâmetros. Uma convolucional 3×3 com 16 filtros possui 448, mas gera um mapa espacial por filtro. Elas não produzem o mesmo tipo de saída.")
        ),
        S("Um padrão pode mudar de lugar",
          p("Quando deslocamos uma borda, a resposta do filtro também tende a deslocar-se. Chamamos essa propriedade de <strong>equivariância à translação</strong>. Não significa que o resultado inteiro seja idêntico: isso seria invariância.") +
          note("Limites", "Com stride 1 e tratamento compatível das fronteiras, a translação é equivariante nas posições correspondentes. Padding, recorte e subsampling podem quebrar a propriedade nas bordas ou para certos deslocamentos.")
        )
      ],
      lab: "local",
      quiz: [
        Q("Por que o número de posições não multiplica os parâmetros da CNN?", ["Há um filtro independente por posição", "Os mesmos pesos são reutilizados", "A CNN não possui pesos"], 1, "O compartilhamento é espacial."),
        Q("Quantos pesos e vieses tem 1 filtro 3×3 em 1 canal?", ["9", "10", "25"], 1, "9 pesos mais 1 viés."),
        Q("Se a borda muda de posição e o mapa também, isso é:", ["Equivariância", "Invariância exata", "Normalização"], 0, "A resposta acompanha o deslocamento.")
      ],
      summary: "Conexões locais e pesos compartilhados são o viés estrutural da CNN."
    },
    {
      id: "convolucao-2d",
      chapter: 3,
      title: "Convolução, célula por célula",
      time: "35 min",
      lead: "A operação central é simples: multiplicar números correspondentes de uma janela e somar os produtos.",
      goals: [
        "Calcular uma resposta à mão.",
        "Entender filtro, janela e mapa de características.",
        "Distinguir correlação cruzada de convolução matemática."
      ],
      sections: [
        S("O filtro funciona como uma pequena balança",
          p("Considere a matriz da janela I e um filtro K, ambos 3×3. Cada entrada de K informa quanto a intensidade correspondente contribui para a resposta. Pesos positivos reforçam valores; negativos os subtraem; zero ignora uma posição.") +
          eq("Y[i,j] = b + ∑<sub>u=0</sub><sup>Kₕ−1</sup> ∑<sub>v=0</sub><sup>K𝓌−1</sup> K[u,v] X[i+u,j+v]", "Stride 1, sem padding, um canal de entrada e um de saída.") +
          p("Por exemplo, uma janela [[0,0,1],[0,0,1],[0,0,1]] e o filtro [[−1,0,1],[−1,0,1],[−1,0,1]] produzem 3: a soma dos três 1 à direita. Se os lados se inverterem, a resposta será −3.")
        ),
        S("Repita a conta por toda a imagem",
          p("Depois de obter a primeira célula, movemos a janela uma coluna. Ao terminar a linha, começamos a próxima. Uma entrada 5×5 e filtro 3×3, sem preenchimento, produzem 3×3 respostas. Cada resposta representa a combinação ponderada de uma pequena região.") +
          note("Nome técnico", "A maioria das camadas Conv2D em aprendizado profundo calcula correlação cruzada: não gira o filtro antes da multiplicação. Na convolução matemática discreta, o núcleo é invertido nos dois eixos. Para um filtro aprendido, a parametrização absorve essa diferença; daqui em diante chamaremos a operação de convolução no sentido de CNN.")
        ),
        S("Como interpretar filtros?",
          p("O filtro de média (todas as entradas 1/9) suaviza; filtros de diferença destacam mudanças de intensidade; um filtro identidade com centro 1 preserva o valor central na região válida. Essas são escolhas manuais. Em uma CNN treinada, os pesos são aprendidos.") +
          bridge("Filtros manuais são úteis para entender a operação, não para concluir que cada filtro aprendido necessariamente representa uma borda ou um conceito humano.")
        )
      ],
      lab: "conv",
      quiz: [
        Q("Como obtemos uma célula de saída?", ["Somando só os valores da janela", "Somando os produtos correspondentes mais o viés", "Multiplicando as duas matrizes no sentido usual"], 1, "É um produto interno local seguido de viés."),
        Q("Entrada 5×5, filtro 3×3, stride 1 sem padding: qual é a dimensão da saída?", ["5×5", "3×3", "2×2"], 1, "5 − 3 + 1 = 3 em cada eixo."),
        Q("A Conv2D usual gira o kernel antes da conta?", ["Sim, sempre", "Não, usualmente é correlação cruzada", "Só quando o kernel é quadrado"], 1, "Usa os pesos na orientação armazenada.")
      ],
      summary: "A convolução da CNN é um produto interno local repetido com os mesmos pesos."
    },
    {
      id: "geometria-convolucao",
      chapter: 4,
      title: "Stride, padding e dilatação",
      time: "30 min",
      lead: "A posição de cada janela e o tratamento das bordas determinam o tamanho da saída.",
      goals: [
        "Calcular as dimensões da saída.",
        "Entender o efeito do passo, da borda e da dilatação.",
        "Identificar janelas com zeros artificiais."
      ],
      sections: [
        S("Padding: estender a borda",
          p("Sem padding, regiões perto das extremidades participam de menos janelas. Acrescentar uma borda com zeros é uma escolha frequente. Para stride 1 e filtro ímpar, padding simétrico p = (K − 1)/2 preserva a resolução quando a dilatação é 1.") +
          p("O zero é artificial: em alguns sinais, refletir a borda ou replicar valores pode ser uma escolha diferente. O laboratório usa exclusivamente preenchimento por zeros.")
        ),
        S("Stride e dilatação",
          p("Stride s define o intervalo entre posições iniciais da janela. Dilatação d separa as amostras internas do filtro, aumentando sua extensão sem acrescentar pesos.") +
          eq("K<sub>eff</sub> = d(K − 1) + 1") +
          eq("H<sub>out</sub> = ⌊(H + 2p − d(Kₕ − 1) − 1) / s⌋ + 1", "Mesma expressão para W; p é simétrico. O numerador deve permitir pelo menos uma janela.") +
          p("Para H = 7, K = 3, p = 1, d = 1, s = 2, temos ⌊(7 + 2 − 3)/2⌋ + 1 = 4. Para d = 2, K_eff = 5.")
        ),
        S("O que é descartado?",
          p("Com stride maior que 1, as posições iniciais são mais espaçadas, portanto há menos saídas. Com dilatação maior que 1, a janela cobre mais área, porém amostra posições separadas. Nenhuma das opções é automaticamente melhor: tudo depende de resolução desejada, campo receptivo e dados.") +
          note("Atenção", "A convenção SAME pode usar padding assimétrico com stride maior que 1. A fórmula acima supõe a mesma quantidade p em ambos os lados.")
        )
      ],
      lab: "geometry",
      quiz: [
        Q("H = 7, K = 3, p = 0, s = 2, d = 1. H_out vale:", ["3", "4", "5"], 0, "⌊(7 − 3)/2⌋ + 1 = 3."),
        Q("Filtro 3×3 e dilatação 2 tem extensão efetiva:", ["3×3", "5×5", "6×6"], 1, "2(3 − 1) + 1 = 5."),
        Q("Padding zero introduz:", ["Parâmetros treináveis extras", "Pixels artificiais nas bordas", "Canais adicionais"], 1, "É uma extensão da entrada.")
      ],
      summary: "Stride muda o passo; padding muda a borda; dilatação muda o espaçamento das amostras."
    },
    {
      id: "canais-mapas",
      chapter: 5,
      title: "Vários canais, vários filtros",
      time: "30 min",
      lead: "Uma CNN real transforma um volume de características em outro volume, não apenas uma matriz isolada.",
      goals: [
        "Ler o tensor de pesos.",
        "Calcular a soma sobre canais.",
        "Contar parâmetros e prever as dimensões de saída."
      ],
      sections: [
        S("Por que há uma dimensão de profundidade?",
          p("Se a entrada tiver três canais, um filtro de saída precisa combinar os três: tem um núcleo 2D separado para cada canal de entrada. Calculamos as três respostas locais, somamos e acrescentamos um único viés. Um segundo filtro usa outros pesos e gera outro mapa.") +
          eq("Z[i,j,o] = b[o] + ∑<sub>c=0</sub><sup>Cᵢₙ−1</sup> ∑<sub>u,v</sub> K[u,v,c,o] X[i+u,j+v,c]", "Aqui stride 1 e sem padding; o índice o escolhe o canal de saída.")
        ),
        S("Dimensões e parâmetros",
          p("Os pesos podem ser organizados como Kₕ × K𝓌 × C_in × C_out.") +
          tab(["Camada", "Saída (HWC)", "Parâmetros"], [["Entrada", "8×8×3", "—"], ["Conv 3×3, 4 filtros, p=1", "8×8×4", "4(27+1) = 112"], ["Conv 1×1, 2 filtros", "8×8×2", "2(4+1) = 10"]]) +
          p("Um filtro 1×1 combina os canais em cada posição, sem misturar pixels vizinhos. É semelhante a uma transformação densa aplicada independentemente em cada pixel.")
        ),
        S("Mapas de características",
          p("As primeiras camadas podem detectar orientações, contrastes e texturas. As camadas seguintes combinam respostas anteriores, formando representações mais complexas. Os canais não são necessariamente imagens RGB; cada canal é um mapa numérico.") +
          deep("Grupos e depthwise", p("Convoluções agrupadas restringem quais canais interagem; depthwise usa grupos iguais ao número de canais de entrada (com multiplicador possível). A fórmula de parâmetros com g grupos válidos é C_out(KₕK𝓌C_in/g + 1), quando há viés."))
        )
      ],
      lab: "channels",
      quiz: [
        Q("Conv 3×3 com 3 canais e 5 filtros, com viés: quantos parâmetros?", ["45", "135", "140"], 2, "5(3×3×3 + 1) = 140."),
        Q("Cada filtro padrão produz quantos canais de saída?", ["Um", "C_in", "Kₕ"], 0, "Cada filtro combina todos os canais de entrada em um mapa."),
        Q("Conv 1×1 pode fazer o quê?", ["Misturar canais localmente", "Aumentar sozinha a vizinhança espacial", "Eliminar a necessidade de pesos"], 0, "É uma mistura linear por posição.")
      ],
      summary: "Um filtro padrão tem profundidade C_in e produz um mapa; C_out filtros produzem C_out mapas."
    }
  ];

  chapters.forEach(item => co.lessons.push(buildLesson(item)));
})();
