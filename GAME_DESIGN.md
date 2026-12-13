# Fashion Factory v0.19.0

O jogador começa com R$ 550 e abre linhas de produção comprando equipamentos e vendendo peças. Cada linha tem estoque de tecido, máquina e expositor. A fábrica produz saias, calças, blusas, bonés e meias, e aceita cargas mistas. Prazos, desbloqueios, preços e capacidades seguem os valores da v0.17.5.

Clientes podem pedir vários produtos. Sem atendente, o cliente só paga quando o jogador está na zona do caixa. Com atendente, o pagamento fica no balcão até o jogador coletá-lo. Os ajudantes cuidam do fluxo entre estoques, máquinas e expositores. O entregador tem prazo próprio para pedidos da loja virtual.

## Direção artística

O cenário tem perspectiva elevada Cozy Cartoon 2.5D. A área de produção usa ladrilhos verde-menta e a loja usa piso cor de mel. A parede lilás tem espessura, acabamento, janelas e uma entrada iluminada que coincide com o ponto de chegada existente. As máquinas e expositores originais preservam sua identidade e recebem sombras de contato. Indicadores de estoque e pedidos refletem os valores da simulação.

## Renderização e expansão

O mapa cresce de 2.048 até 6.144 × 1.153 unidades. As coordenadas de jogo ficam no plano do chão. O cenário estático é preparado uma vez e recortado pela área visível. Sombras são desenhadas antes das entidades. A fila visual ordena objetos e personagens pelo contato com o chão e aplica a regra do corredor lateral do caixa. Indicadores e efeitos elevados são desenhados depois, antes da interface HTML.

Novas áreas podem acrescentar cenários e entradas na fila sem mudar a renderização de atores, efeitos ou interface. O catálogo e o estado de cada novo equipamento devem ter identificadores estáveis e regras próprias de interação. Os retângulos tracejados indicam as futuras instalações. A faixa azul ou verde conduz às passagens laterais.

Os controles são WASD, setas, roda do mouse e joystick em tela de toque. O afastamento máximo é de 20%, limitado pelo tamanho do mapa.

## Regiões e economia

| Região | Estado na v0.19.0 | Propriedade |
| --- | --- | --- |
| Estabelecimento original | Aberto com as mesmas regras de produção e loja | R$ 250 por mês ou compra por R$ 15.000 |
| Centro de produção avançada | R$ 5.000 após instalar as cinco linhas e o caixa | Compra permanente |
| Centro comercial e distribuição | R$ 8.000 após comprar a produção avançada | Compra permanente |

O jogo continua usando R$ 550 iniciais e os preços da v0.18.0. Equipamentos e contratações são pagos aos poucos. Receitas da loja são adicionadas ao saldo na coleta do balcão. O mês financeiro dura 900 segundos de jogo ativo.

O formato de save interno é o 26. A primeira gravação após a migração de um save do formato 17, 18, 19, 20, 21, 22, 23, 24 ou 25 preserva o JSON original em uma chave de backup do mesmo armazenamento.

Para comprar, permaneça na marcação inferior direita do setor anterior. O investimento cresce a R$ 500 por segundo enquanto houver saldo. Sair interrompe o pagamento e preserva o valor investido. A câmera apresenta a expansão por 2,3 segundos. As duas propriedades são definitivas e não geram cobrança recorrente.

## Produção avançada

O cadeado acompanha os cinco estoques de matéria-prima, cinco máquinas de costura, cinco expositores originais e o balcão. Cada um precisa estar pago e com a instalação concluída. A contagem 16/16 libera a compra por R$ 5.000, com aviso e partículas. Melhorias, contratações e expositores extras são opcionais. Compras anteriores permanecem válidas.

Na sala azul, siga as marcações de compra. Leve uma blusa pronta à prensa ou retire um conjunto de insumos do estoque correspondente. Cada conjunto para calçados inclui couro e solados em um espaço da carga. Aproxime-se da frente da máquina para entregar e use a seta à direita para recolher. Leve os produtos ao expositor ou ao entregador.

| Setor | Instalações em ordem e custo em reais | Tempo inicial | Preço de venda em reais |
| --- | --- | --- | --- |
| Estampagem | Prensa 650, expositor 300 | 3 s | Blusa estampada 25 |
| Calçados | Estoque 350, máquina 900, expositor 400 | 4 s | Tênis 40, sapatos 35, chinelos 20 |
| Bolsas e mochilas | Estoque 400, máquina 1.000, expositor de bolsas 350, de mochilas 350 | 5 s | Bolsa 45, mochila 50 |

