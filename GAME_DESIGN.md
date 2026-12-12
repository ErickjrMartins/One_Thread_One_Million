# Fashion Factory v0.18.4

O jogador começa com R$ 550 e abre linhas de produção comprando equipamentos e vendendo peças. Cada linha tem estoque de tecido, máquina e expositor. A fábrica produz saias, calças, blusas, bonés e meias, e aceita cargas mistas. Prazos, desbloqueios, preços e capacidades seguem os valores da v0.17.5.

Clientes podem pedir vários produtos. Sem atendente, o cliente só paga quando o jogador está na zona do caixa. Com atendente, o pagamento fica no balcão até o jogador coletá-lo. Os ajudantes cuidam do fluxo entre estoques, máquinas e expositores. O entregador tem prazo próprio para pedidos da loja virtual.

## Direção artística

O cenário tem perspectiva elevada Cozy Cartoon 2.5D. A área de produção usa ladrilhos verde-menta e a loja usa piso cor de mel. A parede lilás tem espessura, acabamento, janelas e uma entrada iluminada que coincide com o ponto de chegada existente. As máquinas e expositores originais preservam sua identidade e recebem sombras de contato. Indicadores de estoque e pedidos refletem os valores da simulação.

## Renderização e expansão

O mapa cresce de 2.048 até 6.144 × 1.153 unidades. As coordenadas de jogo ficam no plano do chão. O cenário estático é preparado uma vez e recortado pela área visível. Sombras são desenhadas antes das entidades. A fila visual ordena objetos e personagens pelo contato com o chão e aplica a regra do corredor lateral do caixa. Indicadores e efeitos elevados são desenhados depois, antes da interface HTML.

Novas áreas podem acrescentar cenários e entradas na fila sem mudar a renderização de atores, efeitos ou interface. O catálogo e o estado de cada novo equipamento devem ter identificadores estáveis e regras próprias de interação. Os retângulos tracejados indicam as futuras instalações. A faixa azul ou verde conduz às passagens laterais.

Os controles são WASD, setas, roda do mouse e joystick em tela de toque. O afastamento máximo é de 20%, limitado pelo tamanho do mapa.

## Regiões e economia

| Região | Estado na v0.18.4 | Propriedade |
| --- | --- | --- |
| Estabelecimento original | Aberto com as mesmas regras de produção e loja | Aluguel e opção de compra definitiva em etapa futura |
| Centro de produção avançada | R$ 5.000 após instalar as cinco linhas e o caixa | Compra permanente |
| Centro comercial e distribuição | R$ 8.000 após comprar a produção avançada | Compra permanente |

O jogo continua usando R$ 550 iniciais e os preços da v0.18.0. Equipamentos e contratações são pagos aos poucos. Receitas da loja são adicionadas ao saldo na coleta do balcão. O tempo financeiro acompanha o tempo de jogo ativo, e o ciclo permanece desativado até que as cobranças sejam implementadas.

O formato de save interno é o 21. A primeira gravação após a migração de um save do formato 17, 18, 19 ou 20 preserva o JSON original em uma chave de backup do mesmo armazenamento.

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
5. Consulte o **Balcão comercial** para conferir caixas, quantidades, vagas e valor estimado. O estoque comercial não gera pagamento nesta etapa.

| Melhoria | Inicial | Nível 2 | Nível 3 | Nível 4 |
| --- | ---: | ---: | ---: | ---: |
| Caixas vazias | 5 | 8 | 12 | 16 |
| Saída da máquina | 3 | 5 | 8 | 11 |
| Segundos por caixa | 4 | 3 | 2 | 1,5 |
| Expedição | 6 | 10 | 15 | 20 |
| Preço por melhoria | — | R$ 350 | R$ 700 | R$ 1.200 |
