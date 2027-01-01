(function () {
  "use strict";
  window.COURSE_CATALOG = window.COURSE_CATALOG || [];
  if (!window.COURSE_CATALOG.some(c => c.id === "mnist-cnn")) {
    window.COURSE_CATALOG.push({
      id: "mnist-cnn",
      title: "MNIST por Dentro",
      category: "Visão Computacional",
      level: "Intermediário",
      duration: "Projeto interativo · 6 etapas",
      artwork: "mnist-cnn",
      href: "courses/mnist-cnn/index.html",
      summary: "Desenhe dígitos e acompanhe uma CNN real treinada em MNIST: pré-processamento 28×28, forward pass, contas célula por célula, evolução dos filtros e matriz de confusão."
    });
  }
})();
