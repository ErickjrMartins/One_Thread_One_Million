# Arquitetura da Fashion Factory

A distribuição continua em HTML, CSS, JavaScript clássico e Canvas. `index.html` carrega o catálogo e os sistemas antes de `game.js`. O empacotador PC usa a mesma ordem e incorpora os recursos em `JOGAR.html`.

| Responsabilidade | Implementação |
| --- | --- |
| Inicialização e relógio de simulação | `game.js` |
| Jogador e habilidades | `player.js` |
| Controle da câmera e zoom | `camera.js`, `zoom.js` |
| Cena e ordenação 2.5D | `scene.js`, `depth.js`, `render.js` |
| Colisões e navegação | `movement.js` |
| Transporte e inventário | `inventory.js` |
| Catálogo e receitas | `catalog.js`, `production.js` |
| Equipamentos, melhorias e expositores | `equipment.js`, `extras.js` |
| Ajudantes e atendente | `employees.js`, `customers.js` |
| Perfis de clientes e entregas | `customers.js`, `delivery.js` |
| Saldo, transações e animação do caixa | `economy.js`, `cash.js` |
| Regiões e progressão de compra | `world.js`, `progression.js` |
| Persistência | `save.js` |
| Áudio e traduções | `audio.js`, `i18n.js` |

## Produtos, máquinas e produção

O catálogo é indexado pelo identificador estável do produto. Cada registro associa nome traduzível, categoria, materiais, preço, capacidade, dependências, ativos e regras de transporte. As cinco linhas usam o adaptador de costura de `updateProduction()`. Seu estoque mantém os campos históricos de tecido processado e roupa pronta.

O registro de equipamentos é a fonte das posições, limites físicos, pontos de interação, origem visual, sprites, preço e níveis. Os estados instalados são derivados de `built`, `extraDisplays` e `lines`. Para novas categorias, acrescente um adaptador que exponha os estoques de entrada e saída e os parâmetros das receitas do equipamento.

`RecipeSystem.complete()` recebe entradas, saídas, os requisitos avaliados e os limites de saída. As quantidades da receita são verificadas antes de alterar qualquer recipiente. Os estoques de entrada e saída são distintos. Isso permite compartilhar uma entrada entre receitas sequenciais sem duplicar materiais, inclusive em fluxos com intermediários e embalagens.

## Áreas, funcionários e compradores

`WorldAreas` associa limites, área caminhável, entrada e saída, propriedade, preço e referência de cena. Colisão e navegação usam as áreas habilitadas na partida. As duas expansões começam bloqueados, com compra como única forma de aquisição. Equipamentos incluem o identificador da área onde podem operar.

Os três funcionários atuais mantêm suas chaves de save e ganham identificação, função, área e estado de atividade e pagamento. O perfil centraliza os parâmetros da função. O inventário, a pose, o alvo e a tarefa continuam no ator. Novos papéis podem receber comportamentos próprios no módulo de funcionários.

O perfil do comprador controla o número de produtos, as quantidades, o tempo de espera, os recursos visuais e o movimento para os clientes existentes. Os perfis comerciais usam CONFIG.contracts e navegação própria.

## Eventos, finanças e saves

`GameEvents.subscribe(tipo, listener)` retorna uma função de cancelamento. As notificações são entregues após o passo síncrono da simulação e incluem o tempo de jogo. Os produtores atuais publicam `productProduced`, `productSold`, `equipmentBought`, `equipmentUpgraded`, `employeeHired` e `orderDelivered`. Os fechamentos também publicam `financeCycle`.

O saldo permanece em `money` e muda por `Economy.post()` durante o jogo. O histórico recente é limitado a 128 registros e mantém identificador, origem, valor, chave de tradução e instante. Pagamentos recebidos pelo caixa permanecem pendentes até a coleta. Um pedido online entra no saldo quando termina a entrega da recompensa em dinheiro. Compras parciais e dinheiro em trânsito continuam no save.

Missões e conquistas consomem eventos internos e usam `Economy.claimReward(tipo, id, valor)`. A chave estável de resgate é persistida junto com o saldo para impedir duplicatas. A ação completa deve ser gravada com `save()`.

A migração preserva o saldo, compras, atores, inventários, aparências, pedidos e contagens anteriores. O save v17 é copiado sob `fashionFactorySave01.backup.v17` antes da migração. Se já houver outro original na chave, uma cópia numerada guarda o novo JSON. Uma versão futura ou arquivo ilegível permanece na chave original até que o jogador escolha reiniciar. Se o armazenamento não aceitar o backup, a partida pode rodar em memória e o arquivo original fica protegido.

## Expansões da v0.18.2

Cada sala usa CONFIG.width como módulo. WorldAreas.width(S) limita a câmera à parte adquirida. A faixa entre dois pisos só aceita os pés do personagem dentro de passage. A navegação divide caminhos longos nos pontos de acesso e inclui as áreas abertas na chave do cache. Os pisos e paredes são preparados sob demanda e os pilares laterais participam da fila de profundidade.