Em **Melhorias**, escolha a próxima receita de calçados ou bolsas e mochilas. A unidade em curso termina com a receita anterior. Entrada, saída e exposição têm níveis de 3, 5, 8 e 11 unidades. A máquina de calçados compartilha a saída entre os três modelos e o expositor compartilha o espaço disponível.

O tênis vendido é uma mercadoria. O bônus voluntário dura 90 segundos. Ao terminar, começa uma espera de 40 a 50 segundos de jogo ativo para outra oferta de velocidade.

## Embalagem e expedição

Compre a distribuição comercial e siga as marcações. Instale o estoque de caixas vazias por R$ 400 e a embaladora por R$ 1.200. O estoque de expedição por R$ 600 fica junto à porta comercial. O balcão por R$ 800 fica no setor de atendimento.

1. Aproxime-se do estoque para pegar uma caixa. Cada caixa vazia ocupa um espaço. Use **Retirar** para levar outras. O estoque recebe uma unidade a cada três segundos até o limite.
2. Ao se aproximar da máquina, toque em **Embaladora** para escolher produtos mistos ou um produto específico. Deposite a caixa e cinco peças na frente da máquina. É possível fazer várias viagens. A receita mista aceita todos os produtos acabados do catálogo.
3. Com a entrada completa e espaço na saída, o ciclo começa sozinho. Recolha as caixas na seta à direita. Cada uma ocupa dois espaços.
4. Na prateleira de **Expedição**, escolha **Guardar** ou **Retirar** por identificador. Para recuperar as peças, use **Desempacotar** e confirme. A bandeja de devoluções guarda a caixa vazia e os cinco artigos até que haja espaço na carga. Também aceita caixas vazias excedentes.
5. Consulte o **Balcão comercial** para conferir caixas, quantidades, vagas e valor estimado. A consulta mostra apenas estimativas. A receita comercial é registrada na entrega da última caixa.

| Melhoria | Inicial | Nível 2 | Nível 3 | Nível 4 |
| --- | ---: | ---: | ---: | ---: |
| Caixas vazias | 5 | 8 | 12 | 16 |
| Saída da máquina | 3 | 5 | 8 | 11 |
| Segundos por caixa | 4 | 3 | 2 | 1,5 |
| Expedição | 6 | 10 | 15 | 20 |
| Preço por melhoria | — | R$ 350 | R$ 700 | R$ 1.200 |

## Contratos e visitas VIP

A prancheta aparece após a compra da distribuição e a instalação dos dois estoques, da embaladora e do balcão. O primeiro comprador pode entrar após 60 segundos. Há 120 segundos entre propostas e no máximo dois contratos em aberto. Aproxime-se do comprador no balcão e abra a prancheta para aceitar ou recusar em até 45 segundos de jogo ativo. Recusar e cancelar são gratuitos.

| Comprador | Unidades | Bônus |
| --- | ---: | ---: |
| Grupo Horizonte | 15–30 | 20% |
| Moda Aurora | 20–40 | 25% |
| Equipe Veloz | 20–40 | 30% |
| Maison Estrela | 5–15 | 40% |

O prazo começa no aceite. A referência é de 5, 8 ou 12 minutos por tamanho, com ajuste para fabricação e deslocamento. Para o VIP comercial, o prazo fica entre 5 e 8 minutos. Menus pausam a contagem. O jogo avisa no último minuto.

O primeiro aceite define a prioridade da embaladora. Em **Contratos ativos**, use **Priorizar embalagem** para trocar o destino. A máquina aceita apenas os itens ainda necessários para essa prioridade quando a entrada está compatível. Finalize primeiro um lote incompatível já iniciado. Use a seleção de produtos mistos para combinar peças. Uma encomenda de 17 itens permite três caixas de cinco e uma de duas.

Guarde as caixas na expedição. Use **Reservar caixas** para aproveitar estoque compatível e **Liberar caixas** para reorganizar um pedido em produção. Se o estoque estiver dividido entre dois pedidos, libere espaço para terminar um deles. A reserva completa encerra o prazo. Aguarde o retorno do comprador na expedição e fique perto dele até entregar todas as caixas. A primeira entrega bloqueia o cancelamento e a última paga o total. O histórico conserva o resultado.

O VIP de varejo usa uma estrela dourada e o caixa original. A visita pode ocorrer a cada 180 segundos após liberar uma linha premium, com mercadoria exposta e vaga na loja. Atender o pedido completo em até 120 segundos rende bônus de 25% no balcão. A coleta do dinheiro continua manual.

## Gestão financeira

