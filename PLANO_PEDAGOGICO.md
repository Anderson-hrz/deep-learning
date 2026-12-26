# Plano pedagógico — Redes Neurais por Dentro

**Portal:** Aprender por Dentro  
**Trilha:** Redes Neurais por Dentro  
**Versão:** 1.0 — 26/12/2026  
**Estado:** documento mestre para desenvolvimento curricular; na versão 5, os capítulos 01–20 estão implementados. Há vinte aulas disponíveis, vinte laboratórios e 61 exercícios com feedback, além do projeto final com ficha exportável. A revisão visual em navegador real e a publicação permanecem pendentes.

---

## 1. Propósito e público

O curso ensina como redes neurais densamente conectadas (MLPs) representam funções, fazem predições e aprendem parâmetros. O público inicial é leigo ou iniciante em inteligência artificial, incluindo estudantes de graduação, profissionais de outras áreas e pessoas que desejam compreender a matemática por trás do funcionamento do modelo.

Não se exige programação prévia, álgebra linear formal nem cálculo diferencial. Pressupõe-se apenas aritmética básica. As ferramentas matemáticas são introduzidas quando necessárias, com explicações, exemplos e experimentos. A programação em Python é uma extensão de consolidação, não uma condição de acesso às aulas.

**Resultados esperados ao final:**

- Reconhecer a distinção entre dados, alvo, predição, parâmetros e hiperparâmetros.
- Calcular manualmente a saída de um neurônio e, depois, de uma pequena MLP.
- Interpretar a contribuição de pesos, vieses, ativações e camadas.
- Compreender por que não linearidades ampliam a classe de funções representáveis.
- Calcular perdas elementares e derivadas, entender gradientes e regra da cadeia.
- Executar uma etapa completa de forward, cálculo da perda, backpropagation e atualização dos parâmetros.
- Compreender épocas, lotes, avaliação, generalização e limites do treinamento.
- Treinar e inspecionar uma pequena rede em um laboratório interativo.

**Limites:** não desenvolver redes convolucionais, Transformers, redes recorrentes, provas de aproximação universal, cálculo tensorial avançado ou detalhes de infraestrutura de produção nesta trilha. CNN será outro card do portal. Conceitos como Jacobiana, momentum e Adam aparecem em aprofundamentos opcionais, sem exigir demonstrações extensas.

## 2. Filosofia de ensino

O diferencial é tornar as equações objetos exploráveis. Cada conceito deve seguir a sequência:

1. **Motivação:** um problema simples que justifica o conceito.
2. **Intuição:** o significado em linguagem acessível, sem analogias enganosas.
3. **Formalização:** uma definição e suas hipóteses.
4. **Leitura da notação:** cada variável, unidade, dimensão ou intervalo relevante é explicado.
5. **Exemplo numérico:** valores pequenos, verificáveis manualmente.
6. **Animação:** uma etapa matemática por quadro, com os operandos e resultados associados.
7. **Laboratório:** controles alteram entradas e parâmetros; resultados são efetivamente recalculados.
8. **Aprofundamento:** detalhes opcionais em bloco expansível.
9. **Verificação:** perguntas com feedback explicativo, incluindo uma aplicação a novos valores.
10. **Síntese:** o conceito essencial e a ligação com a próxima aula.

### Níveis de leitura

| Nível | Profundidade | Apresentação |
|---|---|---|
| Essencial | Intuição, significado e cálculo numérico | Sempre visível |
| Matemático | Definições, equações, dimensões e propriedades essenciais | Sempre visível, progressivo |
| Aprofundamento | Derivações adicionais, generalizações e observações técnicas | Expansível e opcional |

Não esconder toda a matemática em acordeões: a trilha essencial deve conter as equações indispensáveis. Os acordeões destinam-se às deduções adicionais. Não apresentar uma animação sem explicação nem uma equação sem interpretação.

### Linguagem e convenções

- Português do Brasil, com o termo inglês entre parênteses na primeira ocorrência.
- Evitar personificar a rede: ela ajusta parâmetros e calcula uma função; não «pensa» no sentido humano.
- Distinguir rigorosamente representação, otimização e generalização.
- Usar ponto decimal no código e vírgula decimal na interface PT-BR, sem perder precisão no cálculo interno.
- Definir a notação antes de usá-la. Arredondar apenas os resultados exibidos.
- Em exemplos didáticos, declarar se o modelo foi construído manualmente ou efetivamente treinado.

## 3. Convenção matemática global

Vetores são colunas. A notação dos índices de camadas usa parênteses, não potência.

| Símbolo | Significado e dimensão |
|---|---|
| $\mathcal D=\{(\mathbf x^{[s]},y^{[s]})\}_{s=1}^N$ | Conjunto de $N$ exemplos; colchetes identificam o exemplo |
| $\mathbf x\in\mathbb R^{n_0}$ | Entrada de um exemplo |
| $y$ | Alvo; escalar em regressão ou classificação binária, vetor one-hot quando indicado |
| $\hat y$ ou $\hat{\mathbf y}$ | Predição escalar ou vetorial |
| $\mathbf a^{(0)}=\mathbf x$ | Ativação inicial |
| $n_l$ | Número de neurônios na camada $l$ |
| $\mathbf W^{(l)}\in\mathbb R^{n_l\times n_{l-1}}$ | Matriz de pesos da camada; linha $j$ corresponde ao neurônio de destino $j$ |
| $w^{(l)}_{ji}$ | Peso da conexão da origem $i$ para o destino $j$ |
| $\mathbf b^{(l)}\in\mathbb R^{n_l}$ | Vetor de vieses |
| $\mathbf z^{(l)}\in\mathbb R^{n_l}$ | Pré-ativação (combinação afim) |
| $\mathbf a^{(l)}\in\mathbb R^{n_l}$ | Ativações |
| $\phi^{(l)}$ | Função de ativação; elemento a elemento salvo indicação, como softmax |
| $\boldsymbol\theta$ | Conjunto de parâmetros treináveis |
| $\mathcal L$ | Perda de um exemplo |
| $J(\boldsymbol\theta)$ | Objetivo médio sobre os exemplos de treinamento |
| $\eta>0$ | Taxa de aprendizado |
| $\boldsymbol\delta^{(l)}$ | Gradiente da perda em relação à pré-ativação da camada $l$ |
| $\odot$ | Produto elemento a elemento |
| $L$ | Número de camadas parametrizadas (não inclui a camada de entrada) |

Equações gerais:

