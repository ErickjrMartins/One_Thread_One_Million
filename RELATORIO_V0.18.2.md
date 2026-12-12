# Fashion Factory v0.18.2 • Prompt 02/09

A base recuperável é o commit 39e8fcc da main. A fábrica e a loja mantêm as coordenadas originais. O mapa completo mede 6.144 × 1.153. As passagens ficam em x = 2.048 e 4.096, com travessia entre y = 870 e 1.050. A câmera acompanha a extensão disponível, mantendo o zoom.

## Compra e setores

Instale as cinco linhas e o caixa. Caminhe até o canto inferior direito da loja e permaneça no marcador. Cada parcela passa por Economy.post como areaPurchase. O valor parcial persiste no salvamento automático, ao ocultar ou sair da página. O desbloqueio salva a propriedade e a passagem, emite areaUnlocked uma vez e inicia a apresentação com confetes. Não há taxas periódicas.

![Marcador na loja](docs/v0182/porta.png)

O centro de produção avançada custa R$ 5.000. São quatro posições por setor para estampagem, calçados e bolsas e mochilas. O corredor azul termina na segunda compra.

![Produção avançada](docs/v0182/producao.png)

O centro comercial e distribuição custa R$ 8.000 após a primeira compra. As oito reservas cobrem embalagens, atendimento, contratos e expedição. A porta ao fundo tem pontos próprios de entrada, espera, serviço, retirada e saída.

![Distribuição](docs/v0182/comercial.png)

## Arte e validação

As referências fornecidas orientaram a paleta coral, as molduras douradas, as janelas e as faixas azul e verde. O Canvas desenha a arquitetura com formas, gradientes e sombras. Os sprites e sons existentes continuam em uso. As panorâmicas foram enquadradas para mostrar a sala inteira durante o teste.

- Os nove testes de node --test tests/architecture.test.cjs passaram. Cobrem bloqueios, pré-requisitos, parcelas, saldo insuficiente, recarga, dois eventos distintos, valor total de R$ 13.000, retorno, caminhos de NPCs, saves 17 e 18, recuperação de posição e produção.
- No Chromium, a simulação com todas as linhas, duas expansões e dois ajudantes produziu os cinco artigos. Três clientes aguardaram sem atendente e sem jogador no caixa. Com atendente, quatro vendas foram concluídas. Os R$ 150 acumulados na execução final entraram no saldo ao coletar.
- Tecla D, seta direita, roda, apresentação da câmera e joystick por toque emulado em 390 × 844 funcionaram. Inspeção visual das passagens e do encaixe do jogador no chão. Nenhum erro de console observado na simulação.
- Em 90 chamadas de draw no Chromium Linux em 1.440 × 810, mediana de 3,9 ms e percentil 95 de 6,9 ms. A medição cobre a chamada de desenho, sem medir a composição final da GPU.
- ZIP íntegro. O navegador bloqueou file:// por política do ambiente. O teste entregou somente JOGAR.html via HTTP local, bloqueou requisições auxiliares e iniciou uma partida offline alternando os sete idiomas.

## Pendências

Falta validar o atalho em Windows e o desempenho em Android físico. Não houve teste individual de cada acessório, anúncio ou pedido online nesta rodada. As reservas permanecem transitáveis e inativas. Máquinas novas, compradores empresariais, contratos, salários, aluguel e missões ficam para etapas posteriores. O Prompt 03/09 aguarda aprovação.