A carteira na lateral esquerda mostra mês e tempo restante. Abra o painel para pausar e consultar o saldo, as contas e os últimos 12 relatórios. O relógio começa com o personagem e para durante anúncios, menus e suspensão. Há avisos a dois minutos e a 30 segundos do fechamento.

| Despesa | Custo por mês |
| --- | ---: |
| Ajudante 1 | R$ 150 |
| Ajudante 2 | R$ 150 |
| Atendente | R$ 180 |
| Aluguel da fábrica original | R$ 250 |

A contratação continua tendo taxa própria. O primeiro salário é proporcional aos segundos de trabalho. Os três funcionários originais e o aluguel custam R$ 730 por mês completo.

No fechamento, o jogo tenta pagar salários antigos em ordem de vencimento, aluguéis antigos, salários do mês e aluguel do mês. Em empate entre salários, a ordem é ajudante 1, ajudante 2 e atendente. Se faltar dinheiro para uma conta, ela permanece inteira e o jogo tenta a próxima. Não há juros. Em **Pendências**, escolha uma conta ou pague todas. Em **Funcionários**, quite os atrasos de uma pessoa.

O funcionário continua trabalhando por 120 segundos após o vencimento. Depois disso, aguarda o pagamento com um alerta sobre a cabeça. Esse período de suspensão não gera salário. O pagamento integral reativa o funcionário. Durante a suspensão do atendente, fique no caixa para atender. Dinheiro no balcão continua disponível para coleta manual e não é usado para pagar contas.

O aluguel atrasado impede a compra de expansões, novos equipamentos opcionais, melhorias e contratações. Para preservar a primeira fonte de renda, o jogo separa das cobranças o que falta pagar pelo estoque, máquina e expositor de saias e pelo caixa. O restante pode pagar as contas. Produção, atendimento e coleta continuam disponíveis. A penalidade de pedidos virtuais é limitada ao saldo existente.

Em **Propriedades**, a compra da fábrica exige R$ 15.000 de saldo, aluguel em dia e confirmação. A compra é independente das expansões. O aluguel pago não dá desconto. A economia futura é de R$ 250 por mês. As duas expansões permanecem livres de aluguel.

## Objetivos da v0.19.0

A prancheta lateral pausa o jogo e mostra cinco capítulos, desafios do mês, especiais e troféus. Um ponto indica prêmios disponíveis. O jogador pode receber um prêmio ou todos juntos. Nenhuma conquista altera os requisitos das áreas.

Os capítulos organizam a progressão sem exigir o resgate da etapa anterior. A compra do imóvel satisfaz o primeiro aluguel. Duas áreas compradas dão um troféu. Equipar ambas completa a missão final de expansão. As oito máquinas de produção precisam de todas as melhorias próprias para o troféu de nível máximo.

Cada mês ativo de 900 segundos oferece quatro metas de R$ 25 e um bônus de R$ 200. Objetivos de exploração atendem ao início da partida. A seleção considera instalações, equipe ativa, capacidade, tarefas anteriores e operações disponíveis. As recompensas já ganhas continuam disponíveis após a renovação.

Consulte [objetivos, metas e valores](RELATORIO_V0.18.7.md).

## Especialistas da v0.19.0

Use a carteira e a aba Funcionários para contratar, melhorar, pausar com salário e escolher a prioridade global. No chão, confirme o salário e fique no marcador para pagar aos poucos. A saída do marcador conserva as parcelas. A contratação integral inicia a contagem salarial.

Lia abastece as máquinas sem trocar receitas, Caio repõe expositores, Bia segue o contrato prioritário ou uma instrução de lote único e Davi leva caixas para a expedição. Selecione um produto no painel de embalagem para pedir o lote avulso. Em caso de mudança de pedido, confira a bandeja de devoluções. A prioridade de loja, equilibrada ou comercial protege respectivamente três, duas ou uma peça de varejo quando disponíveis.

A loja completa com atendimento ativo recebe até quatro clientes comuns. O VIP pode ocupar uma vaga adicional. Sem atendente, o jogador continua operando com três vagas comuns. Os sete salários somam R$ 1.630 por mês completo. O imóvel original alugado acrescenta R$ 250.

O catálogo contém 38 missões principais e 49 conquistas. O troféu final anterior preserva o requisito de 44 conquistas anteriores. Consulte o [relatório econômico](RELATORIO_V0.18.8.md).

## Ajuda e continuidade

A engrenagem oferece instruções conforme as instalações disponíveis. Partidas novas recebem dicas curtas. A migração mantém os marcos e dispensa a repetição do tutorial. A exportação gera um arquivo JSON local. Importar requer confirmação e preserva a partida substituída. A versão candidata usa apenas simulações voluntárias de vídeo.