$$
\mathbf z^{(l)}=\mathbf W^{(l)}\mathbf a^{(l-1)}+\mathbf b^{(l)},
\qquad
\mathbf a^{(l)}=\phi^{(l)}(\mathbf z^{(l)}),
\quad l=1,\ldots,L.
$$

$$
J(\boldsymbol\theta)=\frac1N\sum_{s=1}^N
\mathcal L(f_{\boldsymbol\theta}(\mathbf x^{[s]}),y^{[s]}).
$$

$$
\boldsymbol\theta\leftarrow\boldsymbol\theta-\eta\nabla_{\boldsymbol\theta}J.
$$

Em classificação binária, $\hat y=\sigma(z^{(L)})$; em regressão escalar pode-se utilizar identidade na saída. Em classificação multiclasse exclusiva, usa-se softmax vetorial e alvo one-hot.

## 4. Fio condutor: a mesma rede ao longo do curso

Preservar o exemplo numérico da edição-piloto. Primeiro estudar um dos neurônios isoladamente, depois introduzir a camada oculta e finalmente treinar a MLP 2 → 2 → 1.

$$
\mathbf x=\begin{bmatrix}1\\2\end{bmatrix},\quad
\mathbf W^{(1)}=
\begin{bmatrix}0.5&0.5\\-1&0.5\end{bmatrix},\quad
\mathbf b^{(1)}=\begin{bmatrix}0\\-0.5\end{bmatrix}.
$$

$$
\mathbf W^{(2)}=\begin{bmatrix}0.8&-0.4\end{bmatrix},
\qquad b^{(2)}=-0.2.
$$

Ativação oculta: ReLU. Ativação de saída: sigmoide. Alvo do exemplo no treinamento: $y=1$.

| Quantidade de referência | Valor |
|---|---:|
| $z_1^{(1)}$ | 1,5 |
| $z_2^{(1)}$ | −0,5 |
| $a_1^{(1)}$ | 1,5 |
| $a_2^{(1)}$ | 0 |
| $z^{(2)}$ | 1 |
| $\hat y$ | 0,7310585786 |
| BCE de um exemplo | 0,3132616875 |
| Quantidade de parâmetros | 9 |

Os valores são fixtures de regressão para testar as demonstrações e o código. O exemplo OR destina-se ao treinamento no laboratório (quatro exemplos); XOR é a demonstração principal da separabilidade. Para generalização, empregar conjuntos maiores, com divisão independente.

---

# PARTE I — Fundamentos

## Capítulo 1 — O que significa aprender com dados?

**Pré-requisitos:** aritmética. **Tempo sugerido:** 20–30 min.

**Objetivo:** distinguir uma regra fixa de um modelo cujos parâmetros são ajustados com exemplos.

### Conteúdo e sequência

1. Problema concreto: prever um valor ou classificar observações por dois atributos.
2. Atributos, exemplos, representação numérica e rótulos.
3. Aprendizado supervisionado: conjunto de exemplos $(\mathbf x,y)$.
4. Modelo $f_{\boldsymbol\theta}$, predição e comparação com o alvo.
5. Separação conceitual entre treinamento e inferência.
6. Panorama curto de regressão e classificação; aprendizado não supervisionado apenas como contexto.

**Matemática:** $\mathcal D=\{(\mathbf x^{[s]},y^{[s]})\}$ e $\hat y=f_{\boldsymbol\theta}(\mathbf x)$; ainda sem derivadas.

**Exemplo:** três objetos, com dois atributos numéricos e classes conhecidas. O aluno altera uma regra de decisão simples e observa seus acertos.

**Animação:** dados → representação → modelo → predição; durante treinamento, o alvo permite calcular um sinal de discrepância.

**Laboratório L01 — Aprender uma regra:** controles de limiar e atributos; tabela de exemplos, predições e acertos. Não afirmar que ajuste manual é um algoritmo de aprendizado: nomeá-lo como exploração.

**Exercícios:** identificar entradas e alvos; distinguir regressão de classificação; explicar por que a inferência não usa o alvo para calcular a predição.

**Aprofundamento:** parâmetros versus hiperparâmetros. **Referências:** Kneusel, cap. 4 e 9 (dados e representação); Google ML Crash Course, introdução e classificação.

## Capítulo 2 — Escalares, vetores, matrizes e tensores

**Pré-requisito:** cap. 1. **Tempo:** 35–45 min.

**Objetivo:** interpretar dimensões e executar as operações que aparecem em neurônios e camadas.

### Conteúdo e sequência

1. Escalar e vetor; índices e ordem dos componentes.
2. Matriz e dimensões; linhas e colunas.
3. Tensor como estrutura multidimensional, sem desenvolver álgebra tensorial.
4. Soma e produto elemento a elemento; distinguir do produto escalar.
5. Produto escalar e multiplicação matriz-vetor.
6. Transposição, compatibilidade dimensional e norma euclidiana como extensão.

**Matemática:** $\mathbf w^\top\mathbf x=\sum_i w_ix_i$; $(\mathbf W\mathbf x)_j=\sum_i W_{ji}x_i$; $\mathbf W\in\mathbb R^{m\times n}$, $\mathbf x\in\mathbb R^n$.

**Exemplo:** $\mathbf x=(1,2)^\top$, $\mathbf w=(0.5,0.5)^\top$; produto escalar igual a 1,5. Aplicar a matriz $\mathbf W^{(1)}$ do fio condutor e obter $(1.5,0)^\top$ antes de adicionar o viés.

**Animação:** colorir linha da matriz, componentes do vetor e produto correspondente; somar termos e mover resultado para o vetor de saída.

**Laboratório L02 — Álgebra visual:** edição de vetores e matrizes pequenas, seleção da operação, exibição de dimensões e de mensagens para dimensões incompatíveis.

**Exercícios:** somar vetores; calcular produto escalar; determinar dimensão do resultado de uma matriz 3 × 2 por vetor de dimensão 2.

**Aprofundamento:** norma $\|\mathbf x\|_2$ e distância. **Referência:** Kneusel, caps. 5–6 (apenas operações e noções relevantes).

## Capítulo 3 — Funções, gráficos e composição

**Pré-requisito:** cap. 2. **Tempo:** 30 min.

**Objetivo:** entender que um modelo é uma função parametrizada e que uma rede compõe funções.

### Conteúdo e sequência

1. Variável, entrada e saída de uma função.
2. Domínio, contradomínio e imagem, com exemplos.
3. Gráfico, inclinação e deslocamento.
4. Função afim versus função linear em sentido estrito.
5. Funções não lineares e composição.
6. Parâmetro que modifica a função versus entrada avaliada pela função.