WorldAreas.definitions contém setores e reservas com box, floor e interaction em coordenadas globais. As reservas são transitáveis. A rota buyers atende os compradores comerciais. CONFIG.expansions centraliza custos e taxa de pagamento. updateExpansion usa Economy.post com areaPurchase e atualiza S.paid e S.areas, emite areaUnlocked e salva o estado. Na versão 19, unlocked determina ownership, passageOpen e unlockEvent ao restaurar. O carregamento não reproduz eventos.

## Produção e save 20

Workshops em catalog.js agrupa os produtos por máquina. O primeiro ID identifica a linha que guarda inputs, stock, job, selection, sewTick e níveis da máquina. Cada produto tem ready, shop, sold e produced próprios. Os estoques fornecem conjuntos de materiais e a máquina mantém os componentes separados. RecipeSystem.complete valida a receita antes de consumir. A saída total é verificada antes de iniciar ou avançar o trabalho.

CONFIG.workshop.order define sequência, preços e referências às reservas de WorldAreas. Os registros em EquipmentCatalog têm colisão, interação, contato com o chão e ponto pickup para coleta. displaySites associa o tipo solicitado ao expositor físico compartilhado de calçados. orderSupply limita novos pedidos ao estoque exposto ou aos artigos prontos e carregados para o entregador.

O save 20 acrescenta as linhas ausentes na migração, mantém as áreas adquiridas e reconhece instalações antigas sem registro de parcela. originalProgress ignora extras e instalações em curso. O prazo bootsNext usa playTime e independe de adNext. A fila de ofertas continua limitada a uma marcação.

## Embalagens e save 21

packaging.js acompanha reposição, receita e transferências. CONFIG.packaging contém a sequência e os limites. equipment.js utiliza as reservas da distribuição, registra as colisões e expõe distribution.workPoints para os futuros postos de embalagem, expedição e reposição. A retirada coincide com buyers.pickup. Os três papéis ainda não têm atores.

S.packing contém empty, refill, input, selection, elapsed, sequence, output, stored, returns e levels. O jogador mantém emptyBoxes e packages. O inventário calcula o peso pelo registro PackageMaterials. O campo cargo é uma representação visual derivada, sem cópias dos conteúdos. A migração de saves antigos cria os campos novos e preserva o backup.

A seleção filtra os depósitos pelo ProductCatalog. A entrada permanece intacta até o ciclo atingir a duração configurada. RecipeSystem.complete consome o conjunto completo contra o limite de saída. O objeto de saída recebe ID sequencial, contents, value, preparation, dispatch e contractId. movePackage transfere a mesma referência entre listas. Contratos reservam caixas pelo ID. A bandeja recebe todos os itens antes de qualquer retirada individual.

packageProduced atualiza o progresso antes da gravação. packageStored e packageUnpacked não geram produção. Só compras e melhorias usam Economy.post neste módulo comercial. O balcão consulta dados sem movimentar dinheiro.

## Contratos e save 22

contracts.js mantém S.commerce com records, prioridade, visitantes, sequência, relógios e stats. O registro congela quantidades, preços e bônus. A proposta vence em expires e a produção em deadline, ambos relativos a playTime. buyer percorre a rota do balcão e courier é o comprador que retorna à expedição. Cada rota admite uma pessoa por vez. O carregamento descarta apenas os caminhos calculados.

A embaladora usa destination para indicar o destino de caixas em trânsito. ContractSystem.need deduz essas unidades para evitar sobreprodução. Somente reserve, depois do armazenamento, altera contractId, boxes e prepared. O último lote pode ser menor. O cancelamento e a expiração removem os vínculos sem remover mercadorias.

handoff valida o comprador, a distância e o ID da caixa. Na entrega final, paymentId protege Economy.post contra repetição. O mesmo save inclui registro financeiro, retirada, histórico e estatísticas. GameEvents publica contractOffered, contractAccepted, contractRejected, contractReady, contractCompleted, contractExpired, commercialRevenueReceived e vipCustomerServed. O VIP de varejo vive em S.customers e recebe tratamento de caixa em scanCustomer. O entregador permanece em S.delivery.

trade-ui.js renderiza as quatro abas e o relógio compacto. render.js seleciona a vista dos visitantes pela direção e articula as pernas em função da distância percorrida. CONFIG.contracts controla perfis, prazos, velocidades e bônus.

## Finanças e save 23

Finance.update roda no início do passo ativo, após o avanço de playTime. Os vencimentos são lastAt + interval. Os avisos emitidos ficam em cycle.warned. A página reinicia a referência do quadro ao retomar e descarta intervalos de quadro superiores a meio segundo. A migração dos formatos anteriores mantém saldo não negativo, propriedades, funcionários e dados de jogo. O primeiro mês começa no tempo ativo salvo. Não se reconstrói faturamento histórico a partir de transações incompletas.

EmployeeRoles fornece salário e função. employeeState registra contratação, início do trecho ativo, segundos já trabalhados, histórico, pendência, tolerância, atividade e vencimento. Finance.work limita o trecho ao fim da tolerância. Finance.suspend consolida os segundos e Finance.pay reabre o trecho ao quitar a última conta. A área original mantém as informações do imóvel e do aluguel. O tipo purchased persiste na migração e elimina o vencimento.

