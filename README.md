# Aprender por Dentro — versão 5 (trilha completa: 20 capítulos)

Portal didático estático, em português, extensível por catálogo de cursos. O primeiro curso é **Redes Neurais por Dentro**, voltado à compreensão intuitiva e matemática de MLPs.

## Experimentar

Extraia todos os arquivos. Abra `index.html` em um navegador moderno (Chrome, Edge, Firefox ou Safari recente). Não exige instalação, servidor, API, login, Python ou Node.js. As fórmulas usam MathML nativo; as simulações e os gráficos usam JavaScript e Canvas. Não há dependências externas nem chamadas à rede durante o uso do curso. Links bibliográficos abrem fontes externas apenas se clicados.

Para testar em um servidor local:
```bash
python -m http.server 8000
```
Abra http://localhost:8000.

## Publicar no GitHub Pages

1. Crie um repositório para o portal. Copie **o conteúdo desta pasta**, não apenas o index, para a raiz da branch `main`. Inclua o arquivo oculto `.nojekyll`.
2. Commit e push.
3. No GitHub, abra **Settings → Pages**. Em **Build and deployment / Source**, selecione **Deploy from a branch**.
4. Selecione `main` e `/(root)`. Salve e aguarde a publicação.
5. Abra a URL que o GitHub indicar.

A navegação utiliza fragmentos de URL (hash), portanto funciona também em repositórios de projeto e não precisa de redirecionamento do servidor. Não foi feita publicação automaticamente. Consulte: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Estrutura

```
index.html                        Interface inicial e cabeçalho comum
.nojekyll                         Publicação dos arquivos estáticos como estão
assets/
  catalog.js                       Registro de cards de todos os cursos
  styles.css                       Tema, layout e responsividade
  app.js                           Roteamento, menus, busca e progresso local
  labs.js                          Simuladores e cálculos dos módulos I e II
  labs-aprendizado.js              Simuladores e cálculos do módulo III
  labs-consolidacao.js             MLP densa treinável e experimentos do módulo IV
courses/
  redes-neurais/
    content.js                     Aulas-piloto, glossário e referências
    chapters/
      fundamentos.js                Três aulas de fundamentos e mapa curricular
      arquitetura.js                Seis capítulos de arquitetura e propagação
      aprendizado.js                Sete capítulos de perda e treinamento
      consolidacao.js               Quatro capítulos de avaliação e projeto final
PLANO_PEDAGOGICO.md               Documento mestre dos 20 capítulos
README.md
```

## Adicionar cursos e cards

1. Adicione um objeto a `window.COURSE_CATALOG` em `assets/catalog.js` com id, title, category, summary, artwork, level, duration e tags.
2. Crie `courses/<id>/content.js`. Registre o curso em `window.COURSE_CONTENT["<id>"]`, seguindo a estrutura do curso inicial (id único por aula, title, time, subtitle, goals, body HTML, glossary, references, modules e os opcionais courseGoals e overviewText).
3. Inclua o novo script no `index.html` depois de catalog.js e antes de app.js.
4. Acrescente novos laboratórios e ilustrações conforme necessário; mantenha ids únicos.
5. Se quiser um visual distinto para a capa, amplie a função de arte do portal.

O catálogo, a visão geral, links de aulas, busca e progresso são derivados dos dados do curso. Não é necessário reescrever a página principal para acrescentar outro card.

## Escopo desta edição

- Módulo I completo: aprendendo com dados, álgebra linear e funções/composição. Cada aula possui três exercícios com feedback.
- Módulo II completo: neurônio artificial, funções de ativação, limitações dos modelos lineares, camadas e parâmetros, propagação direta e interpretação de saídas. Cada capítulo possui três exercícios com feedback.
- Módulo III completo: perdas, derivadas, derivadas parciais e gradiente, regra da cadeia, descida do gradiente, retropropagação e ciclo de treinamento. São 22 exercícios com feedback neste módulo, totalizando 49 nos três primeiros módulos.
- Módulo IV completo: divisão de dados, generalização, hiperparâmetros e projeto final. Quatro laboratórios com MLP treinável, seleção do checkpoint pela validação, teste reservado, sementes reproduzíveis e ficha JSON exportável. Total do curso: 61 exercícios com feedback.
- Vinte laboratórios, um por capítulo. A antiga página-piloto de aprendizado foi substituída pelos sete capítulos, com endereço legado redirecionado para o primeiro. Uma conclusão registrada para a antiga aula-piloto não marca automaticamente os novos capítulos.
- Navegação organizada em quatro módulos e 20 capítulos disponíveis. O progresso considera as vinte aulas.
- Navegação lateral, tema claro/escuro, sumário, busca (Ctrl+K), glossário, referências e verificação de compreensão.
- Progresso e tema guardados no navegador quando armazenamento local está disponível. Não há contas ou sincronização entre dispositivos.
- O plano de expansão não é apresentado como aulas prontas; CNN ficará para um curso posterior.