**Matemática:** $f(x)=wx+b$; $g(f(x))=(g\circ f)(x)$.

**Exemplo:** $f(x)=2x+1$ e $g(t)=t^2$; para $x=2$, $g(f(2))=25$.

**Animação:** entrada percorre duas funções; gráfico e valor intermediário são sincronizados.

**Laboratório L03 — Editor de funções:** inclinação, intercepto, entrada móvel e composição de duas funções simples.

**Exercícios:** calcular $f(3)$, identificar efeito de um parâmetro e distinguir $g\circ f$ de $f\circ g$.

**Aprofundamento:** transformações afins em dimensão maior. **Referência:** Kneusel, caps. 5–7 (operações, inclinação); ESIEE, aula 2.

---

# PARTE II — Construindo uma rede neural

## Capítulo 4 — O neurônio artificial

**Pré-requisitos:** caps. 1–3. **Tempo:** 25 min. **Base:** primeiro capítulo-piloto.

**Objetivo:** compreender e calcular combinação afim, viés e saída de um neurônio.

**Sequência:** 1) atributos numéricos; 2) pesos; 3) viés; 4) soma ponderada; 5) ativação; 6) notação vetorial e dimensões; 7) parâmetros versus entrada.

**Equações:**

$$ z=\sum_{i=1}^{n}w_ix_i+b=\mathbf w^\top\mathbf x+b,\qquad a=\phi(z). $$

**Exemplo:** primeiro neurônio da rede-base; $z=1.5$, $a=\operatorname{ReLU}(z)=1.5$. Compare com o segundo neurônio, cujo $z=-0.5$ e cuja saída é zero.

**Animação:** entrada → multiplicação por pesos → soma → viés → aplicação da ativação. Destacar as conexões que participam do passo.

**Laboratório L04 — Neurônio:** reaproveitar o simulador existente; sliders de entradas, pesos e viés; selecionar ativação; exibir soma acumulada e resultado.

**Exercícios:** calcular um caso com peso negativo; variar somente o viés; distinguir $z$ de $a$.

**Aprofundamento:** por que $\mathbf w^\top\mathbf x+b$ é afim. **Referência:** Kneusel, cap. 9; Google, nós e camadas ocultas.

## Capítulo 5 — Funções de ativação

**Pré-requisitos:** caps. 3–4. **Tempo:** 30 min. **Base:** parte do segundo capítulo-piloto.

**Objetivo:** interpretar o comportamento das ativações, seus intervalos e sua finalidade.

**Sequência:** 1) identidade; 2) ReLU; 3) sigmoide; 4) tanh; 5) comparação de curvas e saturação; 6) escolha para camadas ocultas e saída. Adiar cálculo de derivadas para cap. 11.

$$
\operatorname{ReLU}(z)=\max(0,z),\quad
\sigma(z)=\frac{1}{1+e^{-z}},\quad
\tanh(z)=\frac{e^z-e^{-z}}{e^z+e^{-z}}.
$$

**Exemplo:** comparar saídas para $z=-2,0,2$ usando as três funções. Em particular, ReLU(−2)=0 e $\sigma(0)=0.5$.

**Animação:** mover $z$ no eixo horizontal e acompanhar a saída nos gráficos sincronizados.

**Laboratório L05 — Explorador de ativações:** reaproveitar simulador; curva, ponto móvel, tabela, comparação entre funções; marcar painel de derivada como recurso conectado ao cap. 11.

**Exercícios:** identificar funções que podem produzir valores negativos; calcular ReLU; interpretar por que sigmoide não produz exatamente 0 ou 1 para logit finito.

**Aprofundamento:** propriedades das ativações, suavidade e saturação. **Referências:** ESIEE, aula 2; Google, ativações; Kneusel, cap. 8 (derivadas de ativações como leitura posterior).

## Capítulo 6 — Limites dos modelos lineares e não linearidade

**Pré-requisitos:** caps. 3–5. **Tempo:** 35 min. **Base:** parte do segundo capítulo-piloto.

**Objetivo:** explicar por que nenhuma fronteira afim separa XOR e como a composição com ativações supera essa limitação.

**Sequência:** 1) plano de atributos; 2) fronteira $w_1x_1+w_2x_2+b=0$; 3) separação de AND/OR; 4) XOR; 5) composição de camadas afins; 6) solução construtiva não linear.

**Equações:** $\mathbf W_2(\mathbf W_1\mathbf x+\mathbf b_1)+\mathbf b_2=\mathbf W'\mathbf x+\mathbf b'$; com ReLU intermediária, a composição não precisa ser afim.

Para XOR em $\{0,1\}^2$, exemplo construído:

$$ h_1=\operatorname{ReLU}(x_1+x_2),\quad h_2=\operatorname{ReLU}(x_1+x_2-1),\quad s=h_1-2h_2-0.5. $$

Classificar por $s\ge 0$.

**Animação:** mover a reta e identificar pontos classificados incorretamente; combinar duas ativações, exibir as regiões de decisão resultantes.

**Laboratório L06 — Desafio XOR:** reaproveitar simulador; controles da reta e alternativa MLP construída; mostrar tabela dos quatro pontos. Separar explicitamente capacidade representacional de treinamento.

**Exercícios:** classificar AND e XOR; explicar a limitação de empilhar camadas sem não linearidade; verificar manualmente a solução nos quatro pontos.

**Aprofundamento:** para XOR, desigualdades das classes 0 e 1 são incompatíveis para um único escore afim com limiar fixo. Não exigir prova de aproximação universal. **Referências:** ESIEE, aula 2; Google, problemas não lineares.

## Capítulo 7 — Camadas e redes multicamadas

**Pré-requisitos:** caps. 2, 4–6. **Tempo:** 30 min.

**Objetivo:** compreender a estrutura de uma MLP e a dimensão de seus parâmetros.

**Sequência:** entrada; camada oculta; camada de saída; conexões densas; largura e profundidade; matriz de pesos; número de parâmetros.

$$
\mathbf z^{(l)}=\mathbf W^{(l)}\mathbf a^{(l-1)}+\mathbf b^{(l)},\qquad
P=\sum_{l=1}^{L}n_l(n_{l-1}+1).
$$

**Exemplo:** rede 2 → 2 → 1: $2(2+1)+1(2+1)=9$ parâmetros, seis na camada oculta e três na saída.

**Animação:** selecionar um neurônio e destacar a linha de W; adicionar neurônios e atualizar dimensões, conexões e contagem.

