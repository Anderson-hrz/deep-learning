(() => {
  "use strict";
  const { p, eq, note, bridge, Q, S, buildLesson } = window.CNN_HELPERS;
  const co = window.COURSE_CONTENT["redes-convolucionais"];

  const chapters = [
    {
      id: "gradientes-filtro",
      chapter: 11,
      title: "Como o filtro aprende: derivada e retropropagação",
      time: "40 min",
      lead: "Em vez de decorar backpropagation, vamos seguir o caminho inverso dos números em uma convolução minúscula.",
      goals: [
        "Calcular o gradiente de um peso compartilhado.",
        "Aplicar a regra da cadeia.",
        "Verificar a derivada por diferença finita e executar um passo."
      ],
      sections: [
        S("O objetivo é alterar os pesos",
          p("Considere entrada X, filtro K, saída de convolução válida Z, ativação A = ReLU(Z) e resumo g = média(A). Usaremos a perda quadrática ℒ = ½(g − t)², apenas para tornar a conta curta. Queremos descobrir como uma pequena alteração em cada peso afeta ℒ.") +
          eq("∂ℒ/∂g = g − t &nbsp; · &nbsp; ∂g/∂A[i,j] = 1/(H′W′)") +
          eq("δ[i,j] = ∂ℒ/∂Z[i,j] = (g − t)/(H′W′) · 1<sub>Z[i,j]&gt;0</sub>", "Usamos derivada 0 na origem, uma convenção da ReLU.")
        ),
        S("Um peso participa de várias janelas",
          p("Se K[u,v] aparece em todas as saídas, seu gradiente deve acumular todas as contribuições. Em stride 1, sem padding e com um canal:") +
          eq("∂ℒ/∂K[u,v] = ∑<sub>i,j</sub> δ[i,j] X[i+u, j+v]") +
          eq("∂ℒ/∂b = ∑<sub>i,j</sub> δ[i,j]") +
          p("O mesmo peso compartilhado recebe informação de todas as posições. Para várias imagens, somamos ou fazemos a média conforme a definição da perda; para vários canais, acumulamos sobre os caminhos que usam cada parâmetro.")
        ),
        S("Atualizar e conferir",
          eq("K ← K − η ∇<sub>K</sub>ℒ &nbsp; · &nbsp; b ← b − η ∂ℒ/∂b") +
          p("η é a taxa de aprendizado. Se for muito grande, a perda pode aumentar. A diferença finita central [ℒ(K + εE_uv) − ℒ(K − εE_uv)]/(2ε) aproxima a derivada quando ℒ é suave no ponto. Perto de uma mudança de sinal da ReLU, pode haver discrepância porque a função não é diferenciável.") +
          bridge("A regra da cadeia estende esse raciocínio para todas as camadas. Em modelos maiores, a diferenciação automática aplica exatamente a mesma matemática.")
        )
      ],
      lab: "backprop",
      quiz: [
        Q("Por que somamos sobre todas as posições ao derivar um peso?", ["O peso é compartilhado", "Todos os pixels são iguais", "A perda não depende da janela"], 0, "Cada ocorrência do peso contribui."),
        Q("No gradiente descendente, usamos:", ["+η∇ℒ", "−η∇ℒ", "Somente a perda"], 1, "O sinal negativo aponta para a descida local."),
        Q("A diferença finita central é útil para:", ["Verificar aproximadamente uma derivada", "Garantir precisão perfeita", "Substituir todo treinamento"], 0, "Aproxima a derivada em pontos suaves.")
      ],
      summary: "Retropropagação é a aplicação organizada da regra da cadeia, acumulando gradientes de pesos compartilhados."
    },
    {
      id: "treinamento-local",
      chapter: 12,
      title: "Treine uma CNN de verdade",
      time: "40 min",
      lead: "Agora o navegador aprenderá dois filtros a distinguir padrões verticais e horizontais, com exemplos sintéticos.",
      goals: [
        "Observar perda e acurácia por época.",
        "Comparar treino e validação.",
        "Inspecionar filtros antes e depois das atualizações."
      ],
      sections: [
        S("O pequeno conjunto de dados",
          p("Geramos imagens 6×6 de barras verticais ou horizontais, em várias posições, com ruído determinístico. Separamos exemplos de treino e validação com sementes diferentes. Esta tarefa é pequena e artificial: serve para verificar o processo, e não para relatar desempenho científico.") +
          p("A rede usa 2 filtros 3×3, ReLU, GAP e uma camada densa de duas saídas. Não usamos pooling intermediário aqui, para manter a diferenciação e a visualização simples.") +
          eq("X → Conv → ReLU → GAP → Dense → softmax")
        ),
        S("Uma época de treinamento",
          p("Para cada exemplo, fazemos forward, calculamos a perda e propagamos os gradientes. O laboratório calcula gradientes médios de um lote que contém todo o conjunto de treino (batch gradient descent). Uma época corresponde a uma atualização com esse conjunto.") +
          eq("θ<sub>e+1</sub> = θ<sub>e</sub> − η (1/N) ∑<sub>n</sub> ∇<sub>θ</sub>ℒ<sub>n</sub>") +
          p("A derivada da entropia cruzada em relação a cada logit é p̂_k − y_k. Isso liga a classificação ao gradiente enviado pela cabeça densa aos blocos convolucionais.")
        ),
        S("O que olhar no gráfico?",
          p("A perda mede o erro segundo o objetivo; acurácia mede a frequência de rótulos corretos por argmax. É possível reduzir a perda sem mudar a acurácia. Compare a curva de validação, que não atualiza os pesos.") +
          note("Experimento limitado", "As sementes são fixas para reprodutibilidade; os padrões de treino e validação são próximos e não representam dados clínicos. A convergência depende da inicialização e da taxa de aprendizado.")
        )
      ],
      lab: "train",
      quiz: [
        Q("Qual conjunto modifica os parâmetros?", ["Validação", "Treino", "Ambos sem distinção"], 1, "Validação apenas mede o desempenho."),
        Q("O que é uma época no laboratório?", ["Uma atualização após usar todos os exemplos de treino", "Um único pixel", "Um filtro a mais"], 0, "É batch gradient descent com o lote inteiro."),
        Q("Acurácia pode ficar constante e perda diminuir?", ["Sim", "Não", "Somente na validação"], 0, "As probabilidades podem melhorar sem mudar o argmax.")
      ],
      summary: "Treinar é repetir forward, perda, backpropagation e atualização; acompanhar validação é essencial."
    },
    {
      id: "generalizacao-cnn",
      chapter: 13,
      title: "Generalização, dados e regularização",
      time: "30 min",
      lead: "Uma CNN pode acertar exemplos que já viu e falhar em imagens novas. Como avaliar e reduzir esse risco?",
      goals: [
        "Separar treino, validação e teste.",
        "Distinguir aumentos plausíveis de alterações de rótulo.",
        "Entender overfitting e regularização."
      ],
      sections: [
        S("Estudar para a prova não é memorizar a prova",
          p("Overfitting ocorre quando o modelo se adapta a peculiaridades do treino que não ajudam em dados novos. Mantenha um conjunto de validação para decisões de desenvolvimento e um teste independente para avaliação final.") +
          note("Em dados médicos", "Separe por paciente ou unidade independente, não simplesmente por imagem, quando imagens do mesmo paciente se parecem. Pré-processamentos ajustados aos dados também devem ser estimados apenas no treino. Isso reduz o risco de vazamento.")
        ),
        S("Aumentar exemplos sem inventar informação",
          p("Data augmentation transforma a entrada de maneira compatível com a tarefa: deslocar uma figura mantendo sua classe, variar contraste ou adicionar ruído em limites plausíveis. Se houver máscara de segmentação, uma transformação espacial deve ser aplicada de forma consistente à imagem e à máscara.") +
          p("Para máscaras discretas, interpolação por vizinho mais próximo preserva os identificadores de classe. Transformações como rotação ou espelhamento não são sempre válidas, principalmente quando orientação anatômica ou lateralidade têm significado.")
        ),
        S("Outras formas de controlar a complexidade",
          p("Weight decay penaliza ou controla magnitudes de parâmetros (a forma exata depende do otimizador); dropout desativa aleatoriamente ativações durante o treino, com escalonamento apropriado; early stopping seleciona uma etapa com base na validação.") +
          eq("ℒ<sub>reg</sub> = ℒ<sub>dados</sub> + λ‖θ‖₂²", "Exemplo de penalização L2, não identidade universal com weight decay desacoplado.") +
          bridge("Aumentar os dados não substitui diversidade real de pacientes e equipamentos nem corrige automaticamente mudanças de domínio.")
        )
      ],
      lab: "augment",
      quiz: [
        Q("Qual separação evita que imagens do mesmo paciente vazem para teste?", ["Separação aleatória por pixel", "Separação por paciente", "Usar treino como teste"], 1, "A unidade independente é o paciente."),
        Q("Ao transladar uma imagem com máscara, devemos:", ["Manter a máscara parada", "Transladar a máscara do mesmo modo", "Usar a máscara como intensidade"], 1, "A correspondência espacial precisa ser preservada."),
        Q("Selecionar hiperparâmetros repetidamente pelo teste:", ["É ideal", "Pode comprometer a independência do teste", "Elimina overfitting"], 1, "Usamos validação para decisões.")
      ],
      summary: "Generalização exige conjuntos independentes, transformações plausíveis e avaliação além da perda de treino."
    },
    {
      id: "batchnorm-residuos",
      chapter: 14,
      title: "Blocos modernos: normalização e residuais",
      time: "35 min",
      lead: "Redes profundas precisam de blocos que facilitem o fluxo de informação e a otimização.",
      goals: [
        "Calcular a normalização de um canal.",
        "Distinguir treino e inferência da BatchNorm.",
        "Entender conexões residuais e compatibilidade de dimensões."
      ],
      sections: [
        S("Normalização de ativações",
          p("Batch Normalization em uma CNN normaliza cada canal usando estatísticas sobre exemplos e posições espaciais do lote. Depois aplica escala γ e deslocamento β aprendidos.") +
          eq("μ = (1/M) ∑ xᵢ &nbsp; · &nbsp; v = (1/M) ∑ (xᵢ − μ)²") +
          eq("yᵢ = γ (xᵢ − μ) / √(v + ε) + β", "ε > 0 evita divisão por zero. M = N·H·W por canal.") +
          p("Se x = [1, 3, 5, 7], μ = 4 e v = 5. Com γ = 1, β = 0 e ε pequeno, y ≈ [−1,34; −0,45; 0,45; 1,34].")
        ),
        S("Treino não é inferência",
          p("Durante o treino, as estatísticas do lote determinam a transformação e atualizam estimativas acumuladas. Em inferência, normalmente usamos as estimativas armazenadas.") +
          note("Lotes pequenos", "BatchNorm pode estimar estatísticas ruidosas com poucos exemplos. GroupNorm e outras normalizações são alternativas, mas não são equivalentes.")
        ),
        S("A conexão residual",
          p("Em vez de aprender diretamente a transformação H(x), um bloco residual calcula F(x) e soma a entrada: y = x + F(x). Quando as dimensões não coincidem, podemos usar uma projeção P(x), por exemplo Conv 1×1 com stride apropriado.") +
          eq("y = x + F(x) &nbsp; · &nbsp; dy/dx = I + J<sub>F</sub>(x)", "Na adição antes de uma possível ativação posterior.") +
          p("A soma oferece um caminho direto para informação e gradiente, mas não garante treinamento perfeito. A concatenação usada em U-Net é outra operação: aumenta o número de canais em vez de somar.")
        )
      ],
      lab: "blocks",
      quiz: [
        Q("A BatchNorm convolucional normaliza usualmente por:", ["Canal", "Classe verdadeira", "Filtro inteiro de pesos"], 0, "As estatísticas agregam lote e posições para cada canal."),
        Q("Em inferência, BatchNorm geralmente usa:", ["Estatísticas acumuladas", "Os rótulos verdadeiros", "Sempre média zero fixa"], 0, "O modo de avaliação utiliza estatísticas armazenadas."),
        Q("Uma soma residual exige:", ["Dimensões compatíveis", "Dobrar canais sempre", "Remover a entrada"], 0, "Uma projeção pode ajustar dimensões quando necessário.")
      ],
      summary: "Normalização estabiliza escalas e conexões residuais criam caminhos diretos entre blocos."
    }
  ];

  chapters.forEach(item => co.lessons.push(buildLesson(item)));
})();
