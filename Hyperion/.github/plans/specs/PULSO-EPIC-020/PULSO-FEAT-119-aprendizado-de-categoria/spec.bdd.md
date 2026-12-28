# language: pt
Funcionalidade: Aprendizado de categoria (RF-159)

  Cenário: Correção no preview da importação
    Dado que troquei a categoria sugerida de "PIX Enviado João Silva" para Moradia
    Quando importar outro extrato com "PIX João Silva"
    Então a categoria sugerida é Moradia e a linha é marcada como "Aprendida"

  Cenário: Correção em um lançamento já salvo
    Quando edito a categoria de um lançamento
    Então a mesma escolha vale para descrições equivalentes

  Cenário: Prioridade
    Então a regra aprendida vence a palavra-chave, que vence o histórico

  Cenário: Voltar para Outros
    Quando escolho "Outros" para uma descrição já aprendida
    Então a regra é apagada

  Cenário: Descrição genérica
    Dado uma descrição sem nada que a identifique, como "PIX 000123"
    Então nada é aprendido