**Laboratório L07 — Construtor de arquitetura:** escolher 1–4 camadas parametrizadas e larguras pequenas; mostrar dimensões e parâmetros. Não confundir arquitetura com rede já treinada.

**Exercícios:** contar parâmetros de 3 → 4 → 2 (26); determinar dimensão de uma matriz; interpretar uma linha de pesos.

**Aprofundamento:** camada de entrada não possui parâmetros próprios; largura/profundidade não garantem melhor generalização. **Referência:** Kneusel, cap. 9; Google, camadas ocultas.

## Capítulo 8 — Propagação direta (forward pass)

**Pré-requisitos:** caps. 4–7. **Tempo:** 35–45 min. **Base:** terceiro capítulo-piloto.

**Objetivo:** acompanhar valores intermediários e executar manualmente a predição de uma MLP completa.

**Sequência:** 1) entrada; 2) combinação afim da camada oculta; 3) ativação; 4) combinação afim da saída; 5) ativação final; 6) inferência e dimensões.

**Equações:** usar a convenção global e a rede-base; $\hat y=\sigma(\mathbf W^{(2)}\operatorname{ReLU}(\mathbf W^{(1)}\mathbf x+\mathbf b^{(1)})+b^{(2)})$.

**Exemplo:** reproduzir a tabela de referência da seção 4, inclusive a predição 0,7310585786.

**Animação:** destacar cada neurônio, somas, vieses, ativações e vetores. Oferecer visão escalar e matricial da mesma operação.

**Laboratório L08 — Forward 2 → 2 → 1:** reaproveitar simulador existente; acrescentar inspeção por conexão, matriz e valor; alterar entradas, sem modificar parâmetros automaticamente.

**Exercícios:** calcular novo forward para $\mathbf x=(2,1)^\top$; prever o efeito de uma ReLU inativa; distinguir saída de um neurônio e saída da rede.

**Aprofundamento:** representação em lotes, exemplos como colunas; broadcasting do viés explicado. **Referência:** Kneusel, cap. 9 (redes tradicionais).

## Capítulo 9 — Saídas: regressão e classificação

**Pré-requisitos:** caps. 1, 5, 8. **Tempo:** 35 min.

**Objetivo:** escolher a interpretação da saída conforme o problema.

**Sequência:** 1) regressão e identidade; 2) classificação binária com sigmoide; 3) limiar de decisão; 4) multiclasse exclusiva, escores e softmax; 5) predição não é certeza; 6) diferença entre logit, escore probabilístico e classe.

$$
\hat y=\sigma(z),\quad \hat c=\mathbb 1[\hat y\ge\tau],\quad
\hat y_k=\frac{e^{z_k}}{\sum_{j=1}^{C}e^{z_j}}.
$$

Regressão: $\hat y=z$ quando a saída é identidade. Softmax: $\sum_k\hat y_k=1$, $\hat c=\arg\max_k\hat y_k$.

**Exemplo:** logits $(2,1,0)$; softmax aproximadamente $(0.6652,0.2447,0.0900)$. Compare com a sigmoide de logit 1 da rede-base.

**Animação:** transformar logits em exponenciais e normalizar; variar limiar binário sem alterar a probabilidade.

**Laboratório L09 — Interpretador de saídas:** três abas; logits manipuláveis, valores previstos e classe; softmax numericamente estável (subtrair maior logit).

**Exercícios:** escolher tipo de saída para três tarefas; identificar maior classe; calcular alteração de decisão ao mover limiar.

**Aprofundamento:** multiclasse exclusiva versus multilabel; calibração como conceito opcional. **Referências:** Google, classificação e redes neurais; Kneusel, cap. 9; caps. 2–4 como suporte probabilístico.

---

# PARTE III — Como a rede aprende

## Capítulo 10 — Funções de perda

**Pré-requisitos:** caps. 1, 8–9. **Tempo:** 35–40 min.

**Objetivo:** distinguir erro por exemplo, perda e objetivo médio, entendendo MSE e entropia cruzada.

**Sequência:** 1) alvo versus predição; 2) erro absoluto e quadrático; 3) MSE em regressão; 4) BCE em classificação binária; 5) entropia cruzada multiclasse; 6) média de perdas; 7) perda não é acurácia.

$$
\mathcal L_{\mathrm{quad}}=(\hat y-y)^2,\quad
J_{\mathrm{MSE}}=\frac1N\sum_s(\hat y^{[s]}-y^{[s]})^2.
$$

$$
\mathcal L_{\mathrm{BCE}}=-y\ln\hat y-(1-y)\ln(1-\hat y),
\qquad
\mathcal L_{\mathrm{CE}}=-\sum_{k=1}^C y_k\ln\hat y_k.
$$

**Exemplo:** alvo 1, predição da rede-base 0,7310585786, BCE 0,3132616875. Para alvo 0, mesma predição implica BCE 1,3132616875.

**Animação:** variar predição entre 0 e 1; perda muda continuamente mesmo quando a classe prevista permanece igual.

**Laboratório L10 — Comparador de perdas:** curva da perda para diferentes alvos e predições; tabela para média em um pequeno lote. BCE calculada a partir do logit de modo estável quando disponível; extremos tratados explicitamente.

**Exercícios:** calcular perda quadrática; identificar qual predição recebe maior BCE; explicar diferença entre uma perda e a métrica de acurácia.

**Aprofundamento:** logaritmo natural e interpretação probabilística; forma BCE estável $\max(z,0)-yz+\ln(1+e^{-|z|})$. **Referências:** Kneusel, caps. 2–4, 10; Google, regressão e classificação.

## Capítulo 11 — Derivadas: a medida de variação

**Pré-requisitos:** caps. 3, 5, 10. **Tempo:** 40 min.

**Objetivo:** compreender derivada como sensibilidade local e interpretar inclinação positiva, negativa ou nula.

**Sequência:** 1) diferença entre valores; 2) taxa média; 3) secante e tangente; 4) limite da taxa média; 5) regras elementares; 6) derivadas de identidade, quadrática, sigmoide e ReLU.

$$
f'(x)=\lim_{h\to0}\frac{f(x+h)-f(x)}{h},\qquad
\frac{d}{dx}x^2=2x,
\qquad \sigma'(z)=\sigma(z)(1-\sigma(z)).
$$

ReLU: derivada 0 para $z<0$ e 1 para $z>0$; não diferenciável em zero. Para nossos cálculos computacionais, usar a escolha 0 em zero, sem chamá-la derivada clássica. Tanh: $1-\tanh^2(z)$.

