(() => {
  "use strict";
  const { p, eq, note, bridge, tab, Q, S, buildLesson } = window.CNN_HELPERS;
  const co = window.COURSE_CONTENT["redes-convolucionais"];

  const chapters = [
    {
      id: "classes-por-pixel",
      chapter: 15,
      title: "Da classificação de imagens à segmentação",
      time: "35 min",
      lead: "Em segmentação semântica, queremos decidir a classe de cada posição, e não apenas uma classe para a imagem inteira.",
      goals: [
        "Interpretar logits por pixel.",
        "Calcular Dice e IoU de máscaras.",
        "Distinguir perda de treino e métricas."
      ],
      sections: [
        S("Uma saída espacial",
          p("Em classificação, obtemos um vetor de C logits por imagem. Na segmentação semântica, obtemos H×W×C logits, um vetor por pixel. Uma Conv 1×1 pode converter o número de canais da última camada em C classes, preservando a resolução.") +
          eq("p̂[i,j,c] = softmax<sub>c</sub>(Z[i,j,c]) &nbsp; · &nbsp; Ŷ[i,j] = argmax<sub>c</sub> p̂[i,j,c]") +
          p("No caso binário, uma saída sigmoid por pixel pode ser convertida em máscara com um limiar. Em problema multiclasse exclusivo, argmax escolhe uma classe por posição.")
        ),
        S("Como avaliar máscaras?",
          p("Para uma classe, sejam P os pixels previstos positivos e G os pixels da referência. A interseção P ∩ G são verdadeiros positivos (TP). Pixels previstos em excesso são FP; pixels da referência omitidos são FN.") +
          eq("Dice = 2|P ∩ G| / (|P| + |G|) = 2TP / (2TP + FP + FN)") +
          eq("IoU = |P ∩ G| / |P ∪ G| = TP / (TP + FP + FN)") +
          p("Para TP = 6, FP = 2, FN = 1, Dice = 12/15 = 0,8 e IoU = 6/9 ≈ 0,667. Se ambos os conjuntos são vazios, a divisão é indefinida; declare a convenção de avaliação. No laboratório retornamos 1 para ambos vazios.")
        ),
        S("Aprender com regiões e fronteiras",
          p("Entropia cruzada por pixel pode ser combinada com uma perda Dice suave, que usa probabilidades e máscaras em vez de argmax. Por exemplo, para uma classe, 1 − (2∑pᵢyᵢ + ε)/(∑pᵢ + ∑yᵢ + ε). O ε e o tratamento de classes vazias devem ser declarados.") +
          bridge("Em imagens carotídeas, classes como lúmen, camada íntima-média e tecido podem ser mutuamente exclusivas. Dice por classe pode ser complementado por erros de interfaces e espessura; acurácia global pode esconder falhas de uma região pequena.")
        )
      ],
      lab: "segment",
      quiz: [
        Q("Para segmentação exclusiva de C classes, temos normalmente:", ["Um logit para toda a imagem", "C logits por pixel", "Somente um rótulo por lote"], 1, "A cabeça gera escores espacialmente organizados."),
        Q("TP = 6, FP = 2, FN = 1: Dice vale:", ["0,8", "0,667", "0,6"], 0, "12 / (12 + 2 + 1) = 0,8."),
        Q("A Dice suave de treinamento usa:", ["Somente argmax não diferenciável", "Probabilidades e alvos", "Somente os true negatives"], 1, "Permite gradientes sobre probabilidades.")
      ],
      summary: "Segmentação produz decisões por pixel; métricas de sobreposição e erros espaciais avaliam aspectos diferentes."
    },
    {
      id: "upsampling-decoder",
      chapter: 16,
      title: "Aumentar a resolução: upsampling e convolução transposta",
      time: "35 min",
      lead: "Como voltar de um mapa compacto a uma grade maior sem confundir aumento de resolução com recuperação perfeita?",
      goals: [
        "Calcular upsampling por repetição e interpolação.",
        "Entender a deposição de contribuições na convolução transposta.",
        "Calcular a dimensão da saída e identificar sobreposições."
      ],
      sections: [
        S("Uma grade pequena não é a imagem original",
          p("Depois de pooling ou stride, a informação pode ser descartada. Upsampling cria uma grade maior; vizinho mais próximo replica amostras, bilinear interpola entre valores vizinhos. Nenhum recupera por si só toda informação perdida.") +
          p("Uma combinação frequente é upsampling seguido de Conv 3×3. Outra é convolução transposta, uma transformação linear com pesos aprendíveis.")
        ),
        S("A transposta do operador",
          p("Para visualizar a ConvTranspose, cada célula de entrada deposita uma versão escalada do núcleo na saída. As contribuições de janelas sobrepostas são somadas; o viés é somado uma vez por posição. Para stride s, padding p simétrico, dilatação d e output padding op:") +
          eq("H<sub>out</sub> = (H<sub>in</sub> − 1)s − 2p + d(K − 1) + op + 1") +
          p("No laboratório usamos p = 0, d = 1, op = 0. Uma entrada 2×2 com kernel 3×3 e stride 2 gera 5×5.") +
          note("Transposta não é inversa", "A transposta corresponde ao adjunto da transformação linear da convolução para formas compatíveis. Não desfaz necessariamente a convolução. Output padding ajusta a dimensão em casos ambíguos; não equivale simplesmente a acrescentar zeros ao resultado.")
        ),
        S("Sobreposição e artefatos",
          p("Quando as contribuições se sobrepõem, algumas posições podem receber mais termos que outras. Dependendo de kernel, stride e pesos, surgem padrões periódicos indesejados. Upsampling seguido de convolução é uma opção para evitar certas formas desses artefatos.") +
          bridge("Um decoder aprende a produzir mapas de alta resolução usando representações compactas e, frequentemente, características de alta resolução do encoder.")
        )
      ],
      lab: "up",
      quiz: [
        Q("Upsampling por fator 2 de 2×2 gera:", ["2×2", "4×4", "3×3"], 1, "Duplica cada dimensão."),
        Q("ConvTranspose H_in = 2, s = 2, K = 3, p = 0, d = 1, op = 0: H_out vale:", ["4", "5", "6"], 1, "(2 − 1)×2 + 3 = 5."),
        Q("Convolução transposta é necessariamente a inversa?", ["Sim", "Não", "Só para stride 2"], 1, "O adjunto não é uma inversa em geral.")
      ],
      summary: "Decodificação aumenta a grade; recuperação de detalhe depende da informação disponível e da arquitetura."
    },
    {
      id: "arquitetura-unet",
      chapter: 17,
      title: "U-Net: contexto e detalhe unidos",
      time: "40 min",
      lead: "A U-Net liga o caminho de compressão ao de expansão para combinar contexto e localização.",
      goals: [
        "Acompanhar encoder, bottleneck e decoder.",
        "Calcular dimensões e concatenações.",
        "Entender skip connections sem supor cópia perfeita da imagem."
      ],
      sections: [
        S("O caminho de descida",
          p("O encoder extrai características com convoluções e reduz a resolução com pooling ou stride. Um mapa profundo tem maior campo receptivo, mas menor precisão espacial. O bottleneck é a representação mais compacta.") +
          tab(["Nível", "Dimensão ilustrativa"], [["Entrada", "32×32×1"], ["Encoder E1", "32×32×8"], ["Encoder E2", "16×16×16"], ["Bottleneck", "8×8×32"]]) +
          p("Usamos convoluções com padding que preserva H e W em cada bloco, uma escolha moderna para simplificar alinhamento.")
        ),
        S("O caminho de subida",
          p("O decoder amplia os mapas. Antes de refinar um nível, concatena canais provenientes de um nível de encoder com a mesma resolução. Se D tem 16×16×16 e E2 tem 16×16×16, concat(D, E2) tem 16×16×32.") +
          eq("D<sub>ℓ</sub> = ConvBlock(concat(Up(D<sub>ℓ+1</sub>), E<sub>ℓ</sub>))") +
          p("O bloco seguinte mistura e reduz canais, conforme o projeto. A última Conv 1×1 produz H×W×C logits. Na U-Net original, convoluções válidas exigiam recorte antes de certas concatenações; variantes com padding seguem outros alinhamentos.")
        ),
        S("Escolher uma U-Net para uma tarefa",
          p("A arquitetura é um princípio, não um número fixo de filtros. A profundidade deve respeitar a dimensão da imagem; regiões finas podem ser afetadas por reduções excessivas. Concatenação não é soma residual: concat soma quantidades de canais e mantém as ativações lado a lado.") +
          bridge("Uma segmentação carotídea de ROI estreita pode exigir atenção especial aos tamanhos da altura e largura. A resolução de saída, validade de padding, supervisão e avaliação de fronteiras devem ser pensadas junto à arquitetura.")
        )
      ],
      lab: "unet",
      quiz: [
        Q("Concatenação de 16×16×16 com 16×16×8 resulta em:", ["16×16×24", "32×32×16", "16×16×8"], 0, "Os canais somam; dimensões espaciais coincidem."),
        Q("O papel do encoder é:", ["Extrair características e reduzir resolução", "Somente produzir a máscara final", "Copiar a entrada sem processar"], 0, "Forma representações hierárquicas."),
        Q("A Conv 1×1 final pode gerar:", ["C logits por pixel", "Somente um logit por imagem", "Um kernel de entrada maior"], 0, "Transforma a dimensão de canais em classes.")
      ],
      summary: "U-Net combina mapas profundos com características de alta resolução; dimensões compatíveis são essenciais."
    },
    {
      id: "interpretacao-limites",
      chapter: 18,
      title: "O que uma CNN usa para decidir?",
      time: "30 min",
      lead: "Mapas de características e testes de oclusão ajudam a investigar decisões, mas não dão garantias de causalidade.",
      goals: [
        "Interpretar respostas de filtros e oclusão.",
        "Distinguir mapas de atribuição de evidências causais.",
        "Reunir o percurso em um estudo de auditoria."
      ],
      sections: [
        S("Olhar para dentro da rede",
          p("Visualizar mapas de características mostra onde e quanto uma camada respondeu. Um mapa de ativação não é obrigatoriamente uma explicação de uma classe. No caso de uma cabeça GAP seguida de densa linear, a contribuição espacial para o logit pode ser mostrada por um Class Activation Map.") +
          eq("CAM<sub>k</sub>[i,j] = ∑<sub>c</sub> W<sub>kc</sub> A[i,j,c]") +
          p("Para a arquitetura compatível com GAP, z_k = b_k + média(CAM_k). Outras arquiteturas empregam técnicas diferentes, por exemplo Grad-CAM, que usa pesos derivados de gradientes. O sinal e o método de normalização importam.")
        ),
        S("Teste de oclusão",
          p("Substitua uma região por um valor de referência e recalcule a previsão. Se o score da classe cai, essa alteração reduziu a evidência do modelo naquele exemplo. Formalmente, Δz_k = z_k(X) − z_k(X_ocluída). O laboratório usa probabilidades e logits de uma pequena CNN fixa.") +
          note("Cuidado", "Oclusão introduz padrões artificiais que podem estar fora da distribuição. A variação de score é dependente do modelo e da intervenção; não comprova uma relação causal no mundo real nem valida segurança clínica.")
        ),
        S("Estudo final: sua auditoria",
          p("Escolha uma imagem de barras no laboratório. Compare diferentes posições de oclusão, classes e valores. Registre: dimensões de cada etapa, intervalo de campos receptivos, alterações de logits, probabilidade e quais regiões tiveram maior impacto. Em seguida explique por que o mapa pode mudar com padding e com a posição.") +
          bridge("Em uma aplicação de pesquisa, combine inspeção visual com validação independente, análise de erros, medidas por classe e avaliação de casos difíceis. Uma explicação visual não substitui evidências quantitativas.")
        )
      ],
      lab: "occlusion",
      quiz: [
        Q("Mapa de ativação de um filtro é necessariamente a explicação da classe?", ["Sim", "Não", "Só se o mapa for colorido"], 1, "A relação com o logit depende das camadas seguintes."),
        Q("Oclusão mede:", ["Mudança de score após uma intervenção", "A causa real da doença", "Aumenta automaticamente a acurácia"], 0, "É uma análise dependente da intervenção e do modelo."),
        Q("A média do CAM na arquitetura GAP + densa linear, somada ao viés, é:", ["Logit da classe", "O rótulo verdadeiro", "O gradiente de todo filtro"], 0, "A linearidade permite decompor espacialmente o logit.")
      ],
      summary: "Entender CNN é conectar operações, dimensões, treinamento e avaliação, reconhecendo os limites da interpretação."
    }
  ];

  chapters.forEach(item => co.lessons.push(buildLesson(item)));
})();
