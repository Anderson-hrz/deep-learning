(function () {
    "use strict";
    const h = (id, t) => '<h2 id="' + id + '">' + t + '</h2>', p = t => '<p>' + t + '</p>', lab = id => '<div class="lab-mount" data-lab="' + id + '"></div>', anim = id => '<div class="anim-mount" data-anim="' + id + '"></div>';
    const mi = t => '<mi>' + t + '</mi>', mn = t => '<mn>' + t + '</mn>', mo = t => '<mo>' + t + '</mo>', mt = t => '<mtext>' + t + '</mtext>', row = t => '<mrow>' + t + '</mrow>', eq = t => '<div class="math-block"><math display="block">' + row(t) + '</math></div>';
    const sub = (t, i) => '<msub>' + mi(t) + row(i) + '</msub>', sup = (t, e) => '<msup>' + row(t) + row(e) + '</msup>', frac = (a, b) => '<mfrac>' + row(a) + row(b) + '</mfrac>', par = t => mo('(') + t + mo(')'), fn = (f, t) => mi(f) + par(t), sum = (i, n) => '<munderover>' + mo('∑') + row(mi(i) + mo('=') + mn(1)) + row(n) + '</munderover>', pd = (a, b) => frac(mo('∂') + a, mo('∂') + b), dd = (a, b) => frac(mi('d') + a, mi('d') + b), mat = rows => mo('[') + '<mtable>' + rows.map(r => '<mtr>' + r.map(v => '<mtd>' + row(v) + '</mtd>').join('') + '</mtr>').join('') + '</mtable>' + mo(']');
    const L = mi('ℒ'), J = mi('J'), Y = mi('y'), P = mi('ŷ'), Z = mi('z'), eta = mi('η'), grad = t => mo('∇') + t, layer = (s, l) => sup(mi(s), par(mn(l))), tr = t => sup(t, mi('T')), sq = t => sup(t, mn(2));
    const table = (heads, rows, cls) => '<div class="table-wrap"><table' + (cls ? ' class="' + cls + '"' : '') + '><thead><tr>' + heads.map(t => '<th>' + t + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(t => '<td>' + t + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
    const lossFeedbackDiagram = () =>
        '<figure class="diagram-card"><svg viewBox="0 0 760 194" role="img" aria-label="Fluxo da avaliação supervisionada: a entrada x passa pela rede f de teta gerando a predição y chapéu, que é comparada com o alvo real y pela função de perda L, e a média sobre N exemplos forma o objetivo J de teta">' +
        '<defs><marker id="lf-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--ink)"/></marker></defs>' +
        '<circle cx="52" cy="72" r="22" fill="var(--paper)" stroke="var(--blue)" stroke-width="2"/><text x="52" y="77" text-anchor="middle" fill="var(--blue)" font-family="Cambria Math,Georgia,serif" font-weight="700" font-size="16">x</text><text x="52" y="112" text-anchor="middle" fill="var(--muted)" font-size="11">Entrada</text>' +
        '<line x1="75" y1="72" x2="132" y2="72" stroke="var(--ink)" stroke-width="1.8" marker-end="url(#lf-arrow)"/>' +
        '<rect x="136" y="46" width="128" height="52" rx="10" fill="var(--accent-light)" stroke="var(--accent)" stroke-width="2"/><text x="200" y="69" text-anchor="middle" fill="var(--ink)" font-size="12.5" font-weight="700">Rede neural f<tspan dy="3" font-size="10">θ</tspan></text><text x="200" y="86" text-anchor="middle" fill="var(--muted)" font-size="10.5">Forward pass</text>' +
        '<line x1="265" y1="72" x2="322" y2="72" stroke="var(--ink)" stroke-width="1.8" marker-end="url(#lf-arrow)"/>' +
        '<circle cx="348" cy="72" r="22" fill="var(--paper)" stroke="var(--accent)" stroke-width="2"/><text x="348" y="77" text-anchor="middle" fill="var(--accent)" font-family="Cambria Math,Georgia,serif" font-weight="700" font-size="16">ŷ</text><text x="348" y="38" text-anchor="middle" fill="var(--muted)" font-size="11">Predição</text>' +
        '<circle cx="348" cy="144" r="21" fill="var(--paper)" stroke="var(--blue)" stroke-width="2"/><text x="348" y="149" text-anchor="middle" fill="var(--blue)" font-family="Cambria Math,Georgia,serif" font-style="italic" font-weight="700" font-size="16">y</text><text x="348" y="180" text-anchor="middle" fill="var(--muted)" font-size="11">Alvo real (dados)</text>' +
        '<line x1="371" y1="72" x2="432" y2="92" stroke="var(--ink)" stroke-width="1.8" marker-end="url(#lf-arrow)"/>' +
        '<line x1="370" y1="144" x2="432" y2="114" stroke="var(--ink)" stroke-width="1.8" marker-end="url(#lf-arrow)"/>' +
        '<rect x="436" y="76" width="142" height="54" rx="10" fill="var(--soft)" stroke="var(--orange)" stroke-width="2.2"/><text x="507" y="99" text-anchor="middle" fill="var(--ink)" font-size="12.5" font-weight="700">Função de perda</text><text x="507" y="117" text-anchor="middle" fill="var(--orange)" font-family="Cambria Math,Georgia,serif" font-size="13.5" font-weight="700">ℒ(ŷ, y) ≥ 0</text>' +
        '<line x1="579" y1="103" x2="626" y2="103" stroke="var(--ink)" stroke-width="1.8" marker-end="url(#lf-arrow)"/>' +
        '<rect x="630" y="76" width="114" height="54" rx="10" fill="var(--paper)" stroke="var(--orange)" stroke-width="1.8"/><text x="687" y="99" text-anchor="middle" fill="var(--muted)" font-size="11" font-weight="650">Média em N ex.</text><text x="687" y="117" text-anchor="middle" fill="var(--ink)" font-family="Cambria Math,Georgia,serif" font-size="13.5" font-weight="700">J(θ) = (1/N) ∑ ℒ</text>' +
        '</svg><figcaption>Onde o Módulo III começa: depois de calcular a predição <strong>ŷ</strong>, comparamos <strong>ŷ</strong> com o alvo verdadeiro <i>y</i> por meio de uma <strong>função de perda ℒ</strong> (em laranja), cujo valor médio <i>J</i>(θ) queremos minimizar.</figcaption></figure>';
    const secantTangentDiagram = () => {
        const ox = 60, oy = 18, gw = 430, gh = 178;
        const X = u => ox + (u - 0.4) / 2.8 * gw, Y = v => oy + (9.2 - v) / 9.2 * gh;
        let pts = "";
        for (let k = 0; k <= 40; k++) {
            const u = 0.4 + 2.8 * k / 40, v = u * u;
            pts += (k ? " L " : "M ") + X(u).toFixed(1) + " " + Y(v).toFixed(1);
        }
        const x0 = 1.4, x1 = 2.6, y0 = x0 * x0, y1 = x1 * x1, mSec = (y1 - y0) / (x1 - x0), mTan = 2 * x0;
        return '<figure class="diagram-card"><svg viewBox="0 0 760 226" role="img" aria-label="Geometria da derivada: na curva f(x) = x ao quadrado, a reta secante liga x e x mais h formando o triângulo de base h e altura f(x+h) menos f(x); quando h encolhe rumo a zero, a secante vira a reta tangente">' +
            '<line x1="' + ox + '" y1="' + (oy + gh) + '" x2="' + (ox + gw) + '" y2="' + (oy + gh) + '" stroke="var(--line)" stroke-width="1.4"/>' +
            '<line x1="' + ox + '" y1="' + oy + '" x2="' + ox + '" y2="' + (oy + gh) + '" stroke="var(--line)" stroke-width="1.4"/>' +
            '<path d="' + pts + '" fill="none" stroke="var(--muted)" stroke-width="2.6"/>' +
            // Tangente em x0
            '<line x1="' + X(0.75).toFixed(1) + '" y1="' + Y(y0 + mTan * (0.75 - x0)).toFixed(1) + '" x2="' + X(2.45).toFixed(1) + '" y2="' + Y(y0 + mTan * (2.45 - x0)).toFixed(1) + '" stroke="var(--accent)" stroke-width="2.3"/>' +
            // Secante entre x0 e x1
            '<line x1="' + X(0.85).toFixed(1) + '" y1="' + Y(y0 + mSec * (0.85 - x0)).toFixed(1) + '" x2="' + X(2.85).toFixed(1) + '" y2="' + Y(y0 + mSec * (2.85 - x0)).toFixed(1) + '" stroke="var(--blue)" stroke-width="2.1" stroke-dasharray="6 4"/>' +
            // Triângulo Δx = h e Δf
            '<line x1="' + X(x0).toFixed(1) + '" y1="' + Y(y0).toFixed(1) + '" x2="' + X(x1).toFixed(1) + '" y2="' + Y(y0).toFixed(1) + '" stroke="var(--blue)" stroke-width="2"/>' +
            '<line x1="' + X(x1).toFixed(1) + '" y1="' + Y(y0).toFixed(1) + '" x2="' + X(x1).toFixed(1) + '" y2="' + Y(y1).toFixed(1) + '" stroke="var(--orange)" stroke-width="2.4"/>' +
            '<line x1="' + X(x0).toFixed(1) + '" y1="' + Y(y0).toFixed(1) + '" x2="' + X(x0).toFixed(1) + '" y2="' + (oy + gh) + '" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 3"/>' +
            '<line x1="' + X(x1).toFixed(1) + '" y1="' + Y(y0).toFixed(1) + '" x2="' + X(x1).toFixed(1) + '" y2="' + (oy + gh) + '" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 3"/>' +
            '<circle cx="' + X(x0).toFixed(1) + '" cy="' + Y(y0).toFixed(1) + '" r="5.5" fill="var(--accent)" stroke="var(--paper)" stroke-width="2"/>' +
            '<circle cx="' + X(x1).toFixed(1) + '" cy="' + Y(y1).toFixed(1) + '" r="5.5" fill="var(--blue)" stroke="var(--paper)" stroke-width="2"/>' +
            '<text x="' + X(x0).toFixed(1) + '" y="' + (oy + gh + 16) + '" text-anchor="middle" fill="var(--ink)" font-style="italic" font-size="12.5" font-weight="650">x</text>' +
            '<text x="' + X(x1).toFixed(1) + '" y="' + (oy + gh + 16) + '" text-anchor="middle" fill="var(--blue)" font-style="italic" font-size="12.5" font-weight="650">x + h</text>' +
            '<text x="' + ((X(x0) + X(x1)) / 2).toFixed(1) + '" y="' + (Y(y0) + 15).toFixed(1) + '" text-anchor="middle" fill="var(--blue)" font-size="12" font-weight="700">passo h</text>' +
            '<text x="' + (X(x1) + 10).toFixed(1) + '" y="' + ((Y(y0) + Y(y1)) / 2 + 4).toFixed(1) + '" fill="var(--orange)" font-size="12" font-weight="700">Δf = f(x+h) − f(x)</text>' +
            // Legenda explicativa à direita
            '<rect x="524" y="28" width="220" height="162" rx="10" fill="var(--soft)" stroke="var(--line)" stroke-width="1.2"/>' +
            '<text x="540" y="54" fill="var(--blue)" font-size="12.5" font-weight="700">- - Reta secante (2 pontos)</text>' +
            '<text x="540" y="72" fill="var(--muted)" font-size="11.5">Inclinação média = Δf / h</text>' +
            '<text x="540" y="106" fill="var(--accent)" font-size="12.5" font-weight="700">― Reta tangente (h → 0)</text>' +
            '<text x="540" y="124" fill="var(--muted)" font-size="11.5">Inclinação local = f′(x)</text>' +
            '<text x="540" y="156" fill="var(--ink)" font-size="11.5" font-weight="650">Quando h encolhe até quase 0,</text>' +
            '<text x="540" y="173" fill="var(--ink)" font-size="11.5" font-weight="650">o ponto azul desliza até o verde!</text>' +
            '</svg><figcaption>Interpretação geométrica: a razão [<i>f</i>(<i>x</i> + <i>h</i>) − <i>f</i>(<i>x</i>)] / <i>h</i> mede a inclinação da <strong>reta secante</strong> (azul). Ao encolher o passo <i>h</i> → 0, ela converge para a inclinação da <strong>reta tangente</strong> (verde) exatamente em <i>x</i>.</figcaption></figure>';
    };
    const note = (t, s) => '<div class="note"><strong>' + t + '</strong> ' + s + '</div>', deep = (t, s) => '<details><summary>Aprofundamento: ' + t + '</summary>' + s + '</details>';
    const esc = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const quiz = (id, q, opts, correct, why) => '<form class="quiz" data-correct="' + correct + '" data-explanation="' + esc(why) + '"><p>' + q + '</p>' + opts.map((x, i) => '<label><input required type="radio" name="' + id + '" value="' + i + '"><span>' + x + '</span></label>').join('') + '<button class="secondary" type="submit">Verificar resposta</button><p class="feedback" aria-live="polite"></p></form>';
    const lessons = [
        {
            id: "perdas", chapter: "10", status: "complete", title: "Funções de perda", time: "35–40 min", subtitle: "Como transformar o erro de uma predição em um número que orientará o aprendizado.",
            goals: ["Distinguir predição, alvo, perda individual e objetivo médio.", "Calcular perdas de regressão e classificação.", "Entender por que a perda não equivale à acurácia."],
            body:
                h("motivacao", "1. Como medir matematicamente o quão errada está uma predição?") +
                p("Ao longo do Módulo II construímos toda a passagem direta: entregamos uma entrada <strong>x</strong> e a rede calcula uma predição <strong>ŷ</strong> com parâmetros fixos. Para que a rede possa <strong>aprender</strong> , isto é, ajustar seus pesos e vieses automaticamente , precisamos primeiro de um “termômetro de erro”: uma fórmula que compare a predição <strong>ŷ</strong> com o alvo verdadeiro <i>y</i> e devolva um único número real chamado <strong>perda</strong> (<strong>ℒ</strong>, do inglês <i>loss</i>), de modo que predições melhores recebam perdas menores.") +
                lossFeedbackDiagram() +
                p("Cada tipo de saída que estudamos no Capítulo 9 (regressão contínua, classificação binária e classificação multiclasse) utiliza uma função de perda apropriada à natureza do seu alvo.") +
                h("regressao", "2. Regressão: erro absoluto e erro quadrático") +
                p("Em regressão, tanto o alvo <i>y</i> quanto a predição ŷ são números reais contínuos. A diferença simples (ŷ − <i>y</i>) pode ser positiva (quando a rede chuta alto demais) ou negativa (quando chuta baixo demais) , por isso, se somássemos erros com sinal de vários exemplos, um erro de −2 cancelaria um erro de +2, fingindo perfeição! Para evitar esse cancelamento e garantir custo zero apenas quando ŷ = <i>y</i>, usamos duas medidas clássicas:") +
                '<ul>' +
                '<li><strong>Perda absoluta</strong> (usa o módulo <code>| · |</code> para medir a distância sem sinal):</li>' +
                '</ul>' +
                eq(sub('ℒ', mt('abs')) + mo('=') + mo('|') + P + mo('−') + Y + mo('|')) +
                '<ul>' +
                '<li><strong>Perda quadrática</strong> (eleva o desvio ao quadrado, formando uma curva suave em parábola):</li>' +
                '</ul>' +
                eq(sub('ℒ', mt('quad')) + mo('=') + sq(par(P + mo('−') + Y))) +
                p("<strong>Como comparar as duas?</strong> Suponha que o alvo verdadeiro seja <i>y</i> = 4. Se a rede prevê ŷ = 6 (desvio de 2 unidades), o erro absoluto vale 2 e o quadrático vale 2² = 4. Se a previsão piora para ŷ = 8 (desvio dobrou para 4), o erro absoluto dobra para 4, mas o erro quadrático <strong>quadruplica para 16</strong> , penalizando erros grandes com muito mais rigor:") +
                table(["Alvo real y", "Predição ŷ", "Desvio (ŷ − y)", "Perda absoluta |ŷ − y|", "Perda quadrática (ŷ − y)²"], [[4, 2, "−2", 2, 4], [4, 4, "0", 0, 0], [4, 6, "+2", 2, 4], [4, 8, "+4", 4, 16]]) +
                h("bce", "3. Classificação binária: entropia cruzada binária (BCE)") +
                p("Em classificação binária, o alvo verdadeiro vale <i>y</i> ∈ {0, 1} e a sigmoide entrega um escore probabilístico <i>p</i> = ŷ = σ(<i>z</i>) ∈ (0, 1) para a classe 1 (e, consequentemente, 1 − ŷ para a classe 0). Queremos uma perda que seja <strong>quase zero</strong> quando o modelo atribui probabilidade próxima de 1 ao rótulo correto, mas que <strong>cresça severamente</strong> quando o modelo está confiante na resposta errada.") +
                p("A ferramenta matemática ideal para isso é o <strong>logaritmo natural</strong>, escrito <strong>ln(<i>p</i>)</strong> (o logaritmo na base <i>e</i> ≈ 2,71828, operação inversa da exponencial <i>e</i><sup><i>x</i></sup>). Para números entre 0 e 1, ln(<i>p</i>) é sempre negativo e vale 0 em <i>p</i> = 1; colocando um sinal de menos na frente, <strong>−ln(<i>p</i>)</strong> torna-se uma penalidade positiva: vale <strong>0</strong> em <i>p</i> = 1, vale <strong>0,6931</strong> em <i>p</i> = 0,5 e dispara para <strong>4,6052</strong> em <i>p</i> = 0,01 (tendendo ao infinito se <i>p</i> → 0)!") +
                p("Para juntar os casos <i>y</i> = 1 e <i>y</i> = 0 em uma única equação, usamos <i>y</i> e (1 − <i>y</i>) como dois “interruptores” mutuamente exclusivos , definindo a <strong>entropia cruzada binária</strong> (<strong>BCE</strong>, <i>binary cross-entropy</i>):") +
                eq(sub('ℒ', mt('BCE')) + mo('=') + mo('−') + Y + fn('ln', P) + mo('−') + par(mn(1) + mo('−') + Y) + fn('ln', mn(1) + mo('−') + P)) +
                p("<strong>Como ler e entender os dois interruptores da fórmula:</strong>") +
                '<ul>' +
                '<li><strong>Quando o alvo real é <i>y</i> = 1:</strong> o fator (1 − <i>y</i>) vira 0 e <em>desliga</em> a segunda metade; sobra apenas <strong>ℒ<sub>BCE</sub> = −ln(ŷ)</strong> (penaliza ŷ pequeno);</li>' +
                '<li><strong>Quando o alvo real é <i>y</i> = 0:</strong> o fator <i>y</i> vira 0 e <em>desliga</em> a primeira metade, enquanto (1 − 0) = 1 liga a segunda; sobra apenas <strong>ℒ<sub>BCE</sub> = −ln(1 − ŷ)</strong>, onde (1 − ŷ) é justamente a probabilidade que o modelo deu à classe correta 0!</li>' +
                '</ul>' +
                p("Acompanhe na animação abaixo os interruptores ligando e desligando na nossa rede-base (em que <i>z</i><sup>(2)</sup> = 1 e ŷ ≈ 0,7311) e em outros níveis de confiança:") +
                anim("bce-switch") +
                p("Na nossa rede-base (ŷ ≈ 0,73105858), se o alvo verdadeiro do exemplo for <strong><i>y</i> = 1</strong>, a perda é −ln(0,73105858) ≈ <strong>0,3133</strong> (baixa, pois a rede deu 73,11% para a classe certa). Já se o alvo fosse <strong><i>y</i> = 0</strong>, a mesma predição daria −ln(1 − 0,73105858) = −ln(0,26894142) ≈ <strong>1,3133</strong> (alta, pois deu apenas 26,89% para a classe 0).") +
                table(["Predição p = ŷ", "Classe decidida (τ = 0,5)", "Acertou a classe y = 1?", "Perda BCE = −ln(ŷ)"], [["0,51", 1, "Sim (por um fio)", "0,6733"], ["0,73", 1, "Sim (confiança moderada)", "0,3147"], ["0,99", 1, "Sim (alta confiança)", "0,0101"]]) +
                note("Perda não é acurácia", "Repare na tabela acima: para y = 1, as três predições (0,51; 0,73 e 0,99) produzem exatamente a mesma classe prevista ĉ = 1 (100% de acurácia naquele exemplo!). Porém, a acurácia dá saltos bruscos e não enxerga diferença entre acertar com 51% ou com 99%, enquanto a perda BCE varia continuamente e recompensa o modelo por aumentar a probabilidade do rótulo verdadeiro.") +
                h("multiclasse", "4. Entropia cruzada multiclasse (CE) e o alvo one-hot") +
                p("Para <i>C</i> classes mutuamente exclusivas, a camada softmax entrega <i>C</i> probabilidades (ŷ₁, …, ŷ<sub><i>C</i></sub>) e representamos o rótulo verdadeiro por um vetor <strong>one-hot</strong> (“um único ativo”): um vetor de comprimento <i>C</i> que vale <strong>1</strong> apenas na posição da classe correta e <strong>0</strong> em todas as demais , por exemplo, se <i>C</i> = 3 e a classe correta é a 2, então <strong>y</strong> = (0; 1; 0)<sup>T</sup>.") +
                p("A <strong>entropia cruzada multiclasse</strong> soma −<i>y</i><sub><i>k</i></sub> ln(ŷ<sub><i>k</i></sub>) sobre todas as <i>C</i> classes:") +
                eq(sub('ℒ', mt('CE')) + mo('=') + mo('−') + sum('k', mi('C')) + sub('y', mi('k')) + fn('ln', sub('ŷ', mi('k')))) +
                p("<strong>Como o vetor one-hot simplifica a soma:</strong> como <i>y</i><sub><i>k</i></sub> = 0 em todas as classes erradas, todas essas parcelas zeram e sobra apenas <strong>−ln(ŷ<sub>classe correta</sub>)</strong>! Retomando os escores softmax do Capítulo 9, <strong>ŷ</strong> = (0,6652; 0,2447; 0,0900)<sup>T</sup>: se a classe verdadeira for a <strong>2</strong>, calculamos simplesmente −ln(0,2447) ≈ <strong>1,4076</strong>; se a classe verdadeira fosse a <strong>1</strong>, a perda cairia para −ln(0,6652) ≈ <strong>0,4076</strong>.") +
                h("media", "5. De um exemplo ao conjunto inteiro: o objetivo médio J(θ)") +
                p("Até aqui medimos a perda ℒ<sup>[<i>s</i>]</sup> em um único exemplo <i>s</i>. Durante o treinamento, porém, não queremos ajustar os pesos para agradar a apenas uma observação isolada: queremos um bom desempenho no conjunto de treinamento como um todo. Por isso definimos a <strong>função objetivo</strong> (ou custo médio) <strong><i>J</i>(θ)</strong> como a média aritmética das perdas individuais nos <i>N</i> exemplos:") +
                eq(J + mo('(') + mi('θ') + mo(')') + mo('=') + frac(mn(1), mi('N')) + sum('s', mi('N')) + sup(L, mo('[') + mi('s') + mo(']'))) +
                table(["Símbolo", "Como ler", "O que significa"], [
                    ["ℒ<sup>[<i>s</i>]</sup>", "perda do exemplo s", "Custo calculado no <i>s</i>-ésimo exemplo (colchetes indicam o índice do exemplo, não potência)."],
                    ["<i>N</i>", "ene", "Quantidade total de exemplos avaliados na média."],
                    ["θ", "teta", "Conjunto de todos os parâmetros treináveis (pesos e vieses) da rede."],
                    ["<i>J</i>(θ)", "jota de teta", "Perda média no conjunto: escrevemos como função de θ porque os dados estão fixos e buscamos os parâmetros θ que minimizam <i>J</i>(θ)."]
                ], "notation-table") +
                p("Quando ℒ é a perda quadrática, essa média <i>J</i>(θ) recebe o nome famoso de <strong>MSE</strong> (<i>Mean Squared Error</i>, erro quadrático médio); quando é a perda absoluta, chama-se <strong>MAE</strong> (erro absoluto médio); e em classificação binária usamos a <strong>BCE média</strong>.") +
                h("laboratorio", "6. Laboratório: compare perdas") +
                p("Alterne entre erro absoluto, quadrático, BCE e entropia cruzada multiclasse. No modo binário, mova o logit e observe a curva no espaço dos logits; a predição é calculada por sigmoide. O painel também calcula a média de três exemplos didáticos usando o mesmo tipo de perda; somente o primeiro é editável.") + lab("loss-compare") +
                deep("estabilidade e extremos", p("Para logit finito, é preferível calcular BCE diretamente de z, sem avaliar ln(0) após arredondamento da sigmoide. A expressão abaixo é matematicamente equivalente à BCE, mas é estável para logits de grande magnitude. Para probabilidades exatamente zero ou um, a perda é infinita quando o alvo correto recebe probabilidade zero; quando recebe probabilidade um, a perda é zero.") + eq(L + mo('=') + fn('max', Z + mo(',') + mn(0)) + mo('−') + Y + Z + mo('+') + fn('ln', mn(1) + mo('+') + sup(mi('e'), mo('−') + mo('|') + Z + mo('|'))))) +
                h("verificar", "7. Verifique sua compreensão") +
                quiz("l10q1", "Qual é a perda quadrática para y=3 e ŷ=5?", ["2", "4", "8"], 1, "O quadrado de 5−3 é 4.") +
                quiz("l10q2", "Se y=1, qual saída tem maior BCE?", ["0,95", "0,75", "0,10"], 2, "A perda −ln(p) aumenta quando p diminui.") +
                quiz("l10q3", "Acurácia idêntica implica BCE idêntica?", ["Sim.", "Não, os escores podem diferir.", "Apenas quando p é maior que 0,5."], 1, "Acurácia considera decisões discretas; BCE usa os escores.") +
                note("Próximo passo", "A perda indica o quanto a previsão está distante do objetivo. Para saber como alterar os pesos, precisamos medir como a perda varia.")
        },
        {
            id: "derivadas", chapter: "11", status: "complete", title: "Derivadas: a medida de variação", time: "40 min", subtitle: "Da inclinação de uma reta à sensibilidade local de uma função.",
            goals: ["Interpretar taxa de variação média e local.", "Calcular derivadas de funções elementares.", "Reconhecer o ponto não diferenciável da ReLU."],
            body:
                h("variacao", "1. Por que medir variação? Da reta secante à tangente") +
                p("No Capítulo 10 aprendemos a calcular a perda ℒ, que mede o erro atual da rede. Mas saber que a perda vale 0,3133 ainda não diz <strong>para que lado devemos mexer cada peso</strong>: se aumentarmos um peso <i>w</i> um pouquinho, a perda vai subir ou vai cair , e quão rápido? Em uma reta afim como <i>f</i>(<i>x</i>) = 2<i>x</i> + 1, a inclinação vale sempre 2 em qualquer lugar. Já em funções curvas (como <i>x</i>² ou a sigmoide), a inclinação <strong>muda de ponto para ponto</strong>.") +
                p("Como medir a inclinação de uma curva usando apenas aritmética básica? Começamos comparando <strong>dois pontos próximos</strong>. Tome <i>f</i>(<i>x</i>) = <i>x</i>² a partir de <i>x</i> = 2, onde <i>f</i>(2) = 4, e dê um pequeno passo <strong><i>h</i> = 0,1</strong> na entrada, chegando a <i>x</i> + <i>h</i> = 2,1, onde <i>f</i>(2,1) = 4,41:") +
                '<ul>' +
                '<li>A saída variou Δ<i>f</i> = <i>f</i>(2,1) − <i>f</i>(2) = 4,41 − 4 = <strong>0,41</strong>;</li>' +
                '<li>Dividindo a variação da saída pelo passo dado na entrada (<i>h</i> = 0,1), obtemos a <strong>taxa média de variação</strong> nesse trecho: 0,41 / 0,1 = <strong>4,1</strong>.</li>' +
                '</ul>' +
                p("Para um ponto qualquer <i>x</i> e um passo não nulo <i>h</i>, essa taxa média escreve-se como o quociente de diferenças:") +
                eq(frac(fn('f', mi('x') + mo('+') + mi('h')) + mo('−') + fn('f', mi('x')), mi('h'))) +
                secantTangentDiagram() +
                p("Geometricamente, essa fração é a inclinação da <strong>reta secante</strong> (tracejada em azul) que corta a curva passando por (<i>x</i>, <i>f</i>(<i>x</i>)) e (<i>x</i> + <i>h</i>, <i>f</i>(<i>x</i> + <i>h</i>)). Quanto menor escolhemos o passo |<i>h</i>|, mais o segundo ponto desliza em direção ao primeiro e mais a reta secante se alinha à <strong>reta tangente</strong> (em verde), que mede a inclinação exata naquele único instante.") +
                h("limite", "2. Derivada como limite: a sensibilidade local exata") +
                p("Veja o que acontece com a taxa média de <i>f</i>(<i>x</i>) = <i>x</i>² em <i>x</i> = 2 quando encolhemos o passo <i>h</i> cada vez mais: para <i>h</i> = 0,1 obtivemos <strong>4,1</strong>; para <i>h</i> = 0,01 obtemos <strong>4,01</strong>; para <i>h</i> = 0,001 obtemos <strong>4,001</strong>. Sem precisar dividir literalmente por zero, enxergamos que essa sequência se aproxima de <strong>4</strong>!") +
                p("Na matemática, usamos o símbolo <strong>lim<sub><i>h</i> → 0</sub></strong> (“o limite quando <i>h</i> tende a zero”) para capturar exatamente esse valor-alvo quando o passo fica arbitrariamente pequeno. Esse número (quando existe e coincide pelos dois lados) é a <strong>derivada</strong> (<i>derivative</i>) de <i>f</i> no ponto <i>x</i>:") +
                eq(sup(mi('f'), mo('′')) + par(mi('x')) + mo('=') + '<munder>' + mi('lim') + row(mi('h') + mo('→') + mn(0)) + '</munder>' + frac(fn('f', mi('x') + mo('+') + mi('h')) + mo('−') + fn('f', mi('x')), mi('h'))) +
                p("Na literatura e nas próximas lições você encontrará duas formas equivalentes de escrever a derivada:") +
                table(["Notação", "Como ler", "O que significa e quando é mais prática"], [
                    ["<i>f</i>′(<i>x</i>)", "efe linha de x", "Indica a função derivada avaliada em <i>x</i> (muito prática para funções de uma só variável, como σ′(<i>z</i>))."],
                    ["<i>df</i> / <i>dx</i>", "dê efe, dê x", "Notação de Leibniz: lembra a razão Δ<i>f</i> / Δ<i>x</i> e deixa explícito <strong>em relação a qual variável</strong> medimos a variação."],
                    ["<i>h</i> (ou Δ<i>x</i>)", "passo agá", "Pequeno deslocamento aplicado à entrada <i>x</i> antes de tomar o limite <i>h</i> → 0."],
                    ["lim<sub><i>h</i> → 0</sub>", "limite quando h tende a zero", "Valor para o qual a inclinação da secante converge quando <i>h</i> encolhe indefinidamente."]
                ], "notation-table") +
                p("Acompanhe na animação abaixo como a álgebra simplifica [ (<i>x</i> + <i>h</i>)² − <i>x</i>² ] / <i>h</i> passo a passo até revelar a fórmula geral da derivada de <i>x</i>²:") +
                anim("derivative-limit") +
                eq(dd(sq(mi('x')), mi('x')) + mo('=') + mn(2) + mi('x')) +
                p("Com a fórmula <i>f</i>′(<i>x</i>) = 2<i>x</i> em mãos, basta substituir qualquer ponto <i>x</i> para descobrir na hora o sentido e a intensidade da variação local:") +
                table(["Ponto x", "Valor f(x) = x²", "Derivada f′(x) = 2x", "O que o sinal e o valor dizem?"], [
                    ["−2", "4", "<strong>−4</strong> (negativa)", "Aumentar um pouquinho <i>x</i> faz a saída <strong>cair</strong> rápido (4× o passo)."],
                    ["0", "0", "<strong>0</strong> (nula)", "Tangente horizontal: fundo do vale (mínimo da parábola)."],
                    ["+2", "4", "<strong>+4</strong> (positiva)", "Aumentar um pouquinho <i>x</i> faz a saída <strong>subir</strong> rápido (4× o passo)."]
                ]) +
                note("A derivada como bússola local", "Para uma pequena alteração Δx na entrada, a saída muda aproximadamente Δf ≈ f′(x) · Δx. Essa aproximação local será a bússola do treinamento: se a derivada da perda em relação a um peso for positiva (+4), diminuir um pouquinho esse peso fará a perda cair!") +
                h("regras", "3. Regras fundamentais para não refazer o limite toda vez") +
                p("Aplicando a definição de limite uma única vez a cada família de funções, obtemos um pequeno catálogo de derivadas que resolve todas as contas de uma MLP. Além disso, a derivada de uma soma é a soma das derivadas, e constantes que multiplicam uma função permanecem multiplicando sua derivada:") +
                table(["Função f(x)", "Derivada f′(x)", "Intuição e onde aparece na rede"], [
                    ["<i>c</i> (constante)", "0", "Um número fixo não muda quando <i>x</i> varia → variação zero."],
                    ["<i>x</i>", "1", "Aumentar <i>x</i> em Δ<i>x</i> aumenta a própria saída em 1 · Δ<i>x</i> (função identidade)."],
                    ["<i>wx</i> + <i>b</i>", "<i>w</i>", "A inclinação de uma reta afim em relação a <i>x</i> é sempre o peso <i>w</i> (e <i>b</i> tem derivada 0)."],
                    ["<i>x</i>²", "2<i>x</i>", "Base da perda quadrática; cresce mais rápido longe da origem."],
                    ["(<i>w</i> − 2)²", "2(<i>w</i> − 2)", "Parábola deslocada (verificável expandindo <i>w</i>² − 4<i>w</i> + 4 → 2<i>w</i> − 4); usaremos na descida do gradiente."],
                    ["<i>e</i><sup><i>x</i></sup>", "<i>e</i><sup><i>x</i></sup>", "A exponencial natural é igual à sua própria taxa de crescimento (aparece na sigmoide e na softmax)."],
                    ["ln(<i>x</i>), para <i>x</i> &gt; 0", "1 / <i>x</i>", "Quanto menor a probabilidade <i>x</i> perto de 0, maior é 1/<i>x</i> , origem da forte sensibilidade da perda BCE!"]
                ], "notation-table") +
                h("ativacoes", "4. Derivadas das funções de ativação (e o canto da ReLU)") +
                p("No Capítulo 5 observamos visualmente onde as curvas de ativação ficavam inclinadas ou achatadas (saturadas). Agora podemos escrever suas derivadas exatas em relação à pré-ativação <i>z</i>:") +
                '<ul>' +
                '<li><strong>Sigmoide logística:</strong> sua derivada pode ser escrita usando a própria saída σ(<i>z</i>) já calculada no <i>forward pass</i>:</li>' +
                '</ul>' +
                eq(sup(mi('σ'), mo('′')) + par(Z) + mo('=') + fn('σ', Z) + par(mn(1) + mo('−') + fn('σ', Z))) +
                p("Repare como essa fórmula confirma matematicamente a <strong>saturação</strong>: em <i>z</i> = 0 temos σ(0) = 0,5 e inclinação máxima 0,5 × (1 − 0,5) = <strong>0,25</strong>; já quando σ(<i>z</i>) está perto de 0 ou de 1 (por exemplo, 0,99), o produto 0,99 × 0,01 cai para <strong>0,0099</strong> (quase zero!).") +
                '<ul>' +
                '<li><strong>Tangente hiperbólica:</strong> também depende diretamente do próprio valor tanh(<i>z</i>), valendo <strong>1</strong> em <i>z</i> = 0 e aproximando-se de <strong>0</strong> quando tanh(<i>z</i>) satura perto de −1 ou +1:</li>' +
                '</ul>' +
                eq(dd(fn('tanh', Z), Z) + mo('=') + mn(1) + mo('−') + sq(fn('tanh', Z))) +
                '<ul>' +
                '<li><strong>ReLU e o ponto não diferenciável em <i>z</i> = 0:</strong> para <i>z</i> &lt; 0 a ReLU vale constantemente 0 (inclinação <strong>0</strong>); para <i>z</i> &gt; 0 ela coincide com a reta <i>z</i> (inclinação <strong>1</strong>). Mas exatamente na dobra <strong><i>z</i> = 0</strong>, quem se aproxima pela esquerda enxerga inclinação 0 e quem se aproxima pela direita enxerga inclinação 1 , como os dois lados discordam, <strong>a derivada clássica não existe em <i>z</i> = 0</strong>. Na programação do treinamento, adotamos por convenção o valor computacional <strong>0</strong> em <i>z</i> = 0 (sem confundi-lo com uma derivada clássica).</li>' +
                '</ul>' +
                h("laboratorio", "5. Laboratório: microscópio da derivada") +
                p("Escolha a função, o ponto x e a distância h. Compare a secante (azul) com a tangente (verde). Reproduza a aproximação de h a zero; em ReLU no ponto zero, as inclinações laterais revelam o canto. O seletor permite olhar pela esquerda ou pela direita.") + lab("derivative-scope") +
                deep("diferenças finitas", p("Uma estimativa simétrica é [f(x+h)−f(x−h)]/(2h). Em regiões suaves costuma ser mais precisa que a diferença unilateral. Com h muito pequeno, a subtração de números próximos na aritmética de ponto flutuante pode perder precisão. No canto da ReLU, a estimativa simétrica é 0,5, mas isso não cria uma derivada clássica.")) +
                h("verificar", "6. Verifique sua compreensão") +
                quiz("l11q1", "Quanto vale a derivada de x² em x=−3?", ["6", "−6", "9"], 1, "A derivada é 2x, logo −6.") +
                quiz("l11q2", "Qual é a derivada de (w−2)² em w=−1?", ["−6", "−3", "6"], 0, "2(w−2)=2(−3)=−6.") +
                quiz("l11q3", "Por que a ReLU não é diferenciável em zero?", ["A função não tem valor em zero.", "As derivadas laterais são diferentes.", "A função é negativa em zero."], 1, "ReLU(0)=0, mas as inclinações laterais são 0 e 1.") +
                note("Síntese", "A derivada mede sensibilidade local. Em uma rede há muitos parâmetros; a próxima lição organiza as sensibilidades de todos eles.")
        },
        {
            id: "gradiente", chapter: "12", status: "complete", title: "Derivadas parciais e gradiente", time: "40 min", subtitle: "Como medir a influência de cada parâmetro sobre a mesma função de perda.",
            goals: ["Calcular derivadas parciais mantendo as demais variáveis fixas.", "Interpretar curvas de nível e vetor gradiente.", "Distinguir direção de descida e tamanho do passo."],
            body:
                h("parciais", "1. Se eu mudar só um peso, o que acontece com a perda?") +
                p("No capítulo 10, a rede-base atribuiu probabilidade 0,7311 à classe correta e a perda ℒ desse exemplo foi cerca de 0,3133. Para avaliar um conjunto de exemplos, calculamos a média das perdas, <i>J</i>. A rede tem nove pesos e vieses ao todo. Como descobrir qual deles aumentar ou diminuir? O capítulo 11 nos dá um ponto de partida: medir a inclinação enquanto variamos uma quantidade de cada vez.") +
                p("Para enxergar duas dessas inclinações, vamos trabalhar com um objetivo quadrático construído para esta lição. Cada par de pesos (w₁, w₂) marca uma posição no plano. O valor de <i>J</i> é a altura da superfície nessa posição.") +
                eq(fn('J', sub('w', mn(1)) + mo(',') + sub('w', mn(2))) + mo('=') + sq(par(sub('w', mn(1)) + mo('−') + mn(2))) + mo('+') + sq(par(sub('w', mn(2)) + mo('+') + mn(1)))) +
                p("Comece com w₁ = 0 e w₂ = 1. A altura vale (0 − 2)² + (1 + 1)² = 8. Antes de fazer a conta, tente prever: aumentar w₁ em 0,1 aproxima ou afasta o primeiro quadrado de zero? E se, partindo do mesmo ponto, aumentarmos apenas w₂?") +
                table(["Experimento a partir de J = 8", "Novo valor de J", "Variação de J por unidade de peso"], [
                    ["w₁ passa de 0 a 0,1. Fixe w₂ = 1.", "(−1,9)² + 2² = 7,61", "(7,61 − 8) / 0,1 = −3,9"],
                    ["w₂ passa de 1 a 1,1. Fixe w₁ = 0.", "(−2)² + 2,1² = 8,41", "(8,41 − 8) / 0,1 = +4,1"]
                ]) +
                h("cortes", "2. Cada corte tem sua própria inclinação") +
                p("Fixe w₂ = 1. Ao percorrer a superfície na direção de w₁, você acompanha a parábola <i>J</i>(w₁, 1) = (w₁ − 2)² + 4. Com um passo de 0,01 a taxa média do primeiro experimento passa a −3,99. Quando o passo tende a zero, a taxa chega a −4. Essa inclinação da tangente ao corte é a <strong>derivada parcial</strong> (<i>partial derivative</i>) em relação a w₁ naquele ponto.") +
                p("Escrevemos ∂J/∂w₁ e lemos “derivada parcial de J em relação a w₁”. Para qualquer w₂ fixo, (w₂ + 1)² é constante ao longo do corte e sua derivada vale zero. Aplicando a regra do quadrado do capítulo 11 à parcela que varia, obtemos") +
                eq(pd(J, sub('w', mn(1))) + mo('=') + mn(2) + par(sub('w', mn(1)) + mo('−') + mn(2))) +
                p("Agora fixe w₁ = 0 e percorra o outro corte. A parábola é <i>J</i>(0, w₂) = 4 + (w₂ + 1)². Sua inclinação em w₂ = 1 vale 2 × (1 + 1) = +4. Para qualquer w₁ fixo, vale a mesma regra") +
                eq(pd(J, sub('w', mn(2))) + mo('=') + mn(2) + par(sub('w', mn(2)) + mo('+') + mn(1))) +
                h("vetor", "3. O gradiente reúne as duas inclinações") +
                p("O <strong>gradiente</strong> (<i>gradient</i>), escrito ∇J e lido “gradiente de J”, é o vetor-coluna das derivadas parciais calculadas no mesmo ponto. A ordem acompanha a dos parâmetros: a primeira componente corresponde a w₁ e a segunda a w₂.") +
                eq(grad(J) + mo('=') + mat([[pd(J, sub('w', mn(1)))], [pd(J, sub('w', mn(2)))]]) + mo('=') + mat([[mn(2) + par(sub('w', mn(1)) + mo('−') + mn(2))], [mn(2) + par(sub('w', mn(2)) + mo('+') + mn(1))]])) +
                p("Em (0, 1), o gradiente vale (−4, +4)ᵀ. Podemos usá-lo para prever o efeito de mudar os dois pesos juntos. Aumente w₁ em 0,1 e diminua w₂ em 0,1. A primeira mudança contribui com cerca de −4 × 0,1 e a segunda com +4 × (−0,1). Somando, prevemos uma queda de 0,8. A conta exata no novo ponto dá (−1,9)² + 1,9² = 7,22, uma queda de 0,78. A pequena diferença vem da curvatura que a aproximação pela tangente deixa de fora.") +
                h("contornos", "4. Como ler o mapa de curvas de nível") +
                p("Imagine olhar a superfície de cima e traçar uma linha pelos pontos de mesma altura. Essa linha é uma <strong>curva de nível</strong>. Aqui, <i>J</i> é a distância ao ponto (2, −1) elevada ao quadrado. Por isso os contornos são círculos. Os pontos (0, 1) e (4, 1), por exemplo, estão no mesmo círculo: em ambos, <i>J</i> = 8.") +
                p("Onde ∇J é diferente de zero, ele é perpendicular ao contorno. Se compararmos deslocamentos muito pequenos de mesmo comprimento, a direção de ∇J é a de maior crescimento local. A direção oposta, −∇J, é a de maior queda. Em (0, 1), essa segunda seta aponta para a direita e para baixo, em direção ao centro.") +
                note("Até onde seguir a seta?", "Mover cada peso em 0,1 no sentido indicado reduziu J de 8 para 7,22. Volte ao ponto inicial e siga a mesma direção com um deslocamento de +5 em w₁ e −5 em w₂. Você chega a (5, −4), do outro lado do centro, onde J = 9 + 9 = 18. A inclinação descreve o que acontece perto do ponto de partida.") +
                "<figure class=\"diagram-card\"><svg viewBox=\"0 0 360 178\" style=\"max-width:480px\" role=\"img\" aria-label=\"O gradiente no mapa de contornos\"><circle cx=\"171\" cy=\"100\" r=\"60\" fill=\"none\" stroke=\"var(--muted)\" stroke-width=\"2\"/><circle cx=\"171\" cy=\"100\" r=\"30\" fill=\"none\" stroke=\"var(--muted)\" stroke-width=\"2\"/><circle cx=\"171\" cy=\"100\" r=\"3\" fill=\"var(--accent)\" stroke=\"var(--accent)\" stroke-width=\"2\"/><text x=\"222\" y=\"113\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">(2, −1)</text><circle cx=\"129\" cy=\"58\" r=\"4\" fill=\"var(--ink)\" stroke=\"var(--ink)\" stroke-width=\"2\"/><text x=\"174\" y=\"54\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">(0, 1)</text><path d=\"M129 58 l-32 -32 m2 10 l-2 -10 10 2\" fill=\"none\" stroke=\"var(--orange)\" stroke-width=\"3\"/><path d=\"M129 58 l27 27 m-10 -2 l10 2 -2 -10\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"3\"/><text x=\"67\" y=\"22\" text-anchor=\"middle\" fill=\"var(--orange)\" font-size=\"14\">∇J</text><text x=\"153\" y=\"106\" text-anchor=\"middle\" fill=\"var(--accent)\" font-size=\"14\">−∇J</text></svg><figcaption>Cada círculo reúne pesos de mesma perda. Em (0, 1), seguir −∇J por um pequeno passo aproxima os pesos do centro e reduz J.</figcaption></figure>" +
                h("laboratorio", "5. Laboratório de cortes e curvas de nível") +
                '<ol><li>Comece em (0, 1). Use <strong>Próximo</strong> para ver cada corte. Compare a inclinação da tangente no gráfico com a parcial calculada no painel.</li><li>Avance até as duas setas. Mude apenas w₁ para 4 e mantenha w₂ = 1. O que acontece com a primeira componente do gradiente? Confira se a altura continua igual a 8.</li><li>Leve os controles até (2, −1). Observe a perda e as duas componentes. Por que as setas desaparecem nesse ponto?</li></ol>' + lab("gradient-map") +
                deep("a inclinação em qualquer direção", p("Escolha uma direção de comprimento 1, representada por d = (d₁, d₂)ᵀ. A derivada direcional é o produto escalar ∇Jᵀd: multiplique cada parcial pela componente correspondente de d e some. Em (0, 1), a direção d = (1/√2, 1/√2)ᵀ dá −4/√2 + 4/√2 = 0. Essa direção é tangente ao círculo naquele ponto. Um passo reto nessa direção pode mudar J, pois a tangente e o círculo se separam à medida que nos afastamos.")) +
                h("verificar", "6. Verifique sua compreensão") +
                quiz("l12q1", "Em um novo ponto, w₁ = 3 e w₂ = −2. Qual é o gradiente de J?", ["(1, −1)ᵀ", "(2, −2)ᵀ", "(−2, 2)ᵀ"], 1, "A primeira parcial vale 2 × (3 − 2) = 2. A segunda vale 2 × (−2 + 1) = −2. O gradiente guarda as duas nessa ordem.") +
                quiz("l12q2", "Nesse mesmo ponto, qual pequeno movimento reduz as duas parcelas de J?", ["Aumentar os dois pesos.", "Aumentar w₁ e diminuir w₂.", "Diminuir w₁ e aumentar w₂."], 2, "A parcial de w₁ é positiva, então diminuir w₁ reduz a primeira parcela. A parcial de w₂ é negativa, então aumentar w₂ reduz a segunda. A direção de maior queda é a de (−2, 2)ᵀ.") +
                quiz("l12q3", "Em (2, −1) o gradiente é zero. O que permite afirmar que esse ponto é um mínimo global desta função?", ["As duas parcelas são quadrados e ambas valem zero ali.", "Todo ponto com gradiente zero é um mínimo global.", "As duas parciais têm o mesmo valor."], 0, "A soma de quadrados é sempre maior ou igual a zero e atinge zero nesse ponto. Em outras funções, um gradiente nulo também pode ocorrer em um máximo ou em um ponto de sela.") +
                note("Da superfície à rede", "Na rede-base, o gradiente de ℒ para um exemplo tem nove componentes, uma por peso ou viés. Para obter o gradiente do objetivo médio J, tomamos a média dos gradientes dos exemplos, avaliados com os mesmos parâmetros em pontos diferenciáveis. No capítulo 13, a regra da cadeia mostrará como calcular cada componente seguindo o caminho do peso até a perda.")
        },
        {
            id: "regra-cadeia", chapter: "13", status: "complete", title: "Regra da cadeia e grafos computacionais", time: "40 min", subtitle: "Acompanhe uma mudança da entrada até a saída e volte pelo mesmo caminho para calcular uma derivada.",
            goals: ["Ler as dependências entre operações em um grafo.", "Calcular a derivada de uma composição usando os valores da passagem direta.", "Somar as contribuições dos caminhos que partem da mesma variável."],
            body:
                h("composicao", "1. Como uma pequena mudança atravessa duas operações?") +
                p("No capítulo 12, calculamos uma componente do gradiente variando um peso e mantendo os outros fixos. Em uma rede, há várias operações entre esse peso e a perda. Para entender como elas transmitem uma mudança, comece com duas contas: dobre uma entrada <i>x</i> para obter <i>u</i> e eleve <i>u</i> ao quadrado para obter a saída <i>s</i>.") +
                p("Parta de <i>x</i> = 1. Temos <i>u</i> = 2 e <i>s</i> = 4. Se <i>x</i> aumenta 0,01, <i>u</i> aumenta 0,02. Perto de <i>u</i> = 2, o quadrado tem inclinação 2<i>u</i> = 4. Assim, esperamos que <i>s</i> aumente cerca de 4 × 0,02 = 0,08. A conta exata dá 2,02² = 4,0804. De onde veio o fator 8 da previsão? Cada unidade de variação em <i>x</i> é multiplicada primeiro por 2 e, localmente, por 4.") +
                p("Essa multiplicação é a <strong>regra da cadeia</strong> (<i>chain rule</i>). Para <i>u</i> = <i>f</i>(<i>x</i>) e <i>s</i> = <i>g</i>(<i>u</i>), quando as funções são diferenciáveis nos pontos considerados, vale") +
                eq(dd(mi('s'), mi('x')) + mo('=') + dd(mi('s'), mi('u')) + mo('×') + dd(mi('u'), mi('x')) + mo('=') + sup(mi('g'), mo('′')) + par(fn('f', mi('x'))) + mo('×') + sup(mi('f'), mo('′')) + par(mi('x'))) +
                p("Leia o produto da direita para a esquerda: quanto <i>u</i> muda por unidade de <i>x</i>, vezes quanto <i>s</i> muda por unidade de <i>u</i>. Avaliamos a derivada da operação externa no valor intermediário <i>f</i>(<i>x</i>) que ela recebeu.") +
                h("exemplo", "2. Desenhe o cálculo e guarde os valores") +
                p("Vamos inserir uma soma antes do quadrado. Agora <i>u</i> = 2<i>x</i>, <i>v</i> = <i>u</i> + 1 e <i>s</i> = <i>v</i>². Um <strong>grafo computacional</strong> representa essas dependências. Cada nó guarda o resultado de uma operação ou uma entrada. A seta indica qual valor a próxima operação utiliza.") +
                '<div class="chain-example" role="group" aria-label="Passagem direta para x igual a 1"><span><small>Entrada x</small><b>1</b></span> → <span><small>u = 2x</small><b>2</b></span> → <span><small>v = u + 1</small><b>3</b></span> → <span><small>s = v²</small><b>9</b></span></div>' +
                p("Na <strong>passagem direta</strong> (<i>forward pass</i>), percorremos as setas a partir de <i>x</i> = 1. Guarde o 3 que entrou no quadrado. Somar 1 preservou a variação que chegou de <i>u</i>, mas mudou o ponto em que vamos medir a inclinação do quadrado.") +
                h("reverse", "3. Volte pelo grafo para calcular a sensibilidade") +
                p("Na <strong>passagem reversa</strong> (<i>reverse pass</i>), a pergunta em cada nó é “quanto muda a saída final <i>s</i> por unidade de mudança aqui?”. Começamos com d<i>s</i>/d<i>s</i> = 1, pois alterar a própria saída em uma unidade a altera em uma unidade. A cada seta no caminho de volta, multiplicamos a sensibilidade que já conhecemos pela derivada local daquela operação.") +
                table(["Operação percorrida de volta", "Derivada local no ponto", "Sensibilidade da saída acumulada"], [
                    ["Do quadrado s até v", "ds/dv = 2v = 6", "ds/dv = 1 × 6 = 6"],
                    ["Da soma v até u", "dv/du = 1", "ds/du = 6 × 1 = 6"],
                    ["Do dobro u até x", "du/dx = 2", "ds/dx = 6 × 2 = 12"]
                ]) +
                p("O 9 do último nó é o valor da saída. O 12 que chega ao primeiro nó mede sua inclinação em <i>x</i> = 1. Para conferir, aumente <i>x</i> para 1,01. A previsão local é um aumento de 12 × 0,01 = 0,12. Repetindo a passagem direta, obtemos 3,02² = 9,1204.") +
                h("ramos", "4. E quando a mesma entrada alimenta dois ramos?") +
                p("Considere outro grafo. A entrada <i>x</i> alimenta tanto <i>u</i> = <i>x</i>² quanto <i>v</i> = 3<i>x</i>. Os dois resultados chegam à soma <i>s</i> = <i>u</i> + <i>v</i>. Variar <i>x</i> modifica as duas parcelas. Multiplicamos as derivadas ao longo de cada caminho e <strong>somamos as contribuições</strong> que chegam de volta a <i>x</i>.") +
                eq(dd(mi('s'), mi('x')) + mo('=') + pd(mi('s'), mi('u')) + dd(mi('u'), mi('x')) + mo('+') + pd(mi('s'), mi('v')) + dd(mi('v'), mi('x')) + mo('=') + mn(1) + mo('×') + mn(2) + mi('x') + mo('+') + mn(1) + mo('×') + mn(3)) +
                p("Na soma, ∂s/∂u = 1 com <i>v</i> fixo e ∂s/∂v = 1 com <i>u</i> fixo. Em <i>x</i> = 1, os caminhos contribuem com +2 e +3, dando d<i>s</i>/d<i>x</i> = 5. Em <i>x</i> = −1,5, o primeiro contribui com −3 e o segundo com +3. Cada ramo continua sensível a <i>x</i>, embora os efeitos se cancelem na derivada da saída.") +
                "<figure class=\"diagram-card\"><svg viewBox=\"0 0 360 178\" style=\"max-width:480px\" role=\"img\" aria-label=\"Dois caminhos da mesma entrada\"><path d=\"M58 89 L118 43\" stroke=\"var(--muted)\" stroke-width=\"2\" fill=\"none\"/><path d=\"M58 89 L118 136\" stroke=\"var(--muted)\" stroke-width=\"2\" fill=\"none\"/><path d=\"M221 43 L292 89\" stroke=\"var(--muted)\" stroke-width=\"2\" fill=\"none\"/><path d=\"M221 136 L292 89\" stroke=\"var(--muted)\" stroke-width=\"2\" fill=\"none\"/><rect x=\"3\" y=\"72\" width=\"74\" height=\"34\" rx=\"6\" fill=\"var(--soft)\" stroke=\"var(--blue)\" stroke-width=\"2\"/><text x=\"40\" y=\"94\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">x = −1,5</text><rect x=\"110\" y=\"20\" width=\"115\" height=\"34\" rx=\"6\" fill=\"var(--soft)\" stroke=\"var(--orange)\" stroke-width=\"2\"/><text x=\"167.5\" y=\"42\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">u = x²</text><rect x=\"110\" y=\"118\" width=\"115\" height=\"34\" rx=\"6\" fill=\"var(--soft)\" stroke=\"var(--accent)\" stroke-width=\"2\"/><text x=\"167.5\" y=\"140\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">v = 3x</text><rect x=\"275\" y=\"72\" width=\"78\" height=\"34\" rx=\"6\" fill=\"var(--soft)\" stroke=\"var(--blue)\" stroke-width=\"2\"/><text x=\"314\" y=\"94\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">s = u + v</text><text x=\"165\" y=\"72\" text-anchor=\"middle\" fill=\"var(--orange)\" font-size=\"14\">via u: −3</text><text x=\"165\" y=\"111\" text-anchor=\"middle\" fill=\"var(--accent)\" font-size=\"14\">via v: +3</text></svg><figcaption>Na volta, os dois caminhos chegam ao mesmo x. Em x = −1,5, suas contribuições somam −3 + 3 = 0.</figcaption></figure>" +
                h("laboratorio", "5. Laboratório de passagem direta e reversa") +
                '<ol><li>No modo <strong>Cadeia</strong>, deixe <i>x</i> = 1. Use <strong>Próximo</strong> até obter <i>s</i> = 9. Antes de voltar pelo grafo, preveja qual valor guardado será usado para derivar o quadrado.</li><li>Avance até a derivada final. Mude <i>x</i> para 0, mantendo a última etapa à vista. Qual fator do produto mudou? Confira sua resposta comparando a derivada calculada com a estimativa por diferenças finitas.</li><li>Escolha <strong>Ramos</strong> e coloque <i>x</i> em −1,5. Avance até o fim. Identifique as duas contribuições antes de ler a soma. Depois mova <i>x</i> para −2 e preveja o sinal do resultado.</li></ol>' + lab("chain-graph") +
                h("peso", "6. Siga um peso da rede-base até a perda") +
                p("Retome o exemplo do capítulo 10, com alvo <i>y</i> = 1. Chame de <i>w</i> o peso que liga o primeiro neurônio oculto à saída. Sua ativação vale 1,5, a do segundo neurônio vale zero e o viés de saída é −0,2. Mantendo os demais parâmetros fixos, o caminho desse peso é <i>w</i> → <i>z</i> → ŷ → ℒ. Com <i>w</i> = 0,8, temos <i>z</i> = 1,5 × 0,8 − 0,2 = 1, ŷ = σ(1) ≈ 0,7311 e ℒ = −ln(ŷ) ≈ 0,3133.") +
                table(["Operação", "Fator que ela transmite na volta"], [
                    ["Perda ℒ = −ln(ŷ)", "−1/ŷ ≈ −1,3679"],
                    ["Sigmoide ŷ = σ(z)", "ŷ(1 − ŷ) ≈ 0,1966"],
                    ["Soma ponderada z = 1,5w − 0,2", "∂z/∂w = 1,5"]
                ]) +
                p("Multiplicando os três fatores, obtemos ∂ℒ/∂w ≈ −0,4034. O sinal responde à pergunta do capítulo 12: para esse exemplo, um pequeno aumento desse peso reduz a perda. Essa é uma das nove componentes do gradiente da rede-base.") +
                deep("quando os nós guardam vetores", p("Se uma operação recebe <i>n</i> entradas e produz <i>m</i> saídas, suas derivadas locais formam uma matriz de <i>m</i> linhas por <i>n</i> colunas, a Jacobiana. A entrada da linha <i>j</i> e coluna <i>i</i> mede o efeito da entrada <i>i</i> sobre a saída <i>j</i>. Na volta, cada entrada recebe a soma das contribuições das saídas que dependem dela, como no grafo com dois ramos.")) +
                h("verificar", "7. Verifique sua compreensão") +
                quiz("l13q1", "Para u = 3x e s = u², quanto vale ds/dx em x = 1?", ["6", "18", "9"], 1, "A passagem direta dá u = 3 e s = 9. Na volta, a inclinação do quadrado vale 2u = 6 e a do triplo vale 3. Logo ds/dx = 6 × 3 = 18.") +
                quiz("l13q2", "Em s = x² + 3x, qual é a sensibilidade total em x = −1?", ["+1", "−6", "+5"], 0, "O caminho pelo quadrado contribui com 2 × (−1) = −2. O caminho pelo triplo contribui com +3. A soma é +1.") +
                quiz("l13q3", "Dois cálculos de s = v² deram s = 9. Em um deles v = 3, no outro v = −3. O que muda na volta?", ["A derivada vale 9 nos dois cálculos.", "A derivada vale 6 nos dois cálculos.", "A derivada local muda de +6 para −6."], 2, "A derivada do quadrado é 2v. Guardar v na passagem direta preserva o sinal de que precisamos na volta.") +
                note("Do gradiente ao ajuste", "A passagem reversa calcula como a perda responde a cada parâmetro. No capítulo 14, usaremos essas componentes e uma taxa de aprendizado para escolher o tamanho do ajuste.")
        },
        {
            id: "descida-gradiente", chapter: "14", status: "complete", title: "Descida do gradiente", time: "35–45 min", subtitle: "Use o gradiente para ajustar parâmetros e observe o efeito da taxa de aprendizado.",
            goals: ["Executar atualizações iterativas em uma e duas dimensões.", "Distinguir gradiente de atualização.", "Reconhecer convergência, oscilação e divergência."],
            body:
                h("minimo", "1. O problema de minimizar") +
                p("No capítulo 13, calculamos ∂ℒ/∂w ≈ −0,4034 para um peso de saída da rede-base. O sinal indica que aumentar um pouco esse peso reduz a perda do exemplo. Mas aumentar quanto? Com uma <strong>taxa de aprendizado</strong> η = 0,1, o ajuste seria −0,1 × (−0,4034) ≈ +0,0403. O peso passaria de 0,8 para cerca de 0,8403.") +
                p("Para acompanhar vários ajustes à mão, usaremos J(w) = (w − 2)². Conhecemos o mínimo, w = 2, e podemos conferir cada passo. A <strong>descida do gradiente</strong> (<i>gradient descent</i>) calcula o próximo peso usando apenas a posição atual, a inclinação nesse ponto e a taxa escolhida.") +
                eq(sub('w', mi('t') + mo('+') + mn(1)) + mo('=') + sub('w', mi('t')) + mo('−') + eta + sup(J, mo('′')) + par(sub('w', mi('t')))) +
                table(["Símbolo", "Interpretação"], [["t", "Índice da atualização"], ["wₜ", "Peso antes do passo"], ["J′(wₜ)", "Derivada no estado atual"], ["η", "Taxa de aprendizado, positiva"], ["wₜ₊₁", "Peso depois do passo"]]) +
                h("exemplo", "2. Calcule dois passos") +
                p("Comece em w₀ = −1, com η = 0,1. A perda vale 9 e a derivada vale 2(−1 − 2) = −6. O deslocamento é −0,1 × (−6) = +0,6. Somando ao peso atual, chegamos a w₁ = −0,4. Confira a perda: (−0,4 − 2)² = 5,76.") +
                p("Para o segundo passo, recalcule a inclinação onde você chegou. Agora ela vale −4,8 e o deslocamento é +0,48. Assim, w₂ = −0,4 + 0,48 = 0,08. A taxa continuou igual. O passo ficou menor porque a parábola é menos inclinada perto do fundo.") +
                table(["Passo t", "wₜ", "J(wₜ)", "J′(wₜ)"], [[0, "−1,00", "9,00", "−6,00"], [1, "−0,40", "5,76", "−4,80"], [2, "0,08", "3,6864", "−3,84"]]) +
                h("taxa", "3. Taxa de aprendizado") +
                p("Parta sempre de w = −1. O primeiro deslocamento vale 6η. Antes de ler a última coluna, tente prever se atravessar o mínimo em w = 2 faz a perda aumentar.") +
                table(["Taxa η", "Peso após um passo", "O que acontece com a perda inicial de 9?"], [
                    ["0,1", "−0,4", "Cai para 5,76. O peso se aproxima pela esquerda."],
                    ["0,5", "2", "Chega a zero em um passo."],
                    ["0,75", "3,5", "Cai para 2,25, mesmo atravessando o mínimo."],
                    ["1", "5", "Continua em 9. O próximo passo volta a −1."],
                    ["1,2", "6,2", "Sobe para 17,64. O peso termina mais longe do mínimo."]
                ]) +
                p("Para prever as iterações seguintes, escreva eₜ = wₜ − 2, a distância com sinal até o mínimo. Como J′(wₜ) = 2eₜ, a atualização dá eₜ₊₁ = (1 − 2η)eₜ. Com η = 0,75, o fator é −0,5: o peso troca de lado e sua distância ao mínimo cai pela metade a cada passo. Para esta parábola, toda taxa entre 0 e 1, excluídos os extremos, converge. A faixa depende da curvatura do objetivo.") +
                "<figure class=\"diagram-card\"><svg viewBox=\"0 0 360 178\" style=\"max-width:480px\" role=\"img\" aria-label=\"Dois passos atravessando o mínimo\"><path d=\"M40 30 Q176 258 312 30\" fill=\"none\" stroke=\"var(--blue)\" stroke-width=\"3\"/><path d=\"M27 148 L335 148\" stroke=\"var(--muted)\" stroke-width=\"2\" fill=\"none\"/><circle cx=\"40\" cy=\"30\" r=\"4\" fill=\"var(--orange)\" stroke=\"var(--orange)\" stroke-width=\"2\"/><circle cx=\"244\" cy=\"115.5\" r=\"4\" fill=\"var(--orange)\" stroke=\"var(--orange)\" stroke-width=\"2\"/><circle cx=\"142\" cy=\"136.9\" r=\"4\" fill=\"var(--accent)\" stroke=\"var(--accent)\" stroke-width=\"2\"/><text x=\"57\" y=\"21\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">w₀ = −1</text><text x=\"284\" y=\"111\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">w₁ = 3,5</text><text x=\"102\" y=\"133\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">w₂ = 1,25</text><text x=\"189\" y=\"167\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">mínimo em w = 2</text></svg><figcaption>Com η = 0,75, o peso cruza o mínimo duas vezes. A cada passo, sua distância até 2 cai pela metade.</figcaption></figure>" +
                h("vetorial", "4. Várias dimensões") +
                eq(sub('θ', mi('t') + mo('+') + mn(1)) + mo('=') + sub('θ', mi('t')) + mo('−') + eta + grad(J) + par(sub('θ', mi('t')))) +
                p("Retome a superfície do capítulo 12, J(w₁, w₂) = (w₁ − 2)² + (w₂ + 1)². Em (0, 1), o gradiente é (−4, 4)ᵀ. Com η = 0,1, o primeiro peso aumenta 0,4 e o segundo diminui 0,4. O novo ponto tem w₁ = 0,4 e w₂ = 0,6. A perda cai de 8 para (−1,6)² + 1,6² = 5,12.") +
                p("Calcule todas as componentes do gradiente no mesmo ponto antes de alterar qualquer peso. Só depois de aplicar o vetor de deslocamentos começa a próxima iteração.") +
                h("laboratorio", "5. Laboratório: trajetórias de descida") +
                '<ol><li>Em <strong>1D</strong>, comece em −1 com A = 0,1 e B = 1. Use <strong>+1 passo</strong> duas vezes. Por que B volta à posição inicial enquanto A se aproxima do mínimo?</li><li>Troque B para 0,75. Os controles reiniciam os trajetos. Preveja de que lado do mínimo B estará após cada um dos próximos dois passos. Confira as posições e as perdas.</li><li>Em <strong>2D</strong>, ajuste os pesos iniciais para w₁ = 0 e w₂ = 1. Com A = 0,1, avance um passo. Localize o novo ponto nos contornos e confira se a perda chegou a 5,12.</li></ol>' + lab("descent-compare") +
                deep("momentum", p("Um otimizador com momentum mantém uma memória de direções anteriores para suavizar algumas oscilações. Não o confunda com a própria retropropagação: esta calcula gradientes; o otimizador decide como utilizá-los.")) +
                h("verificar", "6. Verifique sua compreensão") +
                quiz("l14q1", "Em w = 3, a derivada de J = (w − 2)² vale +2. Com η = 0,1, qual é o próximo peso?", ["3,2", "2,8", "−0,2"], 1, "O deslocamento é −0,1 × 2 = −0,2. Somando ao peso atual, chegamos a 3 − 0,2 = 2,8.") +
                quiz("l14q2", "Qual taxa causa oscilação sem melhorar J=(w−2)², fora do mínimo?", ["0,1", "0,5", "1"], 2, "O fator 1−2η vale −1 para η=1.") +
                quiz("l14q3", "A descida do gradiente garante mínimo global em uma rede real?", ["Sim, sempre.", "Não, a função de perda pode ser não convexa.", "Sim, desde que a taxa seja 1."], 1, "Gradientes dão informação local, não garantem ótimo global em geral.") +
                note("Síntese", "Aprender é repetir cálculo do gradiente e atualização. Falta entender como calcular cada componente do gradiente na MLP.")
        },
        {
            id: "retropropagacao", chapter: "15", status: "complete", title: "Retropropagação (backpropagation)", time: "50–60 min", subtitle: "Calcule todos os nove gradientes da mesma rede neural, da saída até os pesos de entrada.",
            goals: ["Derivar os gradientes de saída e da camada oculta.", "Inspecionar a contribuição local de cada peso e cada viés.", "Separar cálculo do gradiente e atualização simultânea."],
            body:
                h("rede", "1. Reencontre nossa rede-base") +
                p("No capítulo 13, seguimos um peso até a perda e calculamos sua derivada. No capítulo 14, usamos essa derivada para escolher um ajuste. Agora precisamos das nove derivadas no mesmo ponto. A <strong>retropropagação</strong> aplica a regra da cadeia de trás para a frente e reaproveita cada resultado nos caminhos que passam pelo mesmo neurônio.") +
                p("Comece pela passagem direta. Usaremos a entrada x = (1, 2)ᵀ, o alvo y = 1, dois neurônios ocultos com ReLU e uma saída sigmoide. Cada linha de W reúne os pesos que chegam a um neurônio. Guarde as pré-ativações z e as ativações a da tabela: elas reaparecerão na volta.") +
                eq(layer('W', 1) + mo('=') + mat([[mn('0,5'), mn('0,5')], [mn('−1'), mn('0,5')]]) + mo(',') + layer('b', 1) + mo('=') + mat([[mn(0)], [mn('−0,5')]])) +
                eq(layer('W', 2) + mo('=') + mat([[mn('0,8'), mn('−0,4')]]) + mo(',') + layer('b', 2) + mo('=') + mn('−0,2')) +
                table(["Forward", "Resultado"], [["z⁽¹⁾ = W⁽¹⁾x+b⁽¹⁾", "(1,5; −0,5)ᵀ"], ["a⁽¹⁾ = ReLU(z⁽¹⁾)", "(1,5; 0)ᵀ"], ["z⁽²⁾ = W⁽²⁾a⁽¹⁾+b⁽²⁾", "1"], ["ŷ = σ(z⁽²⁾)", "0,73105858"], ["Perda BCE (y=1)", "0,31326169"]]) +
                h("delta", "2. Gradiente da pré-ativação de saída") +
                p("Queremos a sensibilidade da perda em relação ao logit. Aplicamos a regra da cadeia à BCE e à sigmoide. Para 0&lt;ŷ&lt;1, as expressões são:") +
                eq(pd(L, P) + mo('=') + mo('−') + frac(Y, P) + mo('+') + frac(mn(1) + mo('−') + Y, mn(1) + mo('−') + P)) +
                eq(pd(P, layer('z', 2)) + mo('=') + P + par(mn(1) + mo('−') + P)) +
                eq(layer('δ', 2) + mo('=') + pd(L, layer('z', 2)) + mo('=') + pd(L, P) + pd(P, layer('z', 2)) + mo('=') + P + mo('−') + Y) +
                p("Para y = 1, a perda é −ln(ŷ). Sua derivada em relação a ŷ é −1/ŷ. Ao multiplicar pela derivada da sigmoide, ŷ(1 − ŷ), o fator ŷ se cancela e sobra ŷ − 1 ≈ −0,26894. Chamamos essa sensibilidade de <strong>delta de saída</strong>, δ⁽²⁾. O sinal negativo diz que elevar um pouco o logit reduz a perda deste exemplo. Vamos reutilizar esse mesmo número para calcular três gradientes.") +
                h("saida", "3. Gradientes dos parâmetros de saída") +
                p("O logit é a soma dos produtos de pesos e ativações ocultas, mais o viés. A derivada local em relação a cada peso é a ativação que o alimenta; em relação ao viés é 1.") +
                eq(pd(L, layer('W', 2)) + mo('=') + layer('δ', 2) + tr(layer('a', 1))) +
                eq(pd(L, layer('b', 2)) + mo('=') + layer('δ', 2)) +
                table(["Parâmetro", "Cálculo", "Gradiente"], [["w⁽²⁾₁₁", "−0,26894142 × 1,5", "−0,40341213"], ["w⁽²⁾₁₂", "−0,26894142 × 0", "0"], ["b⁽²⁾", "−0,26894142 × 1", "−0,26894142"]]) +
                h("oculta", "4. Volte para a camada oculta") +
                eq(layer('δ', 1) + mo('=') + par(tr(layer('W', 2)) + layer('δ', 2)) + mo('⊙') + sup(mi('ReLU'), mo('′')) + par(layer('z', 1))) +
                p("Acompanhe primeiro o neurônio oculto 1. Uma mudança em sua ativação chega ao logit multiplicada pelo peso de saída 0,8. Na volta, a sensibilidade que chega à ativação vale −0,26894 × 0,8 ≈ −0,21515. Como z₁⁽¹⁾ = 1,5 é positivo, a ReLU tem inclinação 1. Portanto, essa mesma sensibilidade chega à pré-ativação.") +
                p("No neurônio 2, o peso de saída é −0,4. Chega à ativação uma sensibilidade positiva de aproximadamente 0,10758. Mas a pré-ativação vale −0,5: pequenas mudanças ali mantêm a saída da ReLU em zero. Sua inclinação é zero e o delta desse neurônio também. O símbolo ⊙ na fórmula aplica a inclinação de cada ReLU à componente correspondente.") +
                "<figure class=\"diagram-card\"><svg viewBox=\"0 0 360 178\" style=\"max-width:480px\" role=\"img\" aria-label=\"Como a ReLU filtra a sensibilidade\"><text x=\"180\" y=\"22\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">Sensibilidade que chega à ativação</text><rect x=\"8\" y=\"36\" width=\"156\" height=\"34\" rx=\"6\" fill=\"var(--soft)\" stroke=\"var(--blue)\" stroke-width=\"2\"/><text x=\"86\" y=\"58\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">−0,21515</text><rect x=\"194\" y=\"36\" width=\"156\" height=\"34\" rx=\"6\" fill=\"var(--soft)\" stroke=\"var(--blue)\" stroke-width=\"2\"/><text x=\"272\" y=\"58\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">+0,10758</text><text x=\"86\" y=\"99\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">↓  × 1  (z > 0)</text><text x=\"272\" y=\"99\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">↓  × 0  (z &lt; 0)</text><rect x=\"8\" y=\"116\" width=\"156\" height=\"34\" rx=\"6\" fill=\"var(--soft)\" stroke=\"var(--accent)\" stroke-width=\"2\"/><text x=\"86\" y=\"138\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">δ₁ ≈ −0,21515</text><rect x=\"194\" y=\"116\" width=\"156\" height=\"34\" rx=\"6\" fill=\"var(--soft)\" stroke=\"var(--orange)\" stroke-width=\"2\"/><text x=\"272\" y=\"138\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">δ₂ = 0</text></svg><figcaption>Na volta pela camada oculta, cada sensibilidade é multiplicada pela inclinação da sua própria ReLU.</figcaption></figure>" +
                eq(pd(L, layer('W', 1)) + mo('=') + layer('δ', 1) + tr(mi('x'))) +
                eq(pd(L, layer('b', 1)) + mo('=') + layer('δ', 1)) +
                p("Leia uma linha da matriz de gradientes por vez. Os dois pesos do primeiro neurônio compartilham o delta −0,21515. O peso ligado a x₁ recebe esse delta vezes 1. O ligado a x₂ recebe o dobro, pois x₂ = 2. O viés entra na soma com coeficiente 1. No segundo neurônio, multiplicar o delta zero por cada entrada dá zero para toda a linha.") +
                table(["Gradiente", "Valor aproximado"], [["∂ℒ/∂W⁽¹⁾", "[−0,21515314  −0,43030627; 0  0]"], ["∂ℒ/∂b⁽¹⁾", "(−0,21515314; 0)ᵀ"]]) +
                h("dimensoes", "5. Dimensões e atualização") +
                table(["Grupo", "Dimensão", "Número"], [["W⁽¹⁾", "2 × 2", 4], ["b⁽¹⁾", "2 × 1", 2], ["W⁽²⁾", "1 × 2", 2], ["b⁽²⁾", "1 × 1", 1]]) +
                p("Os gradientes têm exatamente as dimensões dos parâmetros. Para η=0,1, atualizamos cada parâmetro usando o mesmo estado anterior, nunca um peso já alterado no meio da retropropagação. Por exemplo, o primeiro peso de saída passa de 0,8 para 0,84034121.") +
                eq(mi('θ') + mo('←') + mi('θ') + mo('−') + eta + grad(L)) +
                p("Refazendo o forward, a BCE cai de aproximadamente 0,313262 para 0,264236 para este exemplo e esta taxa. A queda não é assegurada para taxas arbitrárias.") +
                h("laboratorio", "6. Laboratório: mesa de retropropagação") +
                '<ol><li>Com a configuração inicial, avance até os gradientes de saída. Selecione o peso que sai do segundo neurônio oculto. Qual fator do produto faz seu gradiente valer zero?</li><li>Inspecione os dois pesos que chegam ao primeiro neurônio oculto. Preveja qual gradiente terá o dobro da magnitude do outro e confira os produtos no painel.</li><li>Mantenha x = (1, 2)ᵀ e troque o alvo para 0. Antes de conferir a passagem reversa, preveja o que acontece com ŷ e com δ⁽²⁾. A predição continua em 0,7311 e o delta passa a +0,7311. Acompanhe como isso inverte o sentido do ajuste do primeiro peso de saída.</li></ol>' + lab("backprop-table") +
                note("Backpropagation não é o otimizador", "Backpropagation fornece as sensibilidades. Neste curso, empregamos descida do gradiente para aplicar as atualizações. Outros otimizadores podem usar os mesmos gradientes.") +
                deep("verificação por diferenças finitas", p("Perturbe um parâmetro θᵢ por ±ε, mantenha os outros fixos e compare [ℒ(θᵢ+ε)−ℒ(θᵢ−ε)]/(2ε) com o gradiente obtido por backpropagation. A comparação é válida como teste em regiões diferenciáveis. Se uma perturbação atravessa o canto da ReLU, a estimativa pode não coincidir com a convenção computacional. O laboratório sinaliza esse caso.")) +
                h("verificar", "7. Verifique sua compreensão") +
                quiz("l15q1", "Com ŷ≈0,7311 e y=1, qual é δ⁽²⁾?", ["0,3133", "−0,2689", "1"], 1, "δ=ŷ−y≈−0,2689.") +
                quiz("l15q2", "Qual é o gradiente do peso w⁽¹⁾₁₂ da rede-base?", ["−0,2152", "−0,4303", "0"], 1, "δ₁⁽¹⁾×x₂≈−0,21515314×2.") +
                quiz("l15q3", "Por que o segundo neurônio oculto tem δ igual a zero?", ["Seu peso de saída é zero.", "A derivada de ReLU é zero na pré-ativação negativa.", "O alvo da rede é zero."], 1, "z₂⁽¹⁾=−0,5; sua ReLU está inativa.") +
                quiz("l15q4", "Se apenas η mudar de 0,1 para 0,05, o que acontece com o primeiro peso de saída após um passo a partir da rede-base?", ["O gradiente cai pela metade.", "O gradiente permanece igual e o peso passa a cerca de 0,82017.", "O peso passa a cerca de 0,77983."], 1, "No mesmo ponto, o gradiente continua em −0,40341. Com metade da taxa, o deslocamento cai pela metade: 0,8 − 0,05 × (−0,40341) ≈ 0,82017.") +
                note("De um exemplo a um lote", "Aqui cada derivada mede o efeito de um parâmetro sobre a perda de um exemplo. No capítulo 16, calcularemos os gradientes de vários exemplos com os mesmos pesos e usaremos sua média para dar um passo pelo lote.")
        },
        {
            id: "treinamento", chapter: "16", status: "complete", title: "O ciclo completo de treinamento", time: "45 min", subtitle: "Transforme uma passagem de aprendizado em várias atualizações sobre um conjunto de dados.",
            goals: ["Distinguir exemplo, lote, iteração e época.", "Calcular a perda e o gradiente médio de um lote.", "Treinar uma MLP e interpretar a curva de perda."],
            body:
                h("dados", "1. Quatro exemplos de treinamento") +
                p("Retomaremos o OR lógico do capítulo 06. A rede-base 2 → 2 → 1 recebe os seguintes exemplos. A inicialização é fixa para que todos possam reproduzir o mesmo experimento.") +
                table(["Exemplo", "x₁", "x₂", "y"], [["A", 0, 0, 0], ["B", 0, 1, 1], ["C", 1, 0, 1], ["D", 1, 1, 1]]) +
                h("lote", "2. Agregar as perdas") +
                eq(sub('J', mi('B')) + par(mi('θ')) + mo('=') + frac(mn(1), mo('|') + mi('B') + mo('|')) + '<munder>' + mo('∑') + row(mi('s') + mo('∈') + mi('B')) + '</munder>' + sup(L, mo('[') + mi('s') + mo(']'))) +
                eq(grad(sub('J', mi('B'))) + mo('=') + frac(mn(1), mo('|') + mi('B') + mo('|')) + '<munder>' + mo('∑') + row(mi('s') + mo('∈') + mi('B')) + '</munder>' + grad(sup(L, mo('[') + mi('s') + mo(']')))) +
                p("B é um lote de exemplos. Todos os exemplos desse lote devem ser avaliados nos mesmos parâmetros θ anteriores à atualização. Depois fazemos a média dos gradientes e executamos um único passo.") +
                h("ciclo", "3. Iteração e época") +
                table(["Termo", "Significado"], [["Forward", "Avaliar as predições dos exemplos do lote"], ["Perda média", "Resumir os custos do lote em um escalar"], ["Backward", "Calcular e agregar os gradientes"], ["Atualização", "Aplicar o passo do otimizador"], ["Iteração", "Uma atualização de parâmetros"], ["Época", "Uma passagem completa pelos dados de treinamento"]]) +
                p("Com quatro exemplos e lote 4, há uma atualização por época. Com lote 2, há duas; com lote 1, há quatro. O laboratório utiliza ordem fixa A→B→C→D para comparação; treinamento real pode embaralhar exemplos a cada época.") +
                eq(mi('θ') + mo('←') + mi('θ') + mo('−') + eta + grad(sub('J', mi('B')))) +
                "<figure class=\"diagram-card\"><svg viewBox=\"0 0 360 178\" style=\"max-width:480px\" role=\"img\" aria-label=\"Uma época sobre quatro exemplos\"><text x=\"42\" y=\"42\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">Lote 1</text><rect x=\"86\" y=\"20\" width=\"58\" height=\"34\" rx=\"6\" fill=\"var(--soft)\" stroke=\"var(--blue)\" stroke-width=\"2\"/><text x=\"115\" y=\"42\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">A</text><rect x=\"150\" y=\"20\" width=\"58\" height=\"34\" rx=\"6\" fill=\"var(--soft)\" stroke=\"var(--blue)\" stroke-width=\"2\"/><text x=\"179\" y=\"42\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">B</text><rect x=\"214\" y=\"20\" width=\"58\" height=\"34\" rx=\"6\" fill=\"var(--soft)\" stroke=\"var(--blue)\" stroke-width=\"2\"/><text x=\"243\" y=\"42\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">C</text><rect x=\"278\" y=\"20\" width=\"58\" height=\"34\" rx=\"6\" fill=\"var(--soft)\" stroke=\"var(--blue)\" stroke-width=\"2\"/><text x=\"307\" y=\"42\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">D</text><text x=\"42\" y=\"92\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">Lote 2</text><rect x=\"86\" y=\"70\" width=\"122\" height=\"34\" rx=\"6\" fill=\"var(--soft)\" stroke=\"var(--blue)\" stroke-width=\"2\"/><text x=\"147\" y=\"92\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">A   B</text><rect x=\"214\" y=\"70\" width=\"122\" height=\"34\" rx=\"6\" fill=\"var(--soft)\" stroke=\"var(--blue)\" stroke-width=\"2\"/><text x=\"275\" y=\"92\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">C   D</text><text x=\"42\" y=\"142\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">Lote 4</text><rect x=\"86\" y=\"120\" width=\"250\" height=\"34\" rx=\"6\" fill=\"var(--soft)\" stroke=\"var(--blue)\" stroke-width=\"2\"/><text x=\"211\" y=\"142\" text-anchor=\"middle\" fill=\"var(--ink)\" font-size=\"14\">A   B   C   D</text></svg><figcaption>Cada caixa corresponde a uma atualização. Com os mesmos quatro exemplos, uma época contém quatro, duas ou uma atualização, conforme o tamanho do lote.</figcaption></figure>" +
                h("historico", "4. Interprete o histórico") +
                p("A perda de treinamento pode cair gradualmente e apresentar oscilações. A acurácia pode permanecer constante enquanto os escores melhoram. Um gráfico de perda por época usa uma avaliação de todo o conjunto em um mesmo estado de parâmetros; não devemos confundi-lo com uma média de perdas medidas em estados diferentes ao longo daquela época.") +
                h("laboratorio", "5. Laboratório: treine uma MLP") +
                p("Escolha tamanho do lote e η, e veja a inspeção do próximo lote. Avance nas quatro fases: forward, BCE média, gradiente médio e atualização. Depois use +1 época ou treinar continuamente. O painel de métricas sempre avalia todos os quatro exemplos nos parâmetros atuais.") + lab("training-cycle") +
                note("Importante", "Esse experimento mede apenas desempenho de treinamento em quatro exemplos. Não demonstra capacidade de generalização. O módulo IV abordará validação, teste e overfitting.") +
                deep("SGD, mini-batch e Adam", p("Descida do gradiente com lote completo usa todos os exemplos por atualização; SGD no sentido estrito utiliza um exemplo por atualização. Mini-batches combinam alguns exemplos. Momentum e Adam modificam a forma de usar os gradientes; Adam mantém estimativas móveis do primeiro e do segundo momentos dos gradientes. Nenhum desses métodos dispensa o cálculo de sensibilidades.")) +
                h("verificar", "6. Verifique sua compreensão") +
                quiz("l16q1", "Com quatro exemplos e lotes de tamanho 2, quantas atualizações em três épocas?", ["3", "6", "12"], 1, "Duas atualizações por época × três épocas.") +
                quiz("l16q2", "Quando calcular a média dos gradientes de um lote?", ["Após mudar os pesos para cada exemplo.", "Com todos os exemplos avaliados nos mesmos parâmetros anteriores.", "Somente depois de avaliar o teste."], 1, "O lote representa um único objetivo médio no mesmo ponto θ.") +
                quiz("l16q3", "Perda de treinamento menor garante desempenho melhor em dados não vistos?", ["Sim.", "Não; precisamos avaliar a generalização.", "Sim, se a acurácia de treino for 100%."], 1, "O desempenho fora dos dados de treino precisa ser avaliado separadamente.") +
                note("Você chegou ao fim do Módulo III", "Agora conhece o percurso completo: dados → predição → perda → gradientes → atualização. No próximo módulo, examine como avaliar e melhorar o treinamento, sem confundir ajuste aos dados com generalização.")
        }
    ];
    const co = window.COURSE_CONTENT["redes-neurais"];
    co.lessons = [...co.lessons.filter(l => l.id !== "aprendizado"), ...lessons];
    co.modules[2] = { title: "III. Como a rede aprende", ids: lessons.map(l => l.id), range: "10–16", state: "Completo", planned: [] };
    co.glossary.push(["BCE", "Entropia cruzada binária. Perda para comparar a probabilidade prevista com um alvo binário."], ["MSE", "Média dos erros quadráticos."], ["Derivada parcial", "Sensibilidade à alteração de uma variável enquanto as demais permanecem fixas."], ["Regra da cadeia", "Composição das derivadas locais ao longo de funções."], ["Lote", "Subconjunto de exemplos utilizado em uma atualização."], ["Iteração", "Uma atualização dos parâmetros."], ["Época", "Uma passagem completa pelo conjunto de treinamento."], ["Retropropagação", "Cálculo reverso de gradientes usando a regra da cadeia."], ["Otimizador", "Algoritmo que decide como atualizar os parâmetros a partir dos gradientes."]);
    co.glossary = co.glossary.filter((v, i, a) => a.findIndex(x => x[0] === v[0]) === i);
    window.COURSE_CATALOG.find(c => c.id === "redes-neurais").duration = "16 lições disponíveis";
})();