**Exemplo:** $f(x)=x^2$, $x=2$, $h=0.1$: taxa média 4,1; derivada 4.

**Animação:** reta secante aproxima tangente conforme $h$ diminui; mostrar diferença de valores e razão de diferenças.

**Laboratório L11 — Microscópio da derivada:** controlar $x$, $h$ e função; mostrar secante e derivada analítica, com alerta de cancelamento para passos muito pequenos e ponto não diferenciável.

**Exercícios:** determinar sinal da derivada; calcular a derivada de $(w-2)^2$; interpretar o canto da ReLU.

**Aprofundamento:** derivada de log/exp e regras de soma e produto. **Referência:** Kneusel, cap. 7 (inclinação, derivadas e regras), cap. 8 (ativações).

## Capítulo 12 — Derivadas parciais e gradiente

**Pré-requisito:** cap. 11. **Tempo:** 40 min.

**Objetivo:** distinguir derivada parcial de gradiente e entender direção de maior crescimento local.

**Sequência:** dois parâmetros; fixar um enquanto varia o outro; derivadas parciais; superfície e curvas de nível; vetor gradiente; direção de descida.

$$
J(w_1,w_2)=(w_1-2)^2+(w_2+1)^2,\qquad
\nabla J=\begin{bmatrix}2(w_1-2)\\2(w_2+1)\end{bmatrix}.
$$

**Exemplo:** no ponto $(0,1)$, gradiente $(-4,4)^\top$, negativo do gradiente $(4,-4)^\top$. Não afirmar que a direção garante uma redução para qualquer tamanho de passo.

**Animação:** corte da superfície primeiro em $w_1$, depois em $w_2$, formar gradiente e exibir direção oposta.

**Laboratório L12 — Superfície de perda:** contornos 2D como vista padrão; superfície 3D opcional; arrastar ponto e observar derivadas e gradiente.

**Exercícios:** calcular componentes; prever o sentido da alteração de cada parâmetro; identificar ponto estacionário.

**Aprofundamento:** produto escalar e derivada direcional; gradiente zero não assegura mínimo global. **Referência:** Kneusel, cap. 7 (parciais e visualização do gradiente).

## Capítulo 13 — Regra da cadeia e grafos computacionais

**Pré-requisitos:** caps. 8, 11–12. **Tempo:** 40 min.

**Objetivo:** calcular a derivada de uma composição e entender multiplicação e soma de contribuições em grafos com ramificações.

**Sequência:** composição; derivadas locais; regra da cadeia; grafo de operações; passagem direta; passagem reversa; acumulação de gradientes de caminhos distintos.

$$
\frac{d(g\circ f)}{dx}=g'(f(x))f'(x).
$$

**Exemplo:** $u=2x$, $v=u+1$, $s=v^2$; em $x=1$, $u=2,v=3,s=9$ e $ds/dx=2v\cdot1\cdot2=12$. Ramificação: $s=x^2+3x$ possui contribuição $2x+3$.

**Animação:** primeiro preencher os valores do grafo no forward; depois propagar derivadas locais da saída para a entrada, acumulando contribuições em bifurcações.

**Laboratório L13 — Grafo computacional:** selecionar grafo simples, alterar entrada, passo a passo forward/reverse; verificar derivada por diferenças finitas.

**Exercícios:** calcular uma cadeia curta; somar contribuições em duas ramificações; indicar quais valores intermediários são reutilizados.

**Aprofundamento:** regra da cadeia vetorial e Jacobiana, apenas dimensões e interpretação; não ensinar Hessianas como requisito. **Referências:** Kneusel, caps. 7–8 e 10 (grafos computacionais).

## Capítulo 14 — Descida do gradiente

**Pré-requisitos:** caps. 10–12. **Tempo:** 35–45 min.

**Objetivo:** entender atualização de parâmetros, taxa de aprendizado e comportamento iterativo.

**Sequência:** mínimo de uma função; gradiente; passo em direção oposta; tamanho do passo; trajetória; convergência, oscilação e divergência; caso 2D.

$$
\theta_{t+1}=\theta_t-\eta\,\frac{dJ}{d\theta}(\theta_t),\qquad
\boldsymbol\theta_{t+1}=\boldsymbol\theta_t-\eta\nabla J(\boldsymbol\theta_t).
$$

**Exemplo:** $J(w)=(w-2)^2$, $w=-1$, gradiente −6. Para $\eta=0.1$, novo $w=-0.4$. Com $\eta=1$ ocorre oscilação sem redução para essa função; com $\eta>1$, diverge fora do mínimo.

**Animação:** evidenciar gradiente, deslocamento, nova posição e nova perda; comparar trajetórias com taxas distintas.

**Laboratório L14 — Descida 1D e 2D:** reaproveitar o simulador de 1D, integrar vista por curvas de nível; controle de $\eta$, posição inicial, passos e histórico.

**Exercícios:** calcular duas iterações; identificar taxa inadequada; explicar por que não se garante mínimo global em redes reais.

**Aprofundamento:** momentum como ideia; atualização com gradiente médio de um lote será formalizada no cap. 16. **Referência:** Kneusel, cap. 11 (descida em uma e duas dimensões).

## Capítulo 15 — Retropropagação (backpropagation)

**Pré-requisitos:** caps. 8, 10–14. **Tempo:** 45–60 min, dividido em duas sessões se necessário.

**Objetivo:** computar todos os gradientes da MLP-base e distingui-los da atualização do otimizador.

**Sequência:** 1) forward; 2) perda; 3) derivadas da saída; 4) gradiente de pesos/vieses de saída; 5) derivadas da camada oculta; 6) gradiente de pesos/vieses ocultos; 7) verificação numérica; 8) atualização simultânea.

Para BCE com sigmoide:

$$
\delta^{(2)}=\hat y-y.
$$

$$
\frac{\partial\mathcal L}{\partial\mathbf W^{(2)}}=\delta^{(2)}(\mathbf a^{(1)})^\top,
\qquad
\frac{\partial\mathcal L}{\partial b^{(2)}}=\delta^{(2)}.
$$

$$
\boldsymbol\delta^{(1)}=(\mathbf W^{(2)\top}\delta^{(2)})\odot\operatorname{ReLU}'(\mathbf z^{(1)}),
$$

$$
\frac{\partial\mathcal L}{\partial\mathbf W^{(1)}}=\boldsymbol\delta^{(1)}\mathbf x^\top,
\qquad
\frac{\partial\mathcal L}{\partial\mathbf b^{(1)}}=\boldsymbol\delta^{(1)}.
$$

