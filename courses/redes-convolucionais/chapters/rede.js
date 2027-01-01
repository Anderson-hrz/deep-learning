(() => {
  "use strict";
  const { p, eq, note, bridge, deep, tab, Q, S, buildLesson } = window.CNN_HELPERS;
  const co = window.COURSE_CONTENT["redes-convolucionais"];

  const chapters = [
    {
      id: "relu-ativacoes",
      chapter: 6,
      title: "Ativação: o passo não linear",
      time: "25 min",
      lead: "Sem não linearidade, empilhar operações lineares ou afins não produz a mesma riqueza de uma rede profunda.",
      goals: [
        "Aplicar ReLU, Leaky ReLU e sigmoid.",
        "Distinguir resposta pré-ativação e mapa ativado.",
        "Compreender a importância da não linearidade."
      ],
      sections: [
        S("Uma resposta pode ser negativa",
          p("Os filtros produzem valores positivos, negativos ou nulos. A ativação age em cada valor de forma independente. A ReLU conserva valores positivos e troca os demais por zero.") +
          eq("ReLU(z) = max(0, z)") +
          eq("LeakyReLU(z) = z se z ≥ 0; αz se z &lt; 0") +
          p("Para [−3, −1, 0, 2], ReLU retorna [0, 0, 0, 2]. Com α = 0,1, Leaky ReLU retorna [−0,3; −0,1; 0; 2].")
        ),
        S("Por que não basta uma sequência de filtros?",
          p("Sem ativações não lineares, a composição de transformações afins continua sendo afim. De fato, A₂(A₁x + b₁) + b₂ = (A₂A₁)x + (A₂b₁ + b₂). A ativação quebra essa composição simples.") +
          eq("a<sup>(ℓ)</sup> = φ(z<sup>(ℓ)</sup>)") +
          p("Uma rede pode então representar respostas diferentes dependendo do padrão encontrado, e não apenas uma transformação afim global.")
        ),
        S("Gradientes e escolhas",
          p("A sigmoid σ(z) = 1/(1 + exp(−z)) transforma qualquer real em (0, 1). É útil como saída para classificação binária ou multi-label, mas pode saturar. A ReLU tem derivada 1 para z > 0 e 0 para z &lt; 0; em 0 não é diferenciável, adotando-se frequentemente a convenção 0.") +
          note("Não confunda", "Os valores de ativação internos não precisam ser probabilidades; uma ReLU pode produzir valores maiores que 1.")
        )
      ],
      lab: "activation",
      quiz: [
        Q("ReLU(−2) e ReLU(3) são:", ["−2 e 3", "0 e 3", "0 e 1"], 1, "ReLU descarta negativos sem limitar os positivos."),
        Q("Duas transformações afins sem ativação compõem:", ["Outra transformação afim", "Sempre uma função não linear", "Uma softmax"], 0, "A composição é afim."),
        Q("A sigmoid retorna valores:", ["Em todo ℝ", "Entre 0 e 1, sem extremos para entrada finita", "Sempre 0"], 1, "σ(z) pertence ao intervalo aberto (0, 1).")
      ],
      summary: "A ativação elemento a elemento permite que a rede associe transformações diferentes a regiões da entrada."
    },
    {
      id: "pooling",
      chapter: 7,
      title: "Pooling e redução espacial",
      time: "25 min",
      lead: "Concentrar informações de uma região reduz o mapa e favorece certas formas de robustez.",
      goals: [
        "Executar max e average pooling.",
        "Calcular a resolução de saída.",
        "Entender o que se perde ao comprimir."
      ],
      sections: [
        S("Resumo de uma região",
          p("Agrupamos uma pequena janela de ativação, por exemplo 2×2. Max pooling seleciona o maior valor; average pooling calcula a média. Em [[1, 4], [2, 3]], o máximo é 4 e a média é 2,5.") +
          eq("M[i,j,c] = max<sub>u,v</sub> A[si+u, sj+v, c]") +
          eq("G[i,j,c] = (1/(KₕK𝓌)) ∑<sub>u,v</sub> A[si+u, sj+v, c]", "Sem padding no exemplo.")
        ),
        S("O tamanho muda",
          p("Com janela 2×2 e stride 2 sem padding, uma entrada 4×4 vira 2×2. Se a entrada for 5×5, o último pixel de cada eixo pode ficar sem janela completa. A fórmula de dimensões é análoga à da convolução.") +
          p("O pooling padrão opera independentemente em cada canal e não usa pesos treináveis. Global average pooling (GAP) resume cada canal inteiro em um único número: g_c = (1/HW) ∑ A[i,j,c].")
        ),
        S("Robustez não é invariância garantida",
          p("Se um valor alto se desloca dentro da mesma janela, seu máximo permanece. Se atravessa o limite da janela, o mapa pode mudar. Pooling reduz a precisão espacial, razão pela qual redes de segmentação frequentemente guardam informações de alta resolução.") +
          deep("Gradiente", p("O max pooling envia o gradiente à posição selecionada; empates exigem convenção. O average pooling divide o gradiente igualmente entre as posições da janela."))
        )
      ],
      lab: "pool",
      quiz: [
        Q("Max pooling de [[1, 4], [2, 3]]?", ["2,5", "4", "10"], 1, "Seleciona o maior valor."),
        Q("Pooling 2×2, s = 2 em 6×6 sem padding gera:", ["3×3", "6×6", "5×5"], 0, "⌊(6 − 2)/2⌋ + 1 = 3."),
        Q("Pooling padrão possui pesos aprendidos?", ["Sim", "Não", "Apenas o max pooling"], 1, "É uma regra fixa de resumo.")
      ],
      summary: "Pooling reduz resolução espacial e retém resumos, mas pode perder localização."
    },
    {
      id: "campo-receptivo",
      chapter: 8,
      title: "Campo receptivo: de onde vem uma característica?",
      time: "30 min",
      lead: "Ao empilhar camadas, uma saída passa a depender de regiões cada vez maiores da imagem original.",
      goals: [
        "Distinguir campo local e campo receptivo teórico.",
        "Calcular extensão e salto acumulado.",
        "Interpretar o efeito de stride e dilatação."
      ],
      sections: [
        S("Uma região que cresce",
          p("Um neurônio da primeira convolução 3×3 observa apenas 3×3 pixels. Uma segunda convolução 3×3 observa nove saídas da primeira. Em stride 1 sem dilatação, a união de suas regiões cobre 5×5 pixels originais.") +
          p("O campo receptivo teórico é a extensão da região que pode influenciar uma unidade. O campo efetivo pode ser menor conforme pesos, ativações e caminhos; a extensão não implica contribuição igual de todos os pixels.")
        ),
        S("A aritmética do campo receptivo",
          p("Definimos r₀ = 1 e j₀ = 1, em que r é a extensão e j é a distância, na entrada original, entre centros de saídas vizinhas. Para uma camada com kernel k, stride s e dilatação d:") +
          eq("r<sub>ℓ</sub> = r<sub>ℓ−1</sub> + (k<sub>eff</sub> − 1)j<sub>ℓ−1</sub>") +
          eq("j<sub>ℓ</sub> = j<sub>ℓ−1</sub> s<sub>ℓ</sub>") +
          tab(["Camada", "r", "j"], [["Entrada", "1", "1"], ["Conv 3, s=1", "3", "1"], ["Pool 2, s=2", "4", "2"], ["Conv 3, s=1", "8", "2"]]) +
          p("A conta é feita separadamente em altura e largura. Padding afeta alinhamento e porções reais da imagem, mas não a extensão teórica dessa pilha.")
        ),
        S("Contexto versus detalhe",
          p("Campos maiores permitem observar contextos, mas redução espacial pode comprometer a posição. Dilatação amplia a extensão sem necessariamente reduzir a resolução. Uma extensão que contém lacunas ainda é contabilizada pela fórmula: não quer dizer que cada pixel interno foi consultado.") +
          bridge("Na segmentação, o mesmo ponto pode precisar de contexto anatômico e detalhes finos. Isso motiva arquiteturas com vários níveis e conexões de alta resolução.")
        )
      ],
      lab: "rf",
      quiz: [
        Q("Duas Conv 3, s = 1, d = 1 têm campo receptivo:", ["3", "5", "9"], 1, "3 + (3 − 1) = 5."),
        Q("Após uma camada stride 2, j muda como?", ["Divide por 2", "Multiplica por 2", "Não muda"], 1, "O salto acumulado cresce pelo fator do stride."),
        Q("Campo teórico igual a 9 significa:", ["Todos os valores contribuem igualmente", "Extensão máxima da dependência possível", "9 filtros"], 1, "Não informa a importância efetiva de cada pixel.")
      ],
      summary: "O campo receptivo e o salto acumulado ajudam a entender a escala espacial vista por cada unidade."
    },
    {
      id: "propagacao-direta-cnn",
      chapter: 9,
      title: "Da imagem à decisão: uma CNN inteira",
      time: "35 min",
      lead: "Vamos costurar tudo em uma rede pequena, acompanhando os tensores e valores desde a entrada até a previsão.",
      goals: [
        "Acompanhar o forward pass.",
        "Ler as dimensões de cada estágio.",
        "Identificar extração de características e decisão."
      ],
      sections: [
        S("A arquitetura escolhida",
          p("Nesta rede didática, usamos uma imagem 6×6×1, dois filtros 3×3 sem padding, ReLU, max pooling 2×2, global average pooling e uma cabeça densa com duas classes.") +
          tab(["Estágio", "Dimensão (HWC)", "Parâmetros"], [["Entrada", "6×6×1", "0"], ["Conv 3×3", "4×4×2", "20"], ["ReLU", "4×4×2", "0"], ["Max pool", "2×2×2", "0"], ["GAP", "2", "0"], ["Densa", "2", "6"]]) +
          eq("X → Z → A → M → g → z → p̂", "Cada símbolo identifica uma etapa; z são logits e p̂ são probabilidades após softmax.") +
          p("Há 26 parâmetros treináveis nessa configuração, embora a quantidade de ativações dependa do tamanho da entrada.")
        ),
        S("Do local ao global",
          p("Os filtros iniciais respondem a padrões locais. A ReLU modifica a resposta; o pooling resume; GAP obtém um resumo por canal; a camada densa mistura esses resumos para emitir dois escores. Nenhuma etapa é uma fotografia da realidade: todos os valores são resultados de contas.") +
          eq("z<sub>k</sub> = ∑<sub>c</sub> W<sub>kc</sub> g<sub>c</sub> + b<sub>k</sub>")
        ),
        S("O que significa prever?",
          p("O forward pass usa parâmetros atuais para obter uma saída. Não há aprendizado nessa fase. O treinamento modifica parâmetros a partir da perda; a inferência aplica parâmetros já selecionados.") +
          note("Exemplo didático", "Os filtros e a cabeça desta demonstração são escolhidos manualmente para mostrar o mecanismo. O laboratório de treinamento aprenderá pesos de verdade, em uma tarefa sintética separada.")
        )
      ],
      lab: "forward",
      quiz: [
        Q("Depois da Conv 3×3 válida em 6×6 há:", ["4×4 por filtro", "6×6 por filtro", "3×3 por filtro"], 0, "6 − 3 + 1 = 4."),
        Q("Qual etapa converte cada canal inteiro em um número?", ["ReLU", "GAP", "Padding"], 1, "Global average pooling."),
        Q("O forward pass atualiza pesos automaticamente?", ["Sim", "Não", "Somente a ReLU"], 1, "O forward calcula a saída com os pesos atuais.")
      ],
      summary: "Uma CNN completa é uma composição de operações com dimensões e funções específicas; o forward utiliza parâmetros existentes."
    },
    {
      id: "probabilidade-perda",
      chapter: 10,
      title: "Logits, softmax e função de perda",
      time: "30 min",
      lead: "A decisão não é apenas escolher uma classe: o treinamento necessita de um número que quantifique o erro.",
      goals: [
        "Calcular softmax estável.",
        "Entender entropia cruzada e o rótulo.",
        "Diferenciar score, probabilidade e confiança calibrada."
      ],
      sections: [
        S("Dos escores às probabilidades",
          p("A camada final de classificação multiclasse fornece logits zₖ, números reais sem restrição. Softmax transforma os logits em valores positivos que somam 1.") +
          eq("p̂<sub>k</sub> = exp(z<sub>k</sub> − m) / ∑<sub>r</sub> exp(z<sub>r</sub> − m)", "m = max(z); subtrair m evita overflow e não muda o resultado.") +
          p("Para z = [2, 1, 0], as probabilidades são aproximadamente [0,665; 0,245; 0,090]. A maior não garante uma previsão correta.")
        ),
        S("Comparando com a resposta correta",
          p("Para classes mutuamente exclusivas, o rótulo verdadeiro pode ser mostrado como um vetor one-hot y ou simplesmente como um índice t. A entropia cruzada mede a discrepância: quanto menor a probabilidade atribuída à classe correta, maior a penalidade.") +
          eq("ℒ = −∑<sub>k</sub> y<sub>k</sub> log(p̂<sub>k</sub>) = −log(p̂<sub>t</sub>)") +
          p("Nos logits acima, se t = 0, ℒ ≈ 0,408; se t = 2, ℒ ≈ 2,408. A previsão por argmax é a mesma, mas a perda muda.")
        ),
        S("Saída e tarefa precisam combinar",
          p("Classificação binária pode usar um logit e sigmoid com BCE. Classificação multiclasse exclusiva pode usar softmax e entropia cruzada. Classificação multi-label, em que várias classes podem ser positivas ao mesmo tempo, costuma usar sigmoids independentes.") +
          note("Estabilidade numérica", "Na prática numérica, costuma-se calcular a perda diretamente sobre os logits para evitar instabilidades. Além disso, a probabilidade produzida pelo modelo não é necessariamente bem calibrada.")
        )
      ],
      lab: "loss",
      quiz: [
        Q("Qual propriedade a softmax satisfaz?", ["Soma das probabilidades é 1", "Transforma tudo em 0 ou 1", "Cada probabilidade pode ser negativa"], 0, "Normaliza valores exponenciais."),
        Q("Se p̂ da classe correta diminui, −log(p̂) faz o quê?", ["Diminui", "Aumenta", "Permanece fixa"], 1, "O log decresce ao aproximar-se de 0."),
        Q("Para rótulos não exclusivos, uma opção é:", ["Sigmoids independentes", "Softmax obrigatória", "Somente argmax"], 0, "Permite múltiplos positivos simultâneos.")
      ],
      summary: "Softmax cria distribuição sobre classes; a entropia cruzada fornece um objetivo diferenciável de classificação."
    }
  ];

  chapters.forEach(item => co.lessons.push(buildLesson(item)));
})();
