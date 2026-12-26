(function () {
    "use strict";
    // Módulo I. O conteúdo piloto permanece em content.js e conserva seus IDs.
    const h2 = (id, t) => '<h2 id="' + id + '">' + t + '</h2>';
    const eq = s => '<div class="math-block"><math display="block"><mrow>' + s + '</mrow></math></div>';
    const mi = s => '<mi>' + s + '</mi>', mn = s => '<mn>' + s + '</mn>', mo = s => '<mo>' + s + '</mo>';
    const sub = (s, i) => '<msub>' + mi(s) + (typeof i === 'number' ? mn(i) : mi(i)) + '</msub>';
    const sup = (s, i) => '<msup>' + mi(s) + (typeof i === 'number' ? mn(i) : mi(i)) + '</msup>';
    const sum = () => '<munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>n</mi></munderover>';
    const mathMatrix = rows => '<mo>[</mo><mtable>' + rows.map(row => '<mtr>' + row.map(v => '<mtd><mn>' + v + '</mn></mtd>').join('') + '</mtr>').join('') + '</mtable><mo>]</mo>';
    const lab = id => '<div class="lab-mount" data-lab="' + id + '"></div>';
    const anim = id => '<div class="anim-mount" data-anim="' + id + '"></div>';
    const attr = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
    const quiz = (id, q, opts, correct, explanation) => '<form class="quiz" data-correct="' + correct + '" data-explanation="' + attr(explanation) + '"><p>' + q + '</p>' + opts.map((x, i) => '<label><input required type="radio" name="' + id + '" value="' + i + '"><span>' + x + '</span></label>').join('') + '<button class="secondary" type="submit">Verificar resposta</button><p class="feedback" aria-live="polite"></p></form>';
    const table = (headers, rows, cls) => '<div class="table-wrap"><table' + (cls ? ' class="' + cls + '"' : '') + '><thead><tr>' + headers.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(v => '<td>' + v + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
    const lessons = [
        {
            id: "aprender-dados", chapter: "01", status: "complete", title: "O que significa aprender com dados?", time: "25 min", subtitle: "Entenda a diferença entre dados, modelos, parâmetros e aprendizado antes de construir um neurônio.",
            goals: ["Identificar atributos, exemplos, alvos e predições.", "Distinguir uma regra definida manualmente de parâmetros ajustados a partir dos exemplos.", "Compreender a diferença entre treinamento e inferência."],
            body:
                h2("motivacao", "1. De observações a uma regra") +
                '<p>Imagine que precisamos organizar objetos de acordo com duas características medidas de 0 a 5: tamanho e intensidade de cor. Uma pessoa analisou alguns objetos e indicou se cada um pertence à classe de interesse. Queremos utilizar essas observações para tomar uma decisão sobre um objeto que ainda não foi classificado.</p><p>Um computador não recebe diretamente a ideia de “grande” ou “mais colorido”. Recebe números que representam essas características. Cada número é um <strong>atributo</strong> (<i>feature</i>); a lista de atributos de um objeto constitui sua representação.</p>' +
                table(["Exemplo", "Tamanho x₁", "Intensidade x₂", "Classe y"], [["A", "1", "1", "0"], ["B", "2", "1", "0"], ["C", "1", "4", "1"], ["D", "4", "1", "1"], ["E", "3", "3", "1"], ["F", "3", "1", "0"]]) +
                '<p>Este conjunto é sintético, preparado para estudo. A classe 1 significa “pertence à classe de interesse”; 0 significa “não pertence”. A classe que realmente queremos predizer é chamada de <strong>alvo</strong> (<i>target</i>).</p>' +
                h2("representar", "2. Representando um exemplo matematicamente") +
                '<p>Na tabela anterior, cada objeto foi descrito por dois números separados: tamanho (<i>x</i>₁) e intensidade de cor (<i>x</i>₂), além do alvo (<i>y</i>). Em vez de lidar com variáveis soltas, queremos agrupar todas as características de entrada de um mesmo objeto sob um único símbolo para entregá-las juntas ao modelo. Fazemos isso empilhando os atributos em ordem fixa dentro de colchetes , estrutura chamada <strong>vetor</strong> (que estudaremos em detalhe na próxima lição):</p>' +
                eq(mi('𝐱') + mo('=') + '<mo>[</mo><mtable><mtr><mtd>' + sub('x', 1) + '</mtd></mtr><mtr><mtd>' + sub('x', 2) + '</mtd></mtr></mtable><mo>]</mo>') +
                '<p>A letra <strong>x</strong> em negrito representa o conjunto ordenado de atributos de um objeto: a primeira posição guarda o tamanho (<i>x</i>₁) e a segunda guarda a intensidade de cor (<i>x</i>₂). Por exemplo, para o objeto C da tabela (tamanho 1 e intensidade 4), o vetor de entrada tem componentes <i>x</i>₁ = 1 e <i>x</i>₂ = 4. Repare que o alvo <i>y</i> = 1 fica fora do vetor <strong>x</strong>: <strong>x</strong> é o que fornecemos ao modelo para perguntar a classe, enquanto <i>y</i> é a resposta que desejamos prever.</p>' +
                '<p>Um par (<strong>x</strong>, <i>y</i>) descreve apenas uma linha da tabela. Para representar a tabela inteira , isto é, toda a coleção numerada de exemplos disponíveis , definimos o <strong>conjunto de dados</strong> (<i>dataset</i>) pela equação:</p>' +
                eq(mi('𝒟') + mo('=') + '<msubsup><mrow>' + mo('{') + mo('(') + '<msup><mi>𝐱</mi><mrow><mo>[</mo><mi>s</mi><mo>]</mo></mrow></msup>' + mo(',') + '<msup><mi>y</mi><mrow><mo>[</mo><mi>s</mi><mo>]</mo></mrow></msup>' + mo(')') + mo('}') + '</mrow><mrow><mi>s</mi><mo>=</mo><mn>1</mn></mrow><mi>N</mi></msubsup>') +
                '<p>Aqui, 𝒟 (lê-se “D caligráfico”) representa o conjunto completo de dados, <i>N</i> é a quantidade total de exemplos (na nossa tabela, <i>N</i> = 6) e o índice entre colchetes <code>[s]</code> indica qual observação estamos olhando, variando de <i>s</i> = 1 até <i>N</i>. Assim, cada par (<strong>x</strong><sup>[<i>s</i>]</sup>, <i>y</i><sup>[<i>s</i>]</sup>) reúne a entrada e o alvo do <i>s</i>-ésimo objeto , os colchetes deixam explícito que <code>[s]</code> é apenas um número de identificação do exemplo, e não uma potência.</p>' +
                h2("modelo", "3. O que é um modelo?") +
                '<p>Um modelo é uma função que transforma entrada em predição. Vamos adotar uma regra simples: somar tamanho e intensidade e classificar como 1 quando a soma for maior ou igual a um limiar τ. A letra τ representa a variável que deve ser ajustada para que o modelo se adeque aos dados. Matematicamente, podemos representar essa ideia pela seguinte equação:</p>' +
                eq(sub('f', 'τ') + mo('(') + mi('𝐱') + mo(')') + mo('=') + '<mo>{</mo><mtable columnalign="left"><mtr><mtd><mn>1</mn></mtd><mtd><mtext>se</mtext><mspace width="0.4em"></mspace>' + sub('x', 1) + mo('+') + sub('x', 2) + mo('≥') + mi('τ') + '</mtd></mtr><mtr><mtd><mn>0</mn></mtd><mtd><mtext>caso contrário</mtext></mtd></mtr></mtable>') +
                '<p><strong>Como ler a equação:</strong> “a função <i>f</i> configurada pelo limiar τ, aplicada ao objeto <strong>x</strong>, vale 1 se a soma de <i>x</i>₁ com <i>x</i>₂ for maior ou igual a τ; caso contrário, vale 0”. A chave <code>{</code> indica uma regra definida por casos: o modelo testa a condição de cada linha e devolve o número correspondente.</p>' +
                table(
                    ["Símbolo", "Como ler", "O que significa"],
                    [
                        ["<i>f</i><sub>τ</sub>(<b>x</b>)", "efe índice tau de x", "Regra (função) do modelo avaliada na entrada <b>x</b> usando o limiar τ."],
                        ["<b>x</b>", "x em negrito", "Vetor de entrada do exemplo observado, que agrupa os dois atributos do objeto."],
                        ["<i>x</i>₁ e <i>x</i>₂", "x um e x dois", "Variáveis de entrada (atributos medidos de 0 a 5): <i>x</i>₁ é o tamanho e <i>x</i>₂ é a intensidade de cor. Mudam de um objeto para outro."],
                        ["τ", "tau (letra grega)", "Parâmetro ajustável da regra (limiar de corte): define a soma mínima para classificar o objeto como 1."],
                        ["≥", "maior ou igual a", "Operador de comparação; se a soma <i>x</i>₁ + <i>x</i>₂ empatar com τ ou ultrapassá-lo, a condição é verdadeira."],
                        ["1 e 0", "um e zero", "Respostas possíveis da decisão: 1 indica que pertence à classe de interesse e 0 indica que não pertence."]
                    ],
                    "notation-table"
                ) +
                '<p>Note a diferença de papel entre as letras: <i>x</i>₁ e <i>x</i>₂ vêm da observação de cada objeto, enquanto τ define a própria regra de decisão , a operação de soma e comparação permanece a mesma, mas mudar τ desloca a fronteira da decisão. O valor devolvido por essa regra recebe um símbolo próprio: <strong>ŷ</strong> (lê-se “<i>y</i> com chapéu”, ou <i>y-hat</i>, em inglês), que representa a <strong>predição</strong> (<i>prediction</i>) do modelo. Em matemática e aprendizado de máquina, o circunflexo (“chapéu”) sobre uma variável indica uma estimativa calculada pelo modelo, diferenciando-a do <strong>alvo</strong> real <i>y</i> (sem chapéu) observado nos dados.</p>' +
                '<p>Nesta primeira regra existe apenas um parâmetro ajustável (τ), de modo que a saída é ŷ = <i>f</i><sub>τ</sub>(<b>x</b>). Porém, modelos mais expressivos , como as redes neurais que construiremos adiante , possuem vários parâmetros ajustados ao mesmo tempo. Para representar qualquer modelo parametrizado de forma única, utilizamos a equação geral da predição:</p>' +
                eq(mi('ŷ') + mo('=') + '<msub><mi>f</mi><mi>θ</mi></msub>' + mo('(') + mi('𝐱') + mo(')')) +
                '<p><strong>Como ler esta equação:</strong> “<i>y</i> com chapéu é igual a efe índice teta de <strong>x</strong>”. Nela, o símbolo <strong>θ</strong> é a letra grega <strong>teta</strong> (<i>theta</i>), adotada por convenção para reunir todo o conjunto de parâmetros ajustáveis do modelo:</p>' +
                '<ul>' +
                '<li><strong>ŷ</strong> (“<i>y</i> com chapéu”): a predição calculada pelo modelo, que depois podemos comparar com o alvo verdadeiro <i>y</i>;</li>' +
                '<li><strong><i>f</i><sub>θ</sub></strong> (“efe índice teta”): a estrutura matemática do modelo configurada pelos parâmetros θ;</li>' +
                '<li><strong>θ</strong> (letra grega <i>teta</i>): a coleção de todos os parâmetros ajustáveis , neste primeiro exemplo θ contém somente o limiar τ, mas em uma rede neural reunirá todos os pesos e vieses;</li>' +
                '<li><strong>x</strong> (em negrito): o vetor com os atributos de entrada do exemplo avaliado.</li>' +
                '</ul>' +
                '<div class="note"><strong>Exemplo numérico</strong> Com τ = 4,5 e o objeto C, temos x₁ + x₂ = 1 + 4 = 5, que é maior que 4,5. Logo ŷ = 1. Como o alvo conhecido é y = 1, a predição corresponde ao alvo.</div>' +
                h2("laboratorio", "4. Laboratório: experimente e ajuste uma regra") +
                '<p>Observe a fronteira que separa as duas classes. Modifique τ e acompanhe a tabela de acertos. Em seguida, acione o ajuste automático: o programa avalia uma lista de limiares e seleciona aquele que classifica corretamente o maior número de exemplos apresentados.</p>' +
                lab("learn-rule") +
                '<div class="insight"><strong>Não confunda acerto em treino com acerto em novos dados.</strong> A exploração manual serve para compreender os parâmetros; a busca automática ajusta o limiar usando alvos conhecidos. Ambos podem atingir 6/6 no exemplo sintético, mas isso não garante que a regra classifique corretamente novos objetos.</div>' +
                h2("treino-inferencia", "5. Treinamento e inferência") +
                '<div class="concept-flow"><div><b>Treinamento</b><span>Entrada + alvo conhecido</span><span>Comparar predições e alvos</span><span>Ajustar parâmetros</span></div><div><b>Inferência</b><span>Nova entrada</span><span>Modelo com parâmetros fixos</span><span>Predição</span></div></div>' +
                '<p>Treinar é determinar os parâmetros a partir de exemplos. Inferir é aplicar a função parametrizada a uma entrada. Na inferência, não precisamos fornecer o alvo verdadeiro para calcular a saída; se o alvo estiver disponível, ele pode ser usado depois para avaliar o resultado.</p><p>O caso em que o treino dispõe de exemplos com alvo é chamado <strong>aprendizado supervisionado</strong>. Em aprendizado não supervisionado, procura-se estrutura nos dados sem esses rótulos associados. Este curso concentra-se no primeiro caso.</p>' +
                h2("tarefas", "6. Regressão ou classificação?") +
                table(["Tarefa", "Alvo", "Exemplo"], [["Regressão", "Um valor numérico", "Prever temperatura"], ["Classificação binária", "Uma de duas classes", "Objeto pertence ou não à classe"], ["Classificação multiclasse", "Uma de três ou mais classes", "Reconhecer um dígito de 0 a 9"]]) +
                '<details><summary>Aprofundamento: parâmetros e hiperparâmetros</summary><p>Parâmetros são os valores que o procedimento de treinamento ajusta. Hiperparâmetros são escolhas que controlam o modelo ou o aprendizado, como a quantidade de camadas e a taxa de aprendizado. Mais adiante distinguiremos esses grupos de forma rigorosa. A lista de limiares candidatos neste laboratório foi escolhida para ilustrar a busca, não aprendida.</p></details>' +
                h2("verificar", "7. Verifique sua compreensão") +
                quiz("f1a", "Na tabela dos objetos, quais são os atributos?", ["A classe y.", "Tamanho e intensidade.", "O limiar τ."], 1, "Os atributos são os números fornecidos ao modelo; a classe é o alvo e τ é o parâmetro.") +
                quiz("f1b", "Com x₁ = 2, x₂ = 3 e τ = 5, qual é a predição da regra?", ["0", "1", "Não é possível prever."], 1, "A soma é 5. A condição é maior ou igual a 5, portanto a predição é 1.") +
                quiz("f1c", "Uma regra acertou todos os exemplos usados para ajustá-la. Podemos garantir o mesmo resultado em novos exemplos?", ["Sim, sempre.", "Não; precisamos de avaliação em exemplos independentes.", "Sim, desde que use dois atributos."], 1, "O desempenho no conjunto de treino não é uma garantia de generalização.") +
                '<div class="note"><strong>Síntese</strong> Uma rede neural será uma função com muitos parâmetros que podem ser ajustados a partir dos dados. O próximo passo é entender como números e operações são representados matematicamente.</div>'
        },
        {
            id: "algebra-linear", chapter: "02", status: "complete", title: "Escalares, vetores, matrizes e tensores", time: "40 min", subtitle: "Aprenda a linguagem matemática que transforma conjuntos de atributos em cálculos de camadas.",
            goals: ["Identificar escalares, vetores, matrizes e tensores.", "Calcular soma, produto elemento a elemento e produto escalar.", "Multiplicar uma matriz por um vetor e verificar as dimensões."],
            body:
                h2("motivacao", "1. Como armazenar números relacionados?") +
                '<p>Na lição anterior, cada objeto tinha dois atributos. Podemos guardar cada valor separadamente, mas é mais conveniente organizá-los em estruturas que tornem as operações claras. A álgebra linear permite escrever muitas multiplicações e somas com uma única expressão.</p>' +
                '<p>De acordo com a quantidade de direções (ou <strong>eixos</strong>) usadas para organizar os números, damos um nome específico a cada estrutura matemática. Antes de realizar operações, conheça os quatro objetos representados nos quadros abaixo:</p>' +
                '<ul>' +
                '<li><strong>Escalar</strong> (<i>scalar</i>): um único número isolado , como o limiar τ, o alvo <i>y</i> ou a pontuação final calculada para um exemplo;</li>' +
                '<li><strong>Vetor</strong> (<i>vector</i>): uma sequência ordenada de números ao longo de uma única direção (neste curso, escrita em coluna), como o conjunto de atributos <strong>x</strong> de um objeto;</li>' +
                '<li><strong>Matriz</strong> (<i>matrix</i>): uma grade retangular organizada em duas direções , <strong>linhas e colunas</strong> ,, capaz de reunir os parâmetros de vários neurônios de uma só vez;</li>' +
                '<li><strong>Tensor</strong> (<i>tensor</i>): no sentido computacional usado em aprendizado profundo, um bloco numérico com múltiplos eixos (por exemplo, várias matrizes empilhadas em planos, estrutura comum para imagens coloridas ou lotes de dados).</li>' +
                '</ul>' +
                '<div class="shape-grid"><div><strong>Escalar</strong><div class="shape-demo"><i>3</i></div><small>Um único número</small></div><div><strong>Vetor</strong><div class="shape-demo"><div class="mini-grid" style="--col:1"><i>1</i><i>2</i></div></div><small>Uma sequência ordenada de 2 números</small></div><div><strong>Matriz</strong><div class="shape-demo"><div class="mini-grid" style="--col:2"><i>1</i><i>2</i><i>3</i><i>4</i></div></div><small>2 linhas × 2 colunas</small></div><div><strong>Tensor</strong><div class="shape-demo"><div class="tensor-demo"><div class="mini-grid" style="--col:2"><i>1</i><i>2</i><i>3</i><i>4</i></div><div class="mini-grid" style="--col:2"><i>5</i><i>6</i><i>7</i><i>8</i></div></div></div><small>Exemplo com 2 planos × 2 linhas × 2 colunas</small></div></div>' +
                '<p>Repare na progressão visual: escalares, vetores e matrizes correspondem aos casos de 0, 1 e 2 eixos, enquanto o último quadro ilustra um tensor de 3 eixos (planos, linhas e colunas). Nesta trilha sobre redes densas (MLPs), todas as contas utilizarão apenas <strong>escalares, vetores e matrizes</strong>.</p>' +
                h2("vetores", "2. Vetores e índices") +
                eq(mi('𝐱') + mo('=') + mathMatrix([[1], [2]]) + mo(',') + mi('𝐰') + mo('=') + mathMatrix([[0.5], [0.5]])) +
                '<p>Escrevemos os vetores como colunas. x₁ = 1 e x₂ = 2; w₁ = 0,5 e w₂ = 0,5. O índice indica a posição. Dois vetores de mesmo comprimento permitem soma e produto elemento a elemento.</p>' +
                eq(mi('𝐱') + mo('+') + mi('𝐰') + mo('=') + mathMatrix([[1.5], [2.5]])) +
                eq(mi('𝐱') + mo('⊙') + mi('𝐰') + mo('=') + mathMatrix([[0.5], [1]])) +
                '<p>Na soma adicionamos componentes correspondentes; em ⊙ multiplicamos componentes correspondentes. O resultado de ambas é, neste caso, um vetor de dimensão 2. A operação ⊙ é chamada produto de Hadamard.</p>' +
                h2("produto-escalar", "3. Produto escalar") +
                '<p>Na operação elemento a elemento (<strong>x</strong> ⊙ <strong>w</strong>) vimos como multiplicar pares da mesma posição, mas o resultado continuava sendo um vetor com números separados. Ao construirmos um neurônio artificial nos próximos capítulos, precisaremos dar um passo além: multiplicar cada atributo de entrada <i>x</i>ᵢ pelo seu peso correspondente <i>w</i>ᵢ e, em seguida, <strong>somar todas essas contribuições em um único número</strong> (um escalar).</p>' +
                '<p>Essa operação chama-se <strong>produto escalar</strong> (<i>dot product</i>). Para escrevê-la matematicamente a partir de dois vetores-coluna de mesmo comprimento <i>n</i>, transformamos a coluna <strong>w</strong> em uma linha (<strong>w</strong><sup>T</sup>) e indicamos a soma de todas as parcelas <i>w</i>ᵢ<i>x</i>ᵢ, da primeira posição (<i>i</i> = 1) até a última (<i>n</i>):</p>' +
                eq('<msup>' + mi('𝐰') + mi('T') + '</msup>' + mi('𝐱') + mo('=') + sum() + sub('w', 'i') + sub('x', 'i')) +
                '<p><strong>Como ler a equação:</strong> “<strong>w</strong> transposto vezes <strong>x</strong> é igual ao somatório, de <i>i</i> igual a 1 até <i>n</i>, de <i>w</i> índice <i>i</i> vezes <i>x</i> índice <i>i</i>”. A letra <strong>T</strong> indica <strong>transposição</strong> (deitar a coluna <i>n</i> × 1 para formar uma linha 1 × <i>n</i>), e a letra grega <strong>Σ</strong> (sigma maiúsculo) ordena percorrer cada posição <i>i</i>, calcular o produto <i>w</i>ᵢ<i>x</i>ᵢ e somar todos os termos ao final.</p>' +
                anim("dot-product") +
                '<p>Para os nossos vetores de exemplo, com <i>n</i> = 2 componentes, a execução completa do somatório resume-se à conta:</p>' +
                eq('<msup>' + mi('𝐰') + mi('T') + '</msup>' + mi('𝐱') + mo('=') + mn('0,5') + mo('×') + mn(1) + mo('+') + mn('0,5') + mo('×') + mn(2) + mo('=') + mn('1,5')) +
                '<div class="note"><strong>Interprete o resultado.</strong> O produto escalar combina um vetor-linha (1 × <i>n</i>) com um vetor-coluna (<i>n</i> × 1) e devolve um único escalar que resume as contribuições ponderadas das entradas , diferente de <strong>x</strong> ⊙ <strong>w</strong>, que devolve outro vetor.</div>' +
                h2("matrizes", "4. Matrizes e multiplicação matriz-vetor") +
                '<p>Um produto escalar resolve a conta de um único vetor de pesos com a entrada <strong>x</strong>. Mas e quando uma camada reúne <strong>vários neurônios</strong> que recebem exatamente a mesma entrada <strong>x</strong>, cada um com sua própria linha de pesos? Em vez de calcular cada neurônio de forma isolada, organizamos todas essas linhas em uma tabela retangular chamada <strong>matriz</strong> (<strong>W</strong>):</p>' +
                eq(mi('𝐖') + mo('=') + mathMatrix([['0,5', '0,5'], ['−1', '0,5']]) + mo(',') + mi('𝐱') + mo('=') + mathMatrix([[1], [2]])) +
                '<p>Uma matriz com <i>m</i> linhas e <i>n</i> colunas possui dimensão <i>m</i> × <i>n</i>, e o símbolo <i>W</i><sub><i>ji</i></sub> indica o número localizado na <strong>linha <i>j</i></strong> e na <strong>coluna <i>i</i></strong>. Para multiplicar a matriz <strong>W</strong> pelo vetor-coluna <strong>x</strong>, aplicamos a mesma operação da seção anterior linha por linha: calculamos o produto escalar de cada linha <i>j</i> de <strong>W</strong> com a coluna <strong>x</strong>, guardando cada soma na posição <i>j</i> do vetor de saída:</p>' +
                eq('<msub><mrow>' + mo('(') + mi('𝐖') + mi('𝐱') + mo(')') + '</mrow><mi>j</mi></msub>' + mo('=') + sum() + '<msub><mi>W</mi><mrow><mi>j</mi><mi>i</mi></mrow></msub>' + sub('x', 'i')) +
                '<p><strong>Como ler a equação:</strong> “a componente <i>j</i> do produto <strong>W</strong> vezes <strong>x</strong> é igual ao somatório, de <i>i</i> igual a 1 até <i>n</i>, do elemento <i>W</i> da linha <i>j</i> e coluna <i>i</i> vezes <i>x</i> índice <i>i</i>”.</p>' +
                anim("matrix-vector") +
                '<p>Reunindo os resultados das duas linhas do exemplo acima, obtemos o vetor de saída completo:</p>' +
                eq(mi('𝐖') + mi('𝐱') + mo('=') + mathMatrix([['0,5', '0,5'], ['−1', '0,5']]) + mathMatrix([[1], [2]]) + mo('=') + mathMatrix([['1,5'], [0]])) +
                '<p>Na primeira linha (<i>j</i> = 1) calculamos 0,5 × 1 + 0,5 × 2 = 1,5; na segunda linha (<i>j</i> = 2) calculamos (−1) × 1 + 0,5 × 2 = 0. Essa mesma matriz <strong>W</strong> reaparecerá no capítulo de propagação direta como matriz de pesos da camada oculta da nossa rede-base.</p>' +
                '<div class="dimension-flow"><span><b>W</b><small>m × n</small></span><b>×</b><span><b>x</b><small>n × 1</small></span><b>=</b><span><b>Wx</b><small>m × 1</small></span></div>' +
                '<p>A dimensão interna, n, deve ser a mesma em ambos os operandos. Uma matriz de tamanho 3 × 2 multiplicada por um vetor de tamanho 2 × 1 gera um vetor de tamanho 3 × 1. Um vetor com três componentes seria incompatível com essa matriz.</p>' +
                h2("laboratorio", "5. Laboratório: álgebra visual") +
                '<p>Selecione a operação. Edite os componentes dos vetores ou da matriz; avance pelas etapas para ver os operandos correspondentes, os produtos parciais e a reunião dos resultados. O exemplo inicial reproduz a matriz e o vetor do cálculo acima.</p>' +
                lab("linear-algebra") +
                '<details><summary>Aprofundamento: norma e distância euclidiana</summary><p>A norma euclidiana mede o comprimento do vetor. Para x = (3,4)ᵀ, sua norma é √(3²+4²)=5. A distância euclidiana entre dois vetores é a norma da diferença. Essa ideia será útil ao interpretar erros e regularização.</p>' + eq('<msub><mrow>' + mo('‖') + mi('𝐱') + mo('‖') + '</mrow><mn>2</mn></msub>' + mo('=') + '<msqrt>' + sum() + '<msup>' + sub('x', 'i') + mn(2) + '</msup>' + '</msqrt>') + '<p>Na fórmula da norma, cada termo dentro da soma representa o quadrado do i-ésimo componente de x.</p></details>' +
                h2("verificar", "6. Verifique sua compreensão") +
                quiz("f2a", "Qual é a soma de (1,2)ᵀ e (3,4)ᵀ?", ["(3,8)ᵀ", "(4,6)ᵀ", "10"], 1, "Somamos as componentes correspondentes: 1+3=4 e 2+4=6.") +
                quiz("f2b", "Qual é o produto escalar de (2,−1) e (3,4)?", ["(6,−4)", "2", "10"], 1, "Multiplicamos as componentes e somamos: 2×3 + (−1)×4 = 2.") +
                quiz("f2c", "Uma matriz 3 × 2 é multiplicada por uma coluna 2 × 1. Qual a dimensão da saída?", ["2 × 3", "3 × 1", "2 × 1"], 1, "As duas dimensões internas são iguais (2); permanecem as externas, 3 e 1.") +
                '<div class="note"><strong>Síntese</strong> Uma camada de neurônios pode calcular vários produtos escalares simultaneamente usando uma matriz. Na próxima lição, veremos como essas operações podem ser organizadas em funções.</div>'
        },
        {
            id: "funcoes", chapter: "03", status: "complete", title: "Funções, gráficos e composição", time: "30 min", subtitle: "Descubra como uma função transforma uma entrada e por que a composição é a base de uma rede neural.",
            goals: ["Interpretar entrada, saída, domínio e parâmetros de uma função.", "Ler o gráfico de uma função afim e compreender inclinação e deslocamento.", "Calcular a composição de duas funções e interpretar valores intermediários."],
            body:
                h2("motivacao", "1. Uma máquina matemática") +
                '<p>Uma <strong>função</strong> (<i>function</i>) funciona como uma regra de transformação bem definida: sempre que fornecemos um valor de <strong>entrada</strong> permitido, ela executa uma operação e devolve <strong>exatamente um valor de saída</strong>. Essa ideia descreve desde uma conta simples , como dobrar um número e somar 1 , até toda a sequência de operações que uma rede neural realiza para gerar uma predição.</p>' +
                '<p>Em problemas de aprendizado de máquina, tanto os dados de entrada (como medidas físicas, coordenadas ou intensidades) quanto os resultados intermediários de uma rede neural não ficam restritos a números inteiros: eles podem ser positivos, negativos, zero ou ter casas decimais (como −0,5 ou 0,73). Na matemática, o conjunto que reúne todos esses números contínuos é o <strong>conjunto dos números reais</strong>, representado pelo símbolo <strong>ℝ</strong>.</p>' +
                '<p>Por isso, na matemática apresentamos uma função em <strong>duas etapas</strong>. Primeiro declaramos quais tipos de números podem entrar e sair da máquina:</p>' +
                eq(mi('f') + mo(':') + mi('ℝ') + mo('→') + mi('ℝ')) +
                '<p><strong>Como ler e o que significa “definida dos reais nos reais”:</strong> lemos essa linha como “<i>f</i> é uma função definida dos reais nos reais” (ou “<i>f</i> leva números reais em números reais”). Essa frase funciona como o <strong>contrato de entrada e saída</strong> da máquina antes de qualquer conta:</p>' +
                '<ul>' +
                '<li><strong>“dos reais”</strong> (o <strong>ℝ</strong> antes da seta): significa que a entrada pode ser <em>qualquer</em> número real , inteiro, negativo, zero ou com vírgula;</li>' +
                '<li><strong>“nos reais”</strong> (o <strong>ℝ</strong> depois da seta): garante que o resultado devolvido pela função também será um número real.</li>' +
                '</ul>' +
                '<p>Nas redes neurais, essa mesma leitura vai se repetir o tempo todo: quando um neurônio receber vários atributos reais de uma só vez (por exemplo, um vetor com 2 números reais) e devolver 1 número real, bastará escrever <i>f</i> : ℝ² → ℝ (“entra um par de números reais, sai um número real”).</p>' +
                '<p>Firmado esse contrato de entrada e saída, a segunda etapa é escrever a <strong>lei de formação</strong> , isto é, a conta exata que a máquina executa lá dentro com o número <i>x</i> que entrou (por exemplo, dobrar o valor e somar 1):</p>' +
                eq(mi('f') + mo('(') + mi('x') + mo(')') + mo('=') + mn(2) + mi('x') + mo('+') + mn(1)) +
                '<p><strong>Como ler a fórmula:</strong> “<i>f</i> de <i>x</i> é igual a 2 vezes <i>x</i> mais 1”. Reunindo as duas partes, veja o papel de cada símbolo:</p>' +
                table(
                    ["Símbolo", "Como ler", "O que significa"],
                    [
                        ["<i>f</i>", "efe", "Nome da função (a regra de transformação; também usamos outras letras, como <i>g</i> ou <i>h</i>)."],
                        [": e →", "definida de … em …", "Os dois-pontos abrem a declaração dos conjuntos e a seta aponta de onde vêm as entradas para onde vão as saídas."],
                        ["ℝ → ℝ", "dos reais nos reais", "O 1º ℝ é o <strong>domínio</strong> (entradas aceitas) e o 2º ℝ é o <strong>contradomínio</strong> (conjunto onde as saídas vivem)."],
                        ["<i>x</i>", "xis", "Variável de entrada (independente): representa o número real entregue à função para ser transformado."],
                        ["<i>f</i>(<i>x</i>)", "efe de x", "Saída produzida por <i>f</i> ao receber <i>x</i>. Os parênteses indicam aplicação da função a <i>x</i> , não significam multiplicar <i>f</i> por <i>x</i>."],
                        ["2<i>x</i> + 1", "dois x mais um", "Operação interna da função: multiplica o valor de <i>x</i> por 2 e soma 1 ao resultado."]
                    ],
                    "notation-table"
                ) +
                anim("function-machine") +
                '<p>Vale distinguir três termos ligados aos conjuntos de uma função: o <strong>domínio</strong> reúne todas as entradas permitidas; o <strong>contradomínio</strong> é o conjunto geral onde as saídas são declaradas; e a <strong>imagem</strong> é o subconjunto das saídas que a função realmente consegue alcançar. Em <i>f</i>(<i>x</i>) = 2<i>x</i> + 1 (de ℝ em ℝ), qualquer número real pode ser obtido na saída, então a imagem também é ℝ. Já em uma função <i>g</i>(<i>t</i>) = <i>t</i>² declarada de ℝ em ℝ, elevar um número real ao quadrado nunca gera valor negativo: seu contradomínio é ℝ, mas sua imagem é apenas [0, +∞).</p>' +
                '<p>Veja na tabela a seguir como a regra <i>f</i>(<i>x</i>) = 2<i>x</i> + 1 transforma quatro valores diferentes escolhidos para a entrada <i>x</i>:</p>' +
                table(["Entrada x", "Substituição em 2x + 1", "Saída f(x)"], [["−1", "2 × (−1) + 1", "−1"], ["0", "2 × 0 + 1", "1"], ["1", "2 × 1 + 1", "3"], ["2", "2 × 2 + 1", "5"]]) +
                h2("afim", "2. Função afim: inclinação e deslocamento") +
                '<p>Na seção anterior usamos os números fixos 2 e 1 na regra <i>f</i>(<i>x</i>) = 2<i>x</i> + 1. Se quisermos um modelo flexível , cuja reta possa ser ajustada para se adaptar aos dados , trocamos esses números fixos por dois parâmetros ajustáveis. Na escola é comum escrever essa reta como <i>ax</i> + <i>b</i>; em aprendizado de máquina e <strong>redes neurais</strong>, porém, adotamos as letras <strong><i>w</i></strong> e <strong><i>b</i></strong> já pensando no papel que elas terão dentro de cada neurônio:</p>' +
                eq(mi('f') + mo('(') + mi('x') + mo(')') + mo('=') + mi('w') + mi('x') + mo('+') + mi('b')) +
                '<p><strong>Por que <i>w</i> e <i>b</i>?</strong> Cada letra antecipa a terminologia padrão das redes neurais:</p>' +
                '<ul>' +
                '<li><strong><i>w</i></strong> vem do inglês <i>weight</i> (<strong>peso</strong>): é a notação tradicional em redes neurais para o parâmetro que multiplica a entrada <i>x</i>, graduando a importância e o sentido de sua contribuição. No gráfico, <i>w</i> é a <strong>inclinação</strong> (<i>slope</i>) da reta , indica quanto a saída varia quando <i>x</i> aumenta em 1 unidade (se <i>w</i> &gt; 0, a reta sobe; se <i>w</i> &lt; 0, desce; se <i>w</i> = 0, fica horizontal e constante);</li>' +
                '<li><strong><i>b</i></strong> vem do inglês <i>bias</i> (<strong>viés</strong>): é o termo constante somado após a multiplicação pelo peso. Como <i>f</i>(0) = <i>b</i>, ele desloca a reta verticalmente e define o valor da saída mesmo quando a entrada <i>x</i> é zero (o ponto de cruzamento com o eixo vertical);</li>' +
                '<li><strong><i>x</i></strong> permanece como a <strong>variável de entrada</strong> observada.</li>' +
                '</ul>' +
                '<p>Matematicamente, uma função da forma <i>f</i>(<i>x</i>) = <i>wx</i> + <i>b</i> é chamada de <strong>função afim</strong> (ela só é estritamente <em>linear</em> no sentido da álgebra quando <i>b</i> = 0). Repare na distinção fundamental para o restante do curso: variar <i>x</i> significa apenas avaliar o <strong>mesmo modelo</strong> em outra entrada; variar o peso <i>w</i> ou o viés <i>b</i> significa <strong>modificar o próprio modelo</strong> , exatamente o que o treinamento de uma rede neural fará.</p>' +
                h2("nao-linear", "3. Funções não lineares") +
                '<p>Em uma função afim como <i>f</i>(<i>x</i>) = 2<i>x</i> + 1, a resposta muda sempre no <strong>mesmo ritmo</strong>: aumentar a entrada em +1 faz a saída crescer +2, esteja você em <i>x</i> = −10 ou em <i>x</i> = 100. Por isso seu gráfico é uma <strong>reta</strong>. Porém, a maioria dos padrões interessantes do mundo real não segue uma única inclinação constante: um mesmo acréscimo na entrada pode diminuir a saída em uma região, quase não fazer efeito em outra e provocar um salto grande mais adiante. Toda função cujo gráfico <strong>não é uma reta</strong> é chamada de <strong>função não linear</strong> (<i>nonlinear function</i>).</p>' +
                '<p>Um exemplo simples é a função quadrática, que eleva o número recebido ao quadrado. Para diferenciá-la da função <i>f</i> anterior , e já preparar a próxima seção, onde ligaremos duas funções em sequência , vamos batizá-la com a letra <strong><i>g</i></strong> e chamar sua variável de entrada de <strong><i>t</i></strong>:</p>' +
                eq(mi('g') + mo('(') + mi('t') + mo(')') + mo('=') + sup('t', 2)) +
                '<p><strong>Como ler e o que significam as letras:</strong> “<i>g</i> de <i>t</i> é igual a <i>t</i> ao quadrado” (isto é, <i>t</i> × <i>t</i>). Aqui, <strong><i>g</i></strong> é apenas o nome desta segunda função, <strong><i>t</i></strong> representa o número real entregue na entrada de <i>g</i>, e o expoente <strong>2</strong> indica que multiplicamos <i>t</i> por ele mesmo.</p>' +
                '<p>Para enxergar por que <i>g</i>(<i>t</i>) = <i>t</i>² é não linear, observe o que acontece com a saída quando damos sempre o <strong>mesmo passo +1 na entrada <i>t</i></strong> em diferentes pontos da curva (uma parábola):</p>' +
                table(
                    ["Passo na entrada (Δt = +1)", "Cálculo antes e depois", "Variação na saída (Δg)"],
                    [
                        ["De <i>t</i> = −2 para <i>t</i> = −1", "(−2)² = 4  →  (−1)² = 1", "<strong>−3</strong> (a saída diminui)"],
                        ["De <i>t</i> = 0 para <i>t</i> = 1", "0² = 0  →  1² = 1", "<strong>+1</strong> (crescimento pequeno)"],
                        ["De <i>t</i> = 1 para <i>t</i> = 2", "1² = 1  →  2² = 4", "<strong>+3</strong> (crescimento maior)"],
                        ["De <i>t</i> = 2 para <i>t</i> = 3", "2² = 4  →  3² = 9", "<strong>+5</strong> (crescimento ainda mais rápido)"]
                    ],
                    "notation-table"
                ) +
                anim("nonlinear-compare") +
                '<div class="note"><strong>Por que isso é decisivo nas redes neurais?</strong> Se os neurônios calculassem apenas somas do tipo <i>wx</i> + <i>b</i>, empilhar várias camadas continuaria produzindo apenas uma grande função afim (uma reta ou plano). Nas redes neurais, aplicamos funções não lineares , chamadas <strong>funções de ativação</strong>, como a ReLU e a sigmoide que estudaremos no Capítulo 5 , justamente para curvar e dobrar as representações e aprender relações complexas.</div>' +
                h2("composicao", "4. Compor funções") +
                '<p>Até aqui vimos uma função afim (<i>f</i>(<i>x</i>) = 2<i>x</i> + 1) e uma função não linear (<i>g</i>(<i>t</i>) = <i>t</i>²) funcionando separadamente. Uma rede neural ganha poder quando <strong>liga funções em série</strong>, como máquinas em uma linha de montagem: a saída calculada pela primeira função é conectada diretamente na entrada da segunda.</p>' +
                '<p>Na matemática, chamar <i>f</i> para transformar a entrada <i>x</i> em um valor intermediário <i>t</i> = <i>f</i>(<i>x</i>) e logo aplicar <i>g</i> sobre esse resultado chama-se <strong>composição de funções</strong> (<i>function composition</i>), escrita como:</p>' +
                eq(mo('(') + mi('g') + mo('∘') + mi('f') + mo(')') + mo('(') + mi('x') + mo(')') + mo('=') + mi('g') + mo('(') + mi('f') + mo('(') + mi('x') + mo(')') + mo(')')) +
                '<p><strong>Como ler e em que ordem calcular:</strong> lemos “(<i>g</i> composta com <i>f</i>) aplicada a <i>x</i> é igual a <i>g</i> de <i>f</i> de <i>x</i>”. Há um detalhe essencial para nunca errar a conta: embora a letra <i>g</i> apareça escrita à esquerda, a avaliação acontece <strong>de dentro para fora</strong> , primeiro resolvemos os parênteses internos <i>f</i>(<i>x</i>) e só depois entregamos esse resultado para <i>g</i>:</p>' +
                table(
                    ["Símbolo", "Como ler", "O que significa"],
                    [
                        ["∘", "composta com (ou “após”)", "Símbolo da composição de funções (um pequeno círculo vazio , não confunda com multiplicação)."],
                        ["<i>g</i> ∘ <i>f</i>", "g após f", "Nova função formada ao executar primeiro <i>f</i> e, em seguida, aplicar <i>g</i> ao resultado."],
                        ["<i>f</i>(<i>x</i>)", "etapa interna (1ª conta)", "Recebe a entrada inicial <i>x</i> e produz o valor intermediário <i>t</i> = <i>f</i>(<i>x</i>)."],
                        ["<i>g</i>(<i>f</i>(<i>x</i>))", "etapa externa (2ª conta)", "Aplica a função <i>g</i> sobre o resultado intermediário que saiu de <i>f</i>(<i>x</i>), gerando a saída final."]
                    ],
                    "notation-table"
                ) +
                anim("composition-order") +
                '<p>Com <i>f</i>(<i>x</i>) = 2<i>x</i> + 1, <i>g</i>(<i>t</i>) = <i>t</i>² e a entrada <i>x</i> = 2, primeiro calculamos a etapa interna <i>f</i>(2) = 2 × 2 + 1 = 5 e depois a etapa externa <i>g</i>(5) = 5² = 25. Se invertermos a ordem das duas máquinas , calculando primeiro <i>g</i>(2) = 4 e depois <i>f</i>(4) = 2 × 4 + 1 , obtemos <strong>9</strong>, um valor completamente diferente de <strong>25</strong>. Na matemática, dizemos por isso que a composição <strong>não é comutativa</strong>: ao contrário da soma comum (em que 2 + 5 = 5 + 2), <strong>trocar a ordem das funções altera o resultado</strong>.</p>' +
                '<div class="note"><strong>Conexão direta com as redes neurais</strong> Uma rede neural inteira nada mais é do que uma grande composição de funções: dentro de cada neurônio compomos uma conta afim com uma função de ativação não linear, e ao empilhar camadas voltamos a compor a saída de uma camada na entrada da próxima até chegar à predição ŷ.</div>' +
                h2("laboratorio", "5. Laboratório: funções em movimento") +
                '<p>Altere o valor da entrada x, a inclinação w, o deslocamento b e a segunda função. Observe a reta de f e a curva da composição. Avance para acompanhar qual valor entra em cada função e qual valor sai dela.</p>' +
                lab("function-composition") +
                '<details><summary>Aprofundamento: composição e domínio</summary><p>A composição g∘f está definida apenas para entradas do domínio de f cujas saídas pertencem ao domínio de g. Neste laboratório, as funções escolhidas (afim, quadrática e ReLU) são definidas para todos os reais. Ao compor duas funções afins, o resultado também é afim: se f(x)=wx+b e g(t)=ut+c, então g(f(x))=uwx+ub+c. Essa propriedade motivará a não linearidade na arquitetura das redes.</p></details>' +
                h2("verificar", "6. Verifique sua compreensão") +
                quiz("f3a", "Em f(x)=−2x+3, qual é o valor de f(0)?", ["−2", "0", "3"], 2, "O termo constante b é f(0): −2×0+3=3.") +
                quiz("f3b", "Para f(x)=2x+1 e g(t)=t², quanto vale g(f(3))?", ["19", "49", "7"], 1, "Primeiro f(3)=7; depois g(7)=7²=49.") +
                quiz("f3c", "Ao alterar w e manter x e b fixos, o que acontece?", ["Modificamos o parâmetro da própria função.", "Apenas trocamos o exemplo de entrada.", "A composição se torna necessariamente linear."], 0, "w é um parâmetro; x é a entrada. Alterar w modifica o modelo, mesmo mantendo a mesma observação.") +
                '<div class="note"><strong>Síntese</strong> Redes neurais compõem funções parametrizadas. Agora podemos estudar a primeira unidade de processamento, o neurônio artificial, sabendo como representar seus números e interpretar a função que ele realiza.</div>'
        }
    ];
    const co = window.COURSE_CONTENT["redes-neurais"];
    co.lessons.unshift(...lessons);
    const pilotMeta = { neuronio: ["04", "pilot"], ativacoes: ["05–06", "pilot"], propagacao: ["07–09", "pilot"], aprendizado: ["10–16", "pilot"] };
    co.lessons.forEach(l => { if (pilotMeta[l.id]) { [l.chapter, l.status] = pilotMeta[l.id] } });
    co.modules = [
        { title: "I. Fundamentos", ids: ["aprender-dados", "algebra-linear", "funcoes"], range: "01–03", state: "Completo", planned: [] },
        { title: "II. Construindo a rede", ids: ["neuronio", "ativacoes", "propagacao"], range: "04–09", state: "Lições-piloto", planned: ["04. O neurônio artificial", "05. Funções de ativação", "06. Limitações dos modelos lineares", "07. Camadas e redes multicamadas", "08. Propagação direta", "09. Saídas e interpretação"] },
        { title: "III. Como a rede aprende", ids: ["aprendizado"], range: "10–16", state: "Lição-piloto", planned: ["10. Funções de perda", "11. Derivadas", "12. Derivadas parciais e gradiente", "13. Regra da cadeia", "14. Descida do gradiente", "15. Retropropagação", "16. Ciclo de treinamento"] },
        { title: "IV. Consolidação", ids: [], range: "17–20", state: "Planejado", planned: ["17. Treinamento, validação e teste", "18. Generalização e overfitting", "19. Inicialização, hiperparâmetros e capacidade", "20. Projeto final"] }
    ];
    co.glossary.unshift(["Modelo", "Função que associa uma entrada a uma predição."], ["Alvo", "Valor que desejamos predizer."], ["Inferência", "Cálculo da predição com parâmetros fixos."], ["Treinamento", "Ajuste de parâmetros usando dados."], ["Escalar", "Um único número."], ["Vetor", "Sequência ordenada de componentes, como uma coluna."], ["Matriz", "Arranjo de números com linhas e colunas."], ["Tensor", "Arranjo computacional com eixos; escalares, vetores e matrizes têm 0, 1 e 2 eixos."], ["Produto escalar", "Soma dos produtos de componentes correspondentes."], ["Função afim", "Transformação da forma wx+b, ou sua generalização matricial."], ["Composição", "Aplicação de uma função ao resultado de outra."]);
    co.references[0].detail = "No Starch Press. Capítulos 4–11; operações matriciais (cap. 5), cálculo (cap. 7), redes (caps. 9–11).";
    co.description = "Da representação dos dados ao treinamento: uma jornada visual e matemática para compreender redes neurais densas (MLPs), sem exigir programação ou cálculo prévios.";
    window.COURSE_CATALOG.find(c => c.id === "redes-neurais").duration = "7 lições disponíveis";
})();