## Decisões matemáticas

Vetores-coluna; W tem uma linha por neurônio de destino. A MLP ilustrativa é 2→2→1, ReLU na camada oculta e sigmoide na saída. Sua perda supervisionada é BCE; é avaliada de maneira numericamente estável a partir do logit. A função de derivada de ReLU adota zero em z=0 para fins computacionais. Treinamento OR com lotes 1, 2 ou 4, ordem fixa e inicialização determinística; acurácia exibida é apenas de treinamento. A média dos gradientes é calculada no mesmo estado de parâmetros antes de cada atualização. O gradiente por diferenças finitas sinaliza possíveis pontos de não diferenciabilidade da ReLU. As soluções de AND, OR e XOR são construídas explicitamente e não pretendem reproduzir um treinamento. A softmax utiliza a subtração do maior logit antes das exponenciais. O laboratório de arquitetura conta os parâmetros de uma rede densa, não realiza treinamento. No primeiro laboratório, o ajuste de um limiar usa busca exaustiva em 21 candidatos e maximiza acertos nos seis exemplos apresentados, sem avaliar generalização. No segundo, a multiplicação de matriz-vetor verifica a compatibilidade dimensional. No terceiro, as curvas e os valores são recalculados a partir das funções escolhidas.

Nos laboratórios finais, os dados sintéticos possuem divisão estratificada e reproduzível 90/30/30; subconjuntos de treino mantêm validação e teste fixos. Ruído de rótulos é aplicado exclusivamente ao treino, com número arredondado de inversões. A MLP genérica aceita nenhuma, uma ou duas camadas ocultas e usa BCE estável com saída sigmoide. Todos os gradientes são calculados a partir de cada lote no mesmo estado anterior; L2 opcional penaliza todos os pesos e exclui vieses. A inicialização automática usa Glorot uniforme para tanh e saída e He uniforme para camadas ReLU. O treino registra BCE sem a penalidade, escolhe o menor valor de validação (empates: primeira ocorrência) e mantém o teste oculto até congelar o checkpoint. Um aviso local sinaliza sementes de teste já reveladas. A avaliação em dados sintéticos não estabelece generalização para dados reais.

A versão inicial deliberadamente usa HTML, CSS, JavaScript e MathML nativo em vez de VitePress/KaTeX para permitir funcionamento offline e publicação sem build. É possível migrar o conteúdo e os componentes a VitePress no futuro, caso o portal cresça.

## Verificação técnica

```bash
node tests/test-model.cjs
node tests/test-labs-smoke.cjs
```

O teste verifica a predição e perda de referência, os nove gradientes dos parâmetros por diferenças finitas centrais, a capacidade de reduzir a perda no laboratório OR e a presença das vinte aulas e vinte simuladores, além dos cálculos dos quatro módulos, da contagem de parâmetros, das soluções AND/OR/XOR, da invariância da softmax a deslocamentos, das perdas, derivadas, gradientes, cadeia, trajetórias, agregação por lote, divisão estratificada, gradientes da MLP genérica e seleção isolada pelo conjunto de validação. O segundo teste usa versões simuladas de DOM/Canvas para verificar a montagem e as ações dos quatro novos laboratórios (passo, congelar, revelar teste e reiniciar, além da inspeção em duas camadas), sem renderizar gráficos. Todos os scripts podem ser validados com `node --check`. Os testes numéricos e sintáticos passam nesta versão. A inspeção visual em navegador real não foi executada no ambiente de desenvolvimento, que não possui um binário funcional de Chromium; ainda é necessário testar o uso visual em navegador real. A publicação não foi realizada.

## Continuidade

A primeira trilha está curricularmente completa. O próximo passo é a revisão pedagógica e visual em navegador, seguida da publicação no GitHub Pages. A CNN permanece prevista como curso futuro do catálogo; não foi incluída nessa expansão.