Cada obrigação tem chave composta por categoria, titular e mês. O pagamento valida a presença da obrigação, registra a transação por Economy.post e remove a conta. O fechamento avança o mês antes de salvar. O histórico de cada titular guarda o identificador da transação. O fluxo manual salva depois de liquidar o conjunto escolhido. A compra confirma propriedade e débito antes da gravação.

Finance.record atualiza o acumulador mensal por categoria e as estatísticas permanentes. O painel mostra até 400 lançamentos, agrupando parcelas consecutivas de uma mesma compra no mesmo mês. Economy.recent mantém seu limite de 128. Os últimos 12 relatórios são independentes de ambos. O caixa registra o componente VIP em trânsito, no balcão e na coleta. Apenas na chegada do dinheiro ao jogador são lançadas as receitas vip e clothingSale.

GameEvents publica financeCycleCompleted, financialReportGenerated, salaryPaid, salaryOverdue, employeeSuspended, employeeResumed, rentPaid, rentOverdue e propertyPurchased. O evento financeCycle anterior continua disponível.

## Objetivos e save 24

missions.js centraliza GoalConfig, MissionSystem e AchievementSystem. O observador interno de GameEvents.emit marca o progresso antes do save. Os assinantes públicos continuam assíncronos. A simulação consolida mudanças ao fim do passo e antes da gravação. Tempo e deslocamento são verificados uma vez por segundo ativo. A interface em goals-ui.js só monta listas quando aberta.

S.goals contém metas, níveis, contadores cumulativos, identificadores, bases mensais, prêmios pendentes e o último lote expirado. O primeiro carregamento reconstrói marcos comprovados sem notificações retroativas. Receitas usam revenueCollected e o ID da transação. Entregas usam deliverySequence. Produção, caixas, vendas e contratos consultam os totais persistentes. O histórico de cada funcionário permite contar meses com folha paga sem contar meses sem salários.

financeCycleCompleted fecha o lote anterior. missionCompleted e achievementUnlocked sinalizam transições únicas. MissionSystem.claim usa Economy.claimReward, grava um snapshot e só então publica missionRewardClaimed e achievementRewardClaimed. Se a gravação falhar, o estado é restaurado. A chave de cada prêmio deriva da seção, grupo, métrica e meta. O grupo mensal é o mês financeiro.

## Equipe e save 25

CONFIG.team define custos, bases, níveis, reservas e pontos de contratação. team.js registra quatro perfis em EmployeeRoles. Finance.staff e employeeState aplicam as regras existentes. Team.pay registra cada parcela em Economy.post e cria o vínculo ao atingir o total. Team.upgrade usa a tabela de preços sem alterar salário.

Team.step mantém uma tarefa com origem, destino, mercadoria, quantidade, titular, fase e validade. A busca ociosa ocorre a cada 0,6 s. Team.free desconta coletas reservadas por colegas. Team.limit revalida cada ponta. A coleta remove o estoque e transfere a posse para load ou packages. Na recarga Team.restore descarta rotas e reservas de busca e retoma cargas. O lote de caixas viaja em packages com custo de dois espaços por unidade. O campo load contém a referência lógica da tarefa, nunca outra caixa.

ContractSystem.need considera a carga do expedidor. A troca de prioridade libera a entrada vinculada para a bandeja de devoluções. A máquina produz somente com receita válida. A transferência para o estoque tenta reservar o lote. Apenas o encontro do jogador com o comprador permite handoff.

movement.js reutiliza até 128 rotas por coordenadas, equipamentos e passagens. team-ui.js mantém as vistas em memória, desenha a marcha no plano de profundidade do ator e amplia a aba financeira. CONFIG.demand mantém limites por etapa. Os eventos de produção e reposição incluem source. workerTransferred identifica a transferência e employeeUpgraded a melhoria. appendTeamGoals acrescenta apenas métricas ausentes na migração.

## v0.19.0 • Save 26

SaveBackup em save.js limita o arquivo a 4 MiB, verifica o envelope FashionFactory/1, a soma de verificação, a estrutura e os totais. A soma detecta corrupção acidental e não autentica o jogador. A leitura usa JSON.parse. Migrações preservam o original em fashionFactorySave01.backup.vN. A substituição guarda a cópia anterior em fashionFactorySave01.beforeImport.N antes da gravação. Em caso de erro, o menu permite selecionar outro arquivo.

settings.js controla dicas, pausa, exportação e confirmação. O HUD é atualizado a aproximadamente 10 Hz durante o jogo. Canvas e controles continuam no relógio de animação. movement.js compartilha até 384 rotas por geometria, origem e destino, com cópias independentes dos pontos. As coleções de partículas e transações recentes permanecem limitadas. Os históricos persistentes crescem com a partida.

tools/build_web.py prepara apenas os arquivos de execução para um diretório vazio. tools/build_pc.py incorpora os recursos no HTML e inclui o lançador e as instruções. Os roteiros em tests não fazem parte do jogo distribuído.