**Exemplo integral:** rede-base e $y=1$. Valores de referência (arredondados):
- $\delta^{(2)}=-0.2689414214$;
- $\nabla_{W^{(2)}}\mathcal L=(-0.4034121321,0)$;
- $\nabla_{b^{(2)}}\mathcal L=-0.2689414214$;
- $\boldsymbol\delta^{(1)}=(-0.2151531371,0)^\top$;
- $\nabla_{W^{(1)}}\mathcal L=\begin{bmatrix}-0.2151531371&-0.4303062742\\0&0\end{bmatrix}$;
- $\nabla_{b^{(1)}}\mathcal L=(-0.2151531371,0)^\top$.

Com $\eta=0.1$, atualizar todos os parâmetros usando os gradientes do mesmo estado anterior. Por exemplo, $w^{(2)}_{11}\leftarrow0.8403412132$. Refazer forward e comparar as perdas; para este passo a perda recalculada é aproximadamente 0,2642359864.

**Animação:** sincronizar grafo e painel matemático, usar uma cor para forward, outra para gradientes e uma terceira para parâmetros modificados. Mostrar a ReLU inativa bloqueando gradiente para a camada oculta correspondente.

**Laboratório L15 — Mesa de retropropagação:** adaptar simulador existente; clicando em cada conexão, exibir derivada local, contribuições, gradiente total, valor antigo, valor atualizado e dimensão. Não atualizar pesos durante a passagem reversa.

**Exercícios:** obter $\delta^{(2)}$; calcular o gradiente de um peso oculto; justificar gradiente zero no segundo neurônio; calcular um novo peso.

**Aprofundamento:** recursão para $L$ camadas e produto externo; inspeção por diferenças finitas longe dos pontos de não diferenciabilidade. **Referência:** Kneusel, cap. 10, apoiado pelos caps. 7–8.

## Capítulo 16 — O ciclo completo de treinamento

**Pré-requisitos:** caps. 10, 14–15. **Tempo:** 45 min.

**Objetivo:** entender como uma coleção de exemplos é utilizada para produzir várias atualizações.

**Sequência:** inicialização; forward; perda média; backpropagation de um lote; atualização; iteração; época; batch, mini-batch e exemplo único; histórico de aprendizado; parada.

$$
J_B(\boldsymbol\theta)=\frac1{|B|}\sum_{s\in B}\mathcal L^{[s]},\qquad
\boldsymbol\theta\leftarrow\boldsymbol\theta-\eta\nabla J_B.
$$

Para lote completo, $B=\{1,\ldots,N\}$. Em mini-batches, uma época corresponde a uma passagem pelo conjunto de treinamento; há várias atualizações por época.

**Exemplo:** OR com quatro padrões $(0,0),(0,1),(1,0),(1,1)$ e alvos 0,1,1,1. Com lote completo, uma época tem uma atualização. Com lote de tamanho 2, são duas atualizações por época.

**Animação:** selecionar lote → executar forward para exemplos → calcular perdas → calcular e agregar gradientes → atualizar → próxima iteração/época.

**Laboratório L16 — Treine uma MLP:** reaproveitar laboratório OR; exibir dados, semente (se houver inicialização aleatória), perda média recalculada, época, iterações e acurácia de treinamento. Acrescentar seleção de lote e inspecionar gradiente agregado.

**Exercícios:** contar atualizações em três épocas; distinguir época e iteração; explicar por que perda menor em treino não prova generalização.

**Aprofundamento:** SGD, momentum e Adam em nível conceitual; Adam apenas com equações opcionais após SGD. **Referência:** Kneusel, caps. 10–11.

---

# PARTE IV — Consolidando o aprendizado

## Capítulo 17 — Treinamento, validação e teste

**Pré-requisitos:** caps. 1, 9, 16. **Tempo:** 30–40 min.

**Objetivo:** separar dados destinados a aprender parâmetros, selecionar configurações e estimar desempenho final.

**Sequência:** divisão de dados; validação; teste independente; métricas; vazamento de informação; estratificação e agrupamento quando necessário.

**Matemática:** $\operatorname{Acc}=\frac1N\sum_s\mathbb1[\hat c^{[s]}=c^{[s]}]$; MAE e MSE em regressão; matriz de confusão simples.

**Exemplo:** conjunto sintético com 150 exemplos e divisão 90/30/30 (números didáticos, não regra universal). Selecionar configuração pela validação e avaliar teste apenas após congelar escolhas.

**Animação:** distribuir exemplos em grupos; mostrar fluxo treino → validação → seleção → teste; destacar vazamento se a seleção consultar o teste.

**Laboratório L17 — Organizador de dados:** gerar pontos com seed, separar conjuntos, indicar contagens por classe, treinar sem consultar teste; exibir métricas separadamente.

**Exercícios:** identificar uma situação de vazamento; calcular acurácia; explicar por que não escolher hiperparâmetros usando teste.

**Aprofundamento:** pacientes/grupos, validação cruzada e padronização aprendida apenas no treino; não aprofundar inferência estatística. **Referências:** Kneusel, cap. 10 (treino e teste); Google, conjuntos de dados e generalização.

## Capítulo 18 — Generalização, underfitting e overfitting

**Pré-requisito:** cap. 17. **Tempo:** 40 min.

**Objetivo:** interpretar diferenças entre curvas de treino e validação e reconhecer limitações de modelos simples ou excessivamente flexíveis.

**Sequência:** erros de treino e validação; capacidade de representação; underfitting; overfitting; ruído; tamanho dos dados; parada antecipada; regularização conceitual.

$$
J_{\mathrm{reg}}=J+\lambda\|\mathbf w\|_2^2,\qquad \lambda\ge0,
$$

onde $\mathbf w$ reúne pesos penalizados; definir explicitamente quais parâmetros entram na penalidade.

**Exemplo:** comparar redes menores e maiores em um conjunto ruidoso de pontos, com divisões fixas. Não prometer que aumentar a rede sempre causa overfitting.

**Animação:** curvas de perda evoluem simultaneamente à fronteira de decisão; sinalizar época de menor perda de validação.

**Laboratório L18 — Generalização visual:** controles de capacidade, ruído e número de exemplos; mostrar treino e validação separadamente. Usar checkpoint de menor perda de validação; teste só após seleção.

**Exercícios:** diagnosticar curvas; explicar limite da interpretação sem validação independente; escolher checkpoint com base em validação.

**Aprofundamento:** regularização L2 e early stopping. **Referência:** Google, generalização e overfitting; Kneusel, cap. 10 como apoio prático.

