# Prompt 01/12 — Fashion Factory v0.18.1

## Base

A branch parte da `main` do GitHub após o merge do Prompt 00/12 no commit `24c6d1d`. O commit original permite recuperar a v0.18.0. As edições usaram os arquivos rastreados no repositório.

## Sistemas e arquivos

| Área | Alteração |
| --- | --- |
| Inicialização, renderização e jogador | `game.js`, `render.js`, `depth.js`, `player.js` e `index.html` organizam a inicialização, a simulação e a composição do cenário. |
| Simulação | `catalog.js`, `equipment.js`, `production.js`, `inventory.js`, `movement.js`, `progression.js`, `world.js`, `employees.js` e `customers.js` substituem a concentração de responsabilidades de `systems.js`. |
| Caixa, economia e eventos | `economy.js`, `cash.js`, `events.js`, `ads.js`, `delivery.js` e `extras.js` registram efeitos financeiros e notificações da simulação. |
| Compatibilidade e interface | `save.js`, `i18n.js`, `economy-language.js`, `interface.js`, `config.js` e `tools/build_pc.py` conectam o formato de save 18, as traduções e o empacotamento offline. |
| Documentos e testes | `AGENTS.md`, `GAME_DESIGN.md`, `ARQUITETURA.md`, `CHANGELOG.md`, `README.md`, `PUBLICAR_NA_NETLIFY.txt`, `tests/architecture.test.cjs` e o workflow de build. |

O catálogo registra os cinco produtos e suas receitas, e o registro de equipamentos concentra colisão, ponto de interação e profundidade. Os dois espaços futuros estão reservados e bloqueados. Há pontos de extensão para receitas com múltiplos materiais, compradores externos, funções especializadas, contratos, missões e conquistas.

A migração cria uma cópia do JSON anterior antes de persistir o formato 18. O caixa mantém o recebimento pendente até a coleta. A reorganização também protege as coordenadas de interação contra alterações quando clientes escolhem seu lugar no expositor.

## Resultados

| Caso | Resultado |
| --- | --- |
| Testes automatizados de arquitetura | Seis testes passaram. Cobrem catálogo, equipamentos, áreas bloqueadas, receitas atômicas, recompensas sem duplicação, ciclo financeiro e migração. |
| Saves anteriores | Saves gerados no código da v0.17.5 e da v0.18.0 foram migrados. As cópias originais foram comparadas byte a byte. Carga mista, saldo e compra parcial permaneceram. |
| Produção e inventário | Produção, transporte e exposição verificados para os cinco produtos. Investimento inicial de R$ 550, pagamento parcial e integral e melhorias preservados. |
| Funcionários, vendas e entregas | Dois ajudantes receberam tarefas, pedidos de vários itens foram pagos conforme a presença do atendente e entregas online concluíram ou venceram conforme o prazo. |
| Liquidação do caixa | Uma coleta retomada após recarregar a página creditou o saldo uma única vez. |
| Controles e visual | WASD e setas, zoom, câmera, colisões, ordem de desenho e joystick em viewport de Pixel 7 com toque emulado. O Canvas da loja produziu a mesma imagem da v0.18.0 com o mesmo estado de teste. |
| Personalização e idiomas | Desenho dos dois personagens nas quatro direções com carga e tênis, equipamento de acessório e seleção dos sete idiomas sem exceções no Chromium. |
| Assets | Pasta versionada preservada. 84 arquivos WEBP e os SVGs existentes foram verificados. |
| Desempenho | Em 90 quadros de renderização no Chromium do ambiente, mediana de 16,7 ms e percentil 95 de 16,8 ms. São medições de desktop, sem inferência para Android físico. |
| PC offline | ZIP validado. O HTML abriu em Chromium e iniciou a partida com rede desativada após receber o documento inicial, sem requisitar arquivos externos. |

A validação usou Chromium em Linux e toque emulado. A abertura pelo atalho em Windows e o desempenho em um aparelho Android físico seguem pendentes. A construção visual das duas áreas fica para o Prompt 02/12.
