(function () {
    const eq = s => '<div class="math-block"><math display="block"><mrow>' + s + '</mrow></math></div>';
    const mi = s => '<mi>' + s + '</mi>', mn = s => '<mn>' + s + '</mn>', mo = s => '<mo>' + s + '</mo>';
    const sub = (s, i) => '<msub>' + mi(s) + (typeof i === 'number' ? mn(i) : mi(i)) + '</msub>';
    const sup = (s, i) => '<msup>' + mi(s) + mn(i) + '</msup>';
    const frac = (a, b) => '<mfrac><mrow>' + a + '</mrow><mrow>' + b + '</mrow></mfrac>';
    const lab = (id) => '<div class="lab-mount" data-lab="' + id + '"></div>';
    const quiz = (id, q, opts, correct, explanation) => '<form class="quiz" data-correct="' + correct + '" data-explanation="' + explanation + '"><p>' + q + '</p>' + opts.map((x, i) => '<label><input required type="radio" name="' + id + '" value="' + i + '"><span>' + x + '</span></label>').join('') + '<button class="secondary" type="submit">Verificar resposta</button><p class="feedback" aria-live="polite"></p></form>';
    const h2 = (id, t) => '<h2 id="' + id + '">' + t + '</h2>';
    const lessons = [
        {
            id: "neuronio", title: "O neurônio artificial", time: "20 min", subtitle: "Como uma operação matemática transforma números de entrada em uma resposta.",
            goals: ["Interpretar entradas, pesos, viés e ativação.", "Calcular a resposta de um neurônio com dois atributos.", "Compreender a diferença entre combinação afim e função de ativação."],
            body:
                h2("motivacao", "1. De informações a uma resposta") +
                '<p>Imagine um sistema que precisa decidir se certa mensagem parece relevante. Ele pode receber dois números: frequência de uma palavra e similaridade com um assunto de interesse. O modelo não lê as palavras diretamente: recebe uma representação numérica delas, um conjunto de <strong>atributos</strong>.</p><p>Para combinar informações, o neurônio artificial multiplica cada entrada por um parâmetro, soma os resultados, acrescenta um termo de ajuste e aplica uma função. A palavra “neurônio” aqui designa uma operação computacional, não uma simulação biológica detalhada.</p>' +
                h2("equacao", "2. A operação matemática") +
                eq(mi('z') + mo('=') + '<munderover>' + mo('∑') + '<mrow>' + mi('i') + mo('=') + mn(1) + '</mrow>' + mi('n') + '</munderover>' + sub('w', 'i') + sub('x', 'i') + mo('+') + mi('b')) +
                eq(mi('a') + mo('=') + mi('φ') + mo('(') + mi('z') + mo(')')) +
                '<div class="table-wrap"><table><thead><tr><th>Símbolo</th><th>O que significa</th></tr></thead><tbody><tr><td>xᵢ</td><td>i-ésimo atributo de entrada.</td></tr><tr><td>wᵢ</td><td>Peso associado à entrada; indica como ela contribui para z.</td></tr><tr><td>b</td><td>Viés: desloca o resultado mesmo quando as entradas são zero.</td></tr><tr><td>z</td><td>Pré-ativação, ou resultado da combinação afim.</td></tr><tr><td>φ</td><td>Função de ativação.</td></tr><tr><td>a</td><td>Ativação (saída do neurônio).</td></tr></tbody></table></div>' +
                '<p>O índice i identifica uma entrada, e n é a quantidade total de entradas. O símbolo Σ significa que somamos as contribuições de todas elas. Para n = 2, obtemos:</p>' +
                eq(mi('z') + mo('=') + sub('w', 1) + sub('x', 1) + mo('+') + sub('w', 2) + sub('x', 2) + mo('+') + mi('b')) +
                '<p>Se x₁ = 1, x₂ = 2, w₁ = 0,5, w₂ = 0,5 e b = 0, então z = 1,5. Com a ativação ReLU, que mantém valores positivos e transforma negativos em zero, a saída é 1,5.</p>' +
                h2("laboratorio", "3. Laboratório do neurônio") +
                '<p>Mova os controles, observe as conexões e percorra o cálculo. Experimente um peso negativo e altere o viés mantendo as entradas fixas.</p>' + lab("neuron") +
                '<div class="insight"><strong>O que observar</strong> Um peso negativo diminui a pré-ativação quando sua entrada é positiva. Já o viés adiciona uma constante. A ativação pode modificar o resultado da soma.</div>' +
                h2("vetores", "4. Uma notação mais compacta") +
                '<p>Em vez de escrever cada multiplicação, agrupamos os valores em vetores-coluna. O produto escalar soma os produtos correspondentes.</p>' +
                eq('<msup>' + mi('w') + mi('T') + '</msup>' + mi('x') + mo('=') + sub('w', 1) + sub('x', 1) + mo('+') + sub('w', 2) + sub('x', 2)) +
                eq(mi('z') + mo('=') + '<msup>' + mi('w') + mi('T') + '</msup>' + mi('x') + mo('+') + mi('b')) +
                '<details><summary>Aprofundamento: dimensões e transformação afim</summary><p>Se w e x pertencem a ℝⁿ e são vetores-coluna, wᵀx é um escalar. A transposição torna w um vetor-linha. A expressão wᵀx + b é uma transformação afim; é linear no sentido matemático estrito apenas quando b = 0.</p></details>' +
                h2("verificar", "5. Verifique sua compreensão") +
                quiz("q1", "Com x₁ = 2, x₂ = 3, w₁ = 1, w₂ = −1 e b = 2, quanto vale z?", ["−1", "1", "3"], 1, "z = 1 × 2 − 1 × 3 + 2 = 1.") +
                '<div class="note"><strong>Antes de avançar</strong> Uma rede é formada por operações como esta. Na próxima lição, veremos por que a função de ativação é indispensável para representar relações não lineares.</div>'
        },
        {
            id: "ativacoes", title: "Ativação e não linearidade", time: "25 min", subtitle: "Por que empilhar somas ponderadas não basta para representar problemas complexos?",
            goals: ["Interpretar ReLU, sigmoide e tangente hiperbólica.", "Reconhecer uma fronteira de decisão afim.", "Compreender por que a não linearidade amplia a capacidade de representação."],
            body:
                h2("motivacao", "1. O papel da ativação") +
                '<p>O neurônio calcula z e, depois, a = φ(z). Sem uma não linearidade entre camadas, várias transformações afins poderiam ser substituídas por apenas uma. A ativação modifica a família de funções que a rede consegue representar.</p>' +
                '<p>A ReLU (unidade linear retificada), a sigmoide e a tangente hiperbólica têm comportamentos diferentes:</p>' +
                eq(mi('ReLU') + mo('(') + mi('z') + mo(')') + mo('=') + mi('max') + mo('(') + mn(0) + mo(',') + mi('z') + mo(')')) +
                eq(mi('σ') + mo('(') + mi('z') + mo(')') + mo('=') + frac(mn(1), mn(1) + mo('+') + '<msup>' + mi('e') + '<mrow>' + mo('−') + mi('z') + '</mrow></msup>')) +
                eq(mi('tanh') + mo('(') + mi('z') + mo(')') + mo('=') + frac('<msup>' + mi('e') + mi('z') + '</msup>' + mo('−') + '<msup>' + mi('e') + '<mrow>' + mo('−') + mi('z') + '</mrow></msup>', '<msup>' + mi('e') + mi('z') + '</msup>' + mo('+') + '<msup>' + mi('e') + '<mrow>' + mo('−') + mi('z') + '</mrow></msup>')) +
                '<div class="table-wrap"><table><thead><tr><th>Função</th><th>Saída</th><th>Uso comum</th></tr></thead><tbody><tr><td>ReLU</td><td>[0, +∞)</td><td>Camadas ocultas.</td></tr><tr><td>Sigmoide</td><td>(0, 1)</td><td>Saída de classificação binária.</td></tr><tr><td>tanh</td><td>(−1, 1)</td><td>Representações limitadas e centradas em zero.</td></tr></tbody></table></div>' +
                h2("laboratorio", "2. Experimente as funções") +
                '<p>Compare curvas e mova z para observar a saída e a inclinação local. A inclinação é uma derivada: mede quanto a saída muda quando alteramos z ligeiramente.</p>' + lab("activation") +
                '<details><summary>Aprofundamento: derivadas das ativações</summary><p>Para z ≠ 0, a derivada da ReLU é 0 quando z é negativo e 1 quando é positivo. Em z = 0 ela não é diferenciável; implementações costumam escolher 0 nesse ponto. A sigmoide possui derivada σ(z)(1 − σ(z)), e tanh possui derivada 1 − tanh²(z).</p></details>' +
                h2("limites", "3. Por que uma reta não resolve tudo?") +
                '<p>Um classificador com duas entradas e escore z = w₁x₁ + w₂x₂ + b, usando o limiar z = 0, define uma fronteira que é uma reta quando pelo menos um peso não é zero. Existem dados que uma única reta não separa corretamente.</p><p>No XOR, a classe vale 1 quando apenas uma das entradas binárias é 1. Os exemplos positivos ocupam cantos opostos. Nenhuma reta separa os quatro pontos corretamente.</p>' +
                lab("xor") +
                '<div class="insight"><strong>Representação versus treinamento</strong> Se o modelo não tem capacidade de expressar a relação necessária, ajustar os pesos por mais tempo não resolve essa limitação. A rede com camadas ocultas e não linearidades pode expressar fronteiras mais complexas.</div>' +
                h2("composicao", "4. Empilhamento de camadas afins") +
                '<p>Considere duas transformações afins sem ativação entre elas, W₁x + b₁ e W₂h + b₂. Substituindo h:</p>' +
                eq(mi('z') + mo('=') + sub('W', 2) + mo('(') + sub('W', 1) + mi('x') + mo('+') + sub('b', 1) + mo(')') + mo('+') + sub('b', 2)) +
                eq(mi('z') + mo('=') + mo('(') + sub('W', 2) + sub('W', 1) + mo(')') + mi('x') + mo('+') + mo('(') + sub('W', 2) + sub('b', 1) + mo('+') + sub('b', 2) + mo(')')) +
                '<p>Obtemos novamente W′x + b′, uma transformação afim. Isso muda quando inserimos uma função não linear φ na camada intermediária: W₂φ(W₁x + b₁) + b₂ não precisa ser afim.</p>' +
                h2("verificar", "5. Verifique sua compreensão") +
                quiz("q2", "Por que usar ReLU entre camadas?", ["Porque elimina a necessidade de pesos.", "Porque introduz não linearidade e pode ampliar as funções representáveis.", "Porque garante que toda classificação seja correta."], 1, "Sem uma não linearidade intermediária, composições de camadas afins continuam afins.")
        },
        {
            id: "propagacao", title: "Camadas e propagação direta", time: "25 min", subtitle: "Acompanhe o caminho dos dados, da entrada até a predição, em uma rede com duas camadas de parâmetros.",
            goals: ["Identificar entrada, camada oculta e saída.", "Entender a dimensão dos pesos e as ativações.", "Executar o forward pass de uma pequena rede."],
            body:
                h2("arquitetura", "1. De um neurônio a uma rede") +
                '<p>Uma camada reúne vários neurônios que recebem o mesmo vetor de entrada. Cada neurônio possui seus próprios pesos e viés. Suas ativações formam outro vetor, que se torna a entrada da próxima camada.</p><p>Neste curso usaremos uma convenção consistente: vetores-coluna e pesos organizados por linhas, uma linha por neurônio de destino.</p>' +
                eq('<msup>' + mi('z') + '<mrow>' + mo('(') + mi('l') + mo(')') + '</mrow></msup>' + mo('=') + '<msup>' + mi('W') + '<mrow>' + mo('(') + mi('l') + mo(')') + '</mrow></msup>' + '<msup>' + mi('a') + '<mrow>' + mo('(') + mi('l') + mo('−') + mn(1) + mo(')') + '</mrow></msup>' + mo('+') + '<msup>' + mi('b') + '<mrow>' + mo('(') + mi('l') + mo(')') + '</mrow></msup>') +
                eq('<msup>' + mi('a') + '<mrow>' + mo('(') + mi('l') + mo(')') + '</mrow></msup>' + mo('=') + '<msup>' + mi('φ') + '<mrow>' + mo('(') + mi('l') + mo(')') + '</mrow></msup>' + mo('(') + '<msup>' + mi('z') + '<mrow>' + mo('(') + mi('l') + mo(')') + '</mrow></msup>' + mo(')')) +
                '<p>O sobrescrito (l) indica o número da camada, não uma potência. A ativação inicial a⁽⁰⁾ é o vetor de entrada x.</p>' +
                '<details><summary>Aprofundamento: dimensões dos objetos</summary><p>Se a camada l−1 contém nₗ₋₁ valores e a camada l contém nₗ neurônios, então W⁽ˡ⁾ tem dimensão nₗ × nₗ₋₁, b⁽ˡ⁾ ∈ ℝⁿˡ e z⁽ˡ⁾ ∈ ℝⁿˡ. O produto W⁽ˡ⁾a⁽ˡ⁻¹⁾ produz um vetor com exatamente nₗ valores.</p></details>' +
                h2("exemplo", "2. Nossa rede 2 → 2 → 1") +
                '<p>Usaremos duas entradas, dois neurônios ocultos com ReLU e uma saída com sigmoide. Os parâmetros iniciais são pequenos números fixos para podermos verificar todos os cálculos manualmente.</p>' +
                eq(sub('W', 1) + mo('=') + mo('[') + '<mtable><mtr><mtd><mn>0,5</mn></mtd><mtd><mn>0,5</mn></mtd></mtr><mtr><mtd><mn>−1</mn></mtd><mtd><mn>0,5</mn></mtd></mtr></mtable>' + mo(']') + mo(',') + sub('b', 1) + mo('=') + mo('[') + '<mtable><mtr><mtd><mn>0</mn></mtd></mtr><mtr><mtd><mn>−0,5</mn></mtd></mtr></mtable>' + mo(']')) +
                eq(sub('W', 2) + mo('=') + mo('[') + '<mtable><mtr><mtd><mn>0,8</mn></mtd><mtd><mn>−0,4</mn></mtd></mtr></mtable>' + mo(']') + mo(',') + sub('b', 2) + mo('=') + mo('−') + mn('0,2')) +
                '<p>Para x = (1, 2)ᵀ, calculamos z⁽¹⁾ = [1,5; −0,5]ᵀ e a⁽¹⁾ = [1,5; 0]ᵀ. A segunda camada combina essas ativações: z⁽²⁾ = 0,8 × 1,5 − 0,4 × 0 − 0,2 = 1. Aplicando a sigmoide, obtemos uma predição aproximada de 0,7311 (73,11% como escore probabilístico do modelo).</p>' +
                h2("laboratorio", "3. Acompanhe o forward pass") +
                '<p>Reinicie ou avance automaticamente para acompanhar cada neurônio. As conexões destacadas mostram os operandos utilizados no cálculo atual. Altere as entradas e experimente outras trajetórias.</p>' + lab("forward") +
                '<div class="note"><strong>Predição não é treinamento</strong> Na propagação direta, os pesos são mantidos fixos. Alterar a entrada muda as ativações, mas não altera os parâmetros da rede.</div>' +
                h2("saida", "4. Interpretando a saída") +
                '<p>Para classificação binária, utilizamos a sigmoide para obter um valor entre 0 e 1. Podemos definir uma regra de decisão: predizer 1 quando ŷ ≥ 0,5 e predizer 0 caso contrário. Uma saída de 0,73 é a estimativa do modelo, e não uma garantia de que ele esteja correto.</p><p>Em regressão, uma saída sem ativação restritiva pode representar um valor real. Em classificação multiclasse exclusiva, a softmax transforma múltiplos escores em valores não negativos cuja soma é 1; estudaremos essa extensão em outra etapa.</p>' +
                h2("verificar", "5. Verifique sua compreensão") +
                quiz("q3", "Se uma camada recebe 3 valores e tem 2 neurônios, qual a dimensão de W na convenção deste curso?", ["3 × 2", "2 × 3", "2 × 2"], 1, "Cada linha contém os 3 pesos de um neurônio de destino. Há duas linhas.")
        },
        {
            id: "aprendizado", title: "Como a rede aprende", time: "40 min", subtitle: "Meça a perda, calcule gradientes, atualize pesos e repita o ciclo de treinamento.",
            goals: ["Distinguir perda, gradiente e atualização dos parâmetros.", "Entender a regra da cadeia por meio de um exemplo numérico.", "Treinar uma MLP real, pequena, diretamente no navegador."],
            body:
                h2("perda", "1. Medir a qualidade de uma predição") +
                '<p>Até agora, utilizamos parâmetros fixos. Para aprender em uma tarefa supervisionada, precisamos de exemplos (x, y), nos quais x contém as entradas e y representa o alvo. O modelo calcula ŷ e uma função de perda L mede sua discordância com y.</p><p>Para classificação binária com saída sigmoide, a entropia cruzada binária (BCE) é uma escolha comum:</p>' +
                eq(mi('L') + mo('=') + mo('−') + mo('[') + mi('y') + mi('ln') + mo('(') + mi('ŷ') + mo(')') + mo('+') + mo('(') + mn(1) + mo('−') + mi('y') + mo(')') + mi('ln') + mo('(') + mn(1) + mo('−') + mi('ŷ') + mo(')') + mo(']')) +
                '<p>Se y = 1 e ŷ ≈ 0,7311, a perda é −ln(0,7311) ≈ 0,3133. Predições mais próximas de 1 reduzem essa perda para exemplos cuja classe verdadeira é 1.</p>' +
                h2("gradiente", "2. Derivada, gradiente e descida") +
                '<p>Uma derivada mede a taxa de variação de uma função. O gradiente reúne as derivadas parciais da perda em relação a cada parâmetro. Para reduzir a perda localmente, podemos modificar os parâmetros no sentido oposto ao gradiente.</p>' +
                eq(mi('θ') + mo('←') + mi('θ') + mo('−') + mi('η') + '<msub>' + mo('∇') + mi('θ') + '</msub>' + mi('L')) +
                '<div class="table-wrap"><table><thead><tr><th>Símbolo</th><th>Interpretação</th></tr></thead><tbody><tr><td>θ</td><td>Conjunto de pesos e vieses.</td></tr><tr><td>∇θL</td><td>Gradiente da perda em relação aos parâmetros.</td></tr><tr><td>η</td><td>Taxa de aprendizado, tamanho do passo.</td></tr></tbody></table></div>' +
                '<p>Em uma dimensão, para L(w) = (w − 2)², temos dL/dw = 2(w − 2). Se w = −1, o gradiente é −6. Com η = 0,1, o novo peso é −1 − 0,1(−6) = −0,4.</p>' + lab("descent") +
                '<div class="note"><strong>Um passo não garante melhora</strong> Para uma taxa de aprendizado inadequada, a atualização pode ultrapassar o mínimo e aumentar a perda. Redes neurais reais geralmente possuem superfícies de perda não convexas; não há garantia geral de encontrar o mínimo global.</div>' +
                h2("regra", "3. Regra da cadeia e retropropagação") +
                '<p>A perda depende da saída, a saída depende da pré-ativação e esta depende dos pesos. A regra da cadeia permite combinar as derivadas locais. Por exemplo, para um peso w de entrada da camada de saída:</p>' +
                eq(frac(mo('∂') + mi('L'), mo('∂') + mi('w')) + mo('=') + frac(mo('∂') + mi('L'), mo('∂') + mi('ŷ')) + mo('⋅') + frac(mo('∂') + mi('ŷ'), mo('∂') + mi('z')) + mo('⋅') + frac(mo('∂') + mi('z'), mo('∂') + mi('w'))) +
                '<p>Para BCE com sigmoide, a composição das duas primeiras derivadas simplifica para δ₂ = ŷ − y. A retropropagação calcula esses gradientes da saída para as camadas anteriores, reutilizando resultados já calculados. Não confunda retropropagação (cálculo de gradientes) com o otimizador (atualização dos parâmetros).</p>' +
                '<details><summary>Aprofundamento: cálculo dos gradientes da MLP</summary><p>Na convenção de vetores-coluna deste curso, δ₂ = ŷ − y. Os gradientes da saída são ∂L/∂W₂ = δ₂(a⁽¹⁾)ᵀ e ∂L/∂b₂ = δ₂. Na camada oculta, δ₁ = (W₂ᵀδ₂) ⊙ ReLU′(z⁽¹⁾), em que ⊙ denota produto elemento a elemento. Então ∂L/∂W₁ = δ₁xᵀ e ∂L/∂b₁ = δ₁. Todos esses cálculos usam os parâmetros anteriores à atualização.</p><p>Na origem da ReLU, empregamos a convenção computacional de derivada escolhida como zero.</p></details>' +
                h2("passos", "4. Retropropagação, passo a passo") +
                '<p>Vamos reutilizar exatamente a MLP 2 → 2 → 1 da lição anterior, agora com o alvo y = 1. A animação percorre o forward, a perda, os gradientes da camada de saída, os da camada oculta e a atualização simultânea dos parâmetros.</p>' + lab("backprop") +
                h2("treinar", "5. Treinamento em tempo real") +
                '<p>Agora usaremos quatro exemplos binários do problema OR, no qual o alvo vale 1 quando pelo menos uma entrada vale 1. Cada época deste laboratório usa todos os quatro exemplos (gradiente em lote completo). O gráfico mostra a perda média, recalculada após cada atualização.</p>' + lab("training") +
                '<div class="insight"><strong>O que a rede aprendeu?</strong> Os parâmetros se ajustam aos exemplos para reduzir a perda. A acurácia exibida é calculada nos quatro exemplos de treinamento, não mede generalização. Neste exercício didático, não há conjunto de teste independente.</div>' +
                h2("verificar", "6. Verifique sua compreensão") +
                quiz("q4", "Qual é a função da retropropagação?", ["Ajustar diretamente todos os pesos sem calcular derivadas.", "Calcular os gradientes da perda em relação aos parâmetros, por meio da regra da cadeia.", "Garantir o menor erro possível em qualquer conjunto de dados."], 1, "A retropropagação calcula gradientes. O otimizador usa esses gradientes para atualizar os parâmetros.") +
                '<div class="note"><strong>Próximos passos</strong> Compreender separadamente derivadas, gradientes, otimizadores, generalização, regularização e avaliação. O protótipo será ampliado em capítulos próprios.</div>'
        }
    ];
    window.COURSE_CONTENT["redes-neurais"] = {
        title: "Redes Neurais por dentro",
        description: "Uma introdução visual e matemática às redes neurais artificiais, para quem deseja compreender o funcionamento de uma MLP sem depender de conhecimentos prévios de programação ou cálculo.",
        lessons,
        roadmap: [
            ["Fundamentos", "Aprendizado de máquina, vetores, matrizes, funções e composição."],
            ["Arquitetura", "O neurônio, camadas, funções de ativação, classificação e regressão."],
            ["Treinamento", "Perda, derivadas, regra da cadeia, descida do gradiente, retropropagação."],
            ["Avaliação", "Generalização, treino e validação, hiperparâmetros e implementação em Python."]
        ],
        glossary: [
            ["Atributo", "Valor numérico que descreve uma entrada."], ["Peso", "Parâmetro multiplicador de uma conexão."], ["Viés", "Parâmetro aditivo que desloca a pré-ativação."], ["Ativação", "Resultado após aplicar uma função à pré-ativação."], ["Logit", "Escore antes da transformação para uma saída probabilística."], ["Gradiente", "Vetor de derivadas parciais de uma função."], ["Perda", "Função que quantifica discordância entre saída e alvo."], ["Época", "Uma passagem pelos exemplos do conjunto de treinamento."], ["Retropropagação", "Cálculo de derivadas em sentido inverso pelo grafo computacional."]
        ],
        references: [
            { title: "Kneusel, R. T. — Math for Deep Learning: What You Need to Know to Understand Neural Networks.", detail: "No Starch Press. Capítulos 5, 7–11.", url: "https://nostarch.com/math-deep-learning" },
        ]
    };
})();
