# Fashion Factory v0.18.4 • Prompt 04/09

A versão recuperável é b4dd104, merge do PR #4. A distribuição comercial agora oferece quatro compras graduais que totalizam R$ 3.000. O acesso à produção avançada continua exigindo os 16 equipamentos originais. Ambas as áreas são propriedades definitivas.

![Marcador de compra do primeiro estoque](docs/v0184/compra.png)

## Embalagem

A máquina aceita uma caixa vazia e cinco unidades de um produto selecionado ou de produtos mistos. A entrada permanece registrada durante o ciclo. A máquina para com a saída cheia. O jogador pode sair, transportar outras mercadorias e voltar para retirar as caixas. O menu de melhorias controla capacidade dos dois estoques, saída da máquina e tempo de ciclo.

![Máquina processando uma caixa mista](docs/v0184/maquina.png)

A seta à direita entrega caixas lacradas. Cada caixa ocupa duas unidades de carga. O painel de expedição permite guardar ou retirar uma caixa específica. A confirmação de desempacotamento devolve os cinco produtos e a caixa vazia a uma bandeja persistente. O jogador pode retirá-los em várias viagens.

![Transporte misto junto à expedição](docs/v0184/expedicao.png)

## Balcão e assets

O balcão soma apenas o conteúdo armazenado. Na simulação, quatro caixas ocuparam quatro das seis posições e somaram R$ 620 estimados. O saldo permaneceu em R$ 14.500 depois das quatro instalações. Não há faturamento comercial nesta versão.

![Identificação e consulta de quatro caixas](docs/v0184/balcao.png)

[Consulta na tela móvel de 390 × 844](docs/v0184/mobile.png)

Os seis PNGs em assets/v0184 vieram do ZIP fornecido. São packing_machine, empty_box_rack, dispatch_rack, commercial_counter, empty_box e sealed_box. O desenho usa a base central e a ordenação por profundidade da cena. As capturas usam uma partida de teste com estoque preparado.

## Validação

- Os 20 testes de node --test tests/architecture.test.cjs passaram. São 15 testes anteriores e cinco novos para bloqueio comercial, pagamentos, reposição, transporte, receita, eventos, recarga, limites, melhorias e migração.
- O lote misto foi recarregado durante a produção e durante o transporte. A saída preservou o ID e os R$ 135 de conteúdo. A segunda tentativa de desempacotar o mesmo ID foi recusada. Os testes cobriram cargas de 3, 5, 8 e 11 espaços.
- No Chromium, a consulta funcionou em 1.250 × 820 e 390 × 844. Os quatro sentidos de transporte foram desenhados. O menu de melhorias e o painel foram exercitados nos sete idiomas sem chave ausente observada. Sem erros de console na simulação.
- A regressão verificou produção original, ajudantes, fila sem atendente, pagamento com atendente, coleta, zoom, tecla D, seta direita e joystick emulado. Em 90 chamadas de draw na cena de regressão, mediana de 4,5 ms e percentil 95 de 18 ms. A medição não inclui a composição final da GPU.
- O ZIP passou na verificação de integridade. O HTML extraído foi servido localmente com pedidos auxiliares bloqueados. Sem conexão após a entrega do documento, a máquina carregou com 471 px de largura nativa e o vídeo local concedeu 90 segundos de bônus. O prazo salvo após o término ficou em aproximadamente 44 segundos.

## Pendências

A abertura pelo atalho no Windows, o Android físico e anúncios reais continuam sem validação. A navegação de compradores empresariais e os postos de trabalho têm apenas pontos reservados. Contratos, VIP, novas contratações, salários, aluguel e missões continuam fora desta etapa. O Prompt 05/09 aguarda aprovação.