## Capítulo 19 — Inicialização, hiperparâmetros e capacidade

**Pré-requisitos:** caps. 7, 14, 16–18. **Tempo:** 35–45 min.

**Objetivo:** distinguir decisões externas do aprendizado e entender comparações experimentais justas.

**Sequência:** parâmetros vs. hiperparâmetros; largura, profundidade, taxa, tamanho de lote, épocas; inicialização; simetria; sementes; comparação controlada; saturação e gradientes pequenos.

**Matemática:** contagem de parâmetros, atualização pelo gradiente e estatísticas simples (média e dispersão dos resultados em seeds diferentes).

**Exemplo:** manter mesma divisão e arquitetura; testar $\eta=0.01,0.1,1$ com inicialização e orçamento idênticos; comparar trajetórias e validação.

**Animação:** mostrar duas redes com inicializações iguais em neurônios ocultos e situação em que gradientes iguais preservam essa simetria; depois mostrar valores iniciais distintos.

**Laboratório L19 — Comparador de configurações:** duas execuções lado a lado, mesmos dados e orçamento, parâmetros editáveis; seeds reproduzíveis e tabelas. Não afirmar que uma configuração é universalmente superior.

**Exercícios:** classificar peso ou taxa como parâmetro/hiperparâmetro; propor experimento mudando uma variável; interpretar resultados entre seeds.

**Aprofundamento:** inicializações Glorot/He, gradientes que desaparecem ou explodem. **Referências:** Kneusel, caps. 10–11; Google, treinamento de redes.

## Capítulo 20 — Projeto final: construa, treine e explique uma rede neural

**Pré-requisitos:** caps. 1–19. **Tempo:** 60–90 min, em etapas.

**Objetivo:** reunir todos os conceitos em uma MLP inspecionável, demonstrando compreensão e não somente acurácia.

**Sequência:** escolher tarefa; representar dados; definir arquitetura; escolher saída e perda; inicializar; conferir forward de um exemplo; conferir gradiente; treinar; escolher configuração pela validação; avaliar teste; explicar resultados e limitações.

**Matemática:** equações gerais da seção 3; perda adequada à tarefa; backpropagation e atualização. Recapitular dimensões e número de parâmetros.

**Exemplo:** pontos sintéticos em duas dimensões — linear, XOR generalizado em quadrantes ou círculos concêntricos — em três tarefas de classificação distintas. OR com quatro pontos é opção de depuração dos cálculos, não de generalização.

**Animação:** conectar toda a sequência em um painel integrador, mantendo possibilidade de pausar, inspecionar um exemplo e retomar.

**Laboratório L20 — Playground de redes:** dataset, seed, camadas, neurônios, ReLU/tanh, taxa, batch, controle por época, dataset e métricas, fronteira de decisão, inspeção de parâmetros/ativação/gradiente de um exemplo. Primeira versão pode limitar arquiteturas a poucas camadas densas e saída binária; regressão e multiclasse entram em laboratórios próprios dos capítulos anteriores, ou como evolução do playground.

**Exercício final:** entregar uma breve ficha de experimento com arquitetura, parâmetro escolhido, predição manual verificada, perda, conjunto avaliado, limitações e hipóteses explicativas.

**Aprofundamento opcional:** implementação da MLP do zero em Python/NumPy com o mesmo exemplo numérico; depois, correspondência com PyTorch, sem trocar a convenção de notação. **Referências:** Kneusel, caps. 9–11; Google e ESIEE como material complementar.

---

## 5. Evolução do protótipo existente sem perder o conteúdo

A edição-piloto contém quatro páginas com conteúdo já aprovado e sete simuladores. Reaproveitar textos, layout, controles e testes; dividir as páginas compostas da edição-piloto em capítulos mais específicos conforme o novo mapa curricular.

| Aula piloto | Destino curricular |
|---|---|
| O neurônio artificial | Cap. 4 |
| Ativação e não linearidade | Caps. 5 e 6 |
| Camadas e propagação direta | Caps. 7 e 8; saídas ampliadas no cap. 9 |
| Como a rede aprende | Caps. 10–16; introduções existentes de derivadas, gradiente e cadeia serão ampliadas |

| Laboratório piloto | Reutilizar em |
|---|---|
| Neurônio | L04 |
| Ativações | L05 e apoio no cap. 11 |
| XOR | L06 |
| Forward pass | L08 |
| Descida do gradiente 1D | L14 |
| Backpropagation | L15 |
| Treinamento OR | L16 |

Não apresentar os capítulos planejados como finalizados. Manter links antigos funcionalmente redirecionados ou documentar a migração. Preservar progresso existente sempre que viável; quando uma aula for dividida, não marcar automaticamente seus novos capítulos como concluídos.

## 6. Padrão de implementação dos laboratórios

### 6.1. Componentes

Cada laboratório deve fornecer:

- Título e instruções breves: o que mudar e o que observar.
- Área central de visualização (Canvas, diagrama, gráfico ou tabela).
- Controles de entradas, parâmetros ou hiperparâmetros pertinentes.
- Seleção de exemplo e botão de reiniciar.
- Área matemática com símbolos e valores substituídos.
- Estado atual e resultados; unidades/dimensões quando aplicável.
- Explicação da etapa atual e feedback de erro de entrada.

Nas animações por etapas: **reproduzir, pausar, anterior, próximo, reiniciar, velocidade**, indicação $t/T$ e visualização estática acessível. Play não deve iniciar sozinho. Alterações de controles devem ter regra evidente: reiniciar, recalcular ou manter estado, sem inconsistência. Desabilitar controles incompatíveis durante uma execução.

### 6.2. Convenção visual e rigor

| Elemento | Convenção proposta |
|---|---|
| Dados e fluxo direto | Azul |
| Ativações | Verde |
| Perda e gradientes reversos | Laranja |
| Predição | Roxo ou cor de destaque consistente |
| Pesos atualizados | Sinal visual específico e valor antes/depois |
| Parâmetro inativo/etapa futura | Cinza e indicação textual |

Cor não é o único meio de diferenciação: utilizar também direção, rótulo, espessura e texto. Cuidar do contraste nos dois temas, foco por teclado, descrição alternativa dos gráficos, tabelas de valores e preferência por movimento reduzido.

### 6.3. Critérios de correção

