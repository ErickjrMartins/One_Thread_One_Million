# Fashion Factory v0.18.1

O jogador começa com R$ 550 e abre linhas de produção comprando equipamentos e vendendo peças. Cada linha tem estoque de tecido, máquina e expositor. A fábrica produz saias, calças, blusas, bonés e meias, e aceita cargas mistas. Prazos, desbloqueios, preços e capacidades seguem os valores da v0.17.5.

Clientes podem pedir vários produtos. Sem atendente, o cliente só paga quando o jogador está na zona do caixa. Com atendente, o pagamento fica no balcão até o jogador coletá-lo. Os ajudantes cuidam do fluxo entre estoques, máquinas e expositores. O entregador tem prazo próprio para pedidos da loja virtual.

## Direção artística

O cenário tem perspectiva elevada Cozy Cartoon 2.5D. A área de produção usa ladrilhos verde-menta e a loja usa piso cor de mel. A parede lilás tem espessura, acabamento, janelas e uma entrada iluminada que coincide com o ponto de chegada existente. As máquinas e expositores originais preservam sua identidade e recebem sombras de contato. Indicadores de estoque e pedidos refletem os valores da simulação.

## Renderização e expansão

O mapa cresce de 2.048 até 6.144 × 1.153 unidades. As coordenadas de jogo ficam no plano do chão. O cenário estático é preparado uma vez e recortado pela área visível. Sombras são desenhadas antes das entidades. A fila visual ordena objetos e personagens pelo contato com o chão e aplica a regra do corredor lateral do caixa. Indicadores e efeitos elevados são desenhados depois, antes da interface HTML.

Novas áreas podem acrescentar cenários e entradas na fila sem mudar a renderização de atores, efeitos ou interface. O catálogo e o estado de cada novo equipamento devem ter identificadores estáveis e regras próprias de interação. Os retângulos tracejados indicam as futuras instalações. A faixa azul ou verde conduz às passagens laterais.

Os controles são WASD, setas, roda do mouse e joystick em tela de toque. O afastamento máximo é de 20%, limitado pelo tamanho do mapa.

## Regiões e economia

| Região | Estado na v0.18.1 | Propriedade |
| --- | --- | --- |
| Estabelecimento original | Aberto com as mesmas regras de produção e loja | Aluguel e opção de compra definitiva em etapa futura |
| Centro de produção avançada | R$ 5.000 após instalar as cinco linhas e o caixa | Compra permanente |
| Centro comercial e distribuição | R$ 8.000 após comprar a produção avançada | Compra permanente |

O jogo continua usando R$ 550 iniciais e os preços da v0.18.0. Equipamentos e contratações são pagos aos poucos. Receitas da loja são adicionadas ao saldo na coleta do balcão. O tempo financeiro acompanha o tempo de jogo ativo, e o ciclo permanece desativado até que as cobranças sejam implementadas.

O formato de save interno é o 19. A primeira gravação após a migração de um save do formato 17 ou 18 preserva o JSON original em uma chave de backup do mesmo armazenamento.

Para comprar, permaneça na marcação inferior direita do setor anterior. O investimento cresce a R$ 500 por segundo enquanto houver saldo. Sair interrompe o pagamento e preserva o valor investido. A câmera apresenta a expansão por 2,3 segundos. As duas propriedades são definitivas e não geram cobrança recorrente.