1. Separar funções matemáticas puras da interface gráfica; compartilhá-las entre simuladores que representam a mesma operação.
2. Fórmulas em texto devem corresponder exatamente à implementação e aos números exibidos.
3. Reusar a rede 2 → 2 → 1 da seção 4 e testá-la antes de cada versão.
4. Verificar os nove gradientes com diferenças finitas centrais em pontos diferenciáveis. Não exigir concordância no ponto não diferenciável de ReLU.
5. Testar dimensões de matrizes e casos limites: entradas negativas, zero, viés, logit grande, saída quase zero/um, taxa inadequada.
6. Utilizar computação estável: sigmoide em ramos, log-sum-exp/softmax deslocada, BCE via logits. Evitar NaN e esconder mensagens de erro.
7. Mostrar métricas de treinamento como tal; em experimentos de avaliação, separar dados e evitar vazamento.
8. Usar geração pseudoaleatória reproduzível com seed selecionável quando houver aleatoriedade. Resultados numéricos são dependentes dos dados/configurações.
9. Testar pausa, retomada, reinício, velocidades, avanço/retorno; cancelar todos os timers ao mudar de aula.
10. Testar navegadores atuais e uso por teclado, tela estreita e tema escuro. Ausência de navegador de teste deve ser reportada, não presumida como aprovação visual.

### 6.4. Exercícios

Cada capítulo terá de três a cinco atividades: uma pergunta conceitual, uma aplicação numérica e uma tarefa de interpretação de laboratório. Feedback deve explicar a razão da resposta, não apenas acertou/errou. Alguns exercícios podem ter entradas numéricas com tolerância definida, outros múltipla escolha. Nunca usar alteração de parâmetros para esconder a resposta quando a conta deveria ser visível.

## 7. Arquitetura do portal e evolução técnica

Manter a solução estática aprovada: HTML, CSS, JavaScript e MathML nativo, sem dependência obrigatória de servidor, autenticação ou framework. O conteúdo matemático interno pode ser autorado em LaTeX e convertido a MathML durante desenvolvimento, mas a conversão não é requisito do protótipo. Uma migração futura para VitePress ou outro gerador estático dependerá de vantagem comprovada; preservar a prévia offline.

Estrutura proposta:

```text
index.html
.nojekyll
README.md
PLANO_PEDAGOGICO.md
assets/
  catalog.js
  styles.css
  app.js
  labs.js
courses/
  redes-neurais/
    content.js             # índice e configuração do curso
    chapters/              # expansão modular (opcional após migração)
      01-aprender-com-dados.js
      02-algebra-linear.js
      ...
      20-projeto-final.js
tests/
  test-model.cjs
```

- Catálogo principal contém **um card ativo neste momento**: Redes Neurais por Dentro.
- Cada curso terá identificador estável, título, descrição, referências, índice de módulos e capítulos, status e laboratórios.
- Um novo curso é registrado no catálogo sem reescrever o portal. CNN fica fora da trilha atual.
- Cada capítulo tem URL própria via hash, identificador estável e ligação com pré-requisitos, objetivos, exemplos e laboratório.
- O menu lateral do curso agrupa capítulos nos quatro módulos; o sumário interno aponta para seções. Busca inclui títulos, conceitos e glossário.
- Progresso salvo no armazenamento local, com namespace por curso/chapter; sem conta nem sincronização entre dispositivos na versão inicial.
- Tema claro por padrão, tema escuro opcional, layout responsivo.
- O GitHub Pages receberá o projeto estático completo, inclusive .nojekyll. Não publicar automaticamente sem repositório e configuração autorizados.

## 8. Cronograma de desenvolvimento por entregáveis

| Etapa | Escopo | Critério de conclusão |
|---|---|---|
| A | Módulo I (1–3) | Três aulas completas, L01–L03, navegação por módulo, revisão de notação |
| B | Módulo II (4–9) | Migração das três primeiras aulas-piloto, L04–L09, continuidade da rede-base |
| C | Módulo III inicial (10–14) | Perdas, derivadas e otimização; L10–L14 e cálculos verificados |
| D | Módulo III final (15–16) | Backpropagation completa e treino, L15–L16, testes numéricos |
| E | Módulo IV (17–20) | Avaliação, generalização, comparação e playground, L17–L20 |
| F | Publicação e homologação | Navegação, testes, acessibilidade, documentação e GitHub Pages |

Cada entrega inclui o código-fonte atualizado, prévia navegável, checklist pedagógico e resultados dos testes. Para não dispersar o trabalho, o passo imediato após a aprovação deste plano será desenvolver os capítulos 1–3 e organizar a navegação em módulos, usando os capítulos piloto como referência. Os capítulos restantes aparecem como planejados até concluídos.

## 9. Checklist de aprovação de capítulo

- [ ] As metas são mensuráveis e o conteúdo responde à motivação inicial.
- [ ] Cada nova notação é introduzida e respeita a convenção global.
- [ ] Cada equação importante possui interpretação e exemplo.
- [ ] O exemplo numérico foi verificado independentemente.
- [ ] O laboratório calcula de verdade e permite reproduzir o exemplo.
- [ ] A animação possui etapas significativas e controla valores de forma coerente.
- [ ] O exercício verifica compreensão, com feedback adequado.
- [ ] Há aprofundamento opcional, sem tornar o percurso básico pesado.
- [ ] Não há confusão entre inferência, treinamento e teste.
- [ ] A apresentação funciona em tela pequena, temas claro/escuro e navegação por teclado.
- [ ] O capítulo informa referências e deixa explícito o que é construção própria.
- [ ] O capítulo está integrado ao catálogo, ao sumário e ao progresso.

## 10. Referências orientadoras

1. KNEUSEL, Ronald T. *Math for Deep Learning: What You Need to Know to Understand Neural Networks*. No Starch Press, copyright 2022 conforme a edição anexada (o nome do arquivo contém 2021). Caps. 4–11, especialmente 5, 7, 8, 9, 10 e 11. Usar como referência de sequência e aprofundamento matemático, com exemplos e explicações originais no portal.
2. Google for Developers. *Machine Learning Crash Course — Neural Networks*. https://developers.google.com/machine-learning/crash-course/neural-networks — inspiração para motivação, conceitos progressivos, exercícios e integração com outras seções do curso.
3. ESIEE. *Deep Learning with PyTorch — Lesson 2: Neural Networks*. https://perso.esiee.fr/~chierchg/deep-learning/concepts/lesson-2.html — inspiração para a organização de aulas, a interpretação geométrica e o contraste de capacidade representacional entre modelos afins e não lineares.

As fontes são referências, não modelos a copiar literalmente. Os textos, figuras, exemplos, simuladores e identidade visual devem ser autorais. As referências acima foram consultadas na etapa de concepção; o índice do livro anexado foi novamente conferido na preparação deste plano.
