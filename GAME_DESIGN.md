# Fashion Factory v0.18.0

O jogador começa com R$ 550 e abre linhas de produção comprando equipamentos e vendendo peças. Cada linha tem estoque de tecido, máquina e expositor. A fábrica produz saias, calças, blusas, bonés e meias, e aceita cargas mistas. Prazos, desbloqueios, preços e capacidades seguem os valores da v0.17.5.

Clientes podem pedir vários produtos. Sem atendente, o cliente só paga quando o jogador está na zona do caixa. Com atendente, o pagamento fica no balcão até o jogador coletá-lo. Os ajudantes cuidam do fluxo entre estoques, máquinas e expositores. O entregador tem prazo próprio para pedidos da loja virtual.

## Direção artística

O cenário tem perspectiva elevada Cozy Cartoon 2.5D. A área de produção usa ladrilhos verde-menta e a loja usa piso cor de mel. A parede lilás tem espessura, acabamento, janelas e uma entrada iluminada que coincide com o ponto de chegada existente. As máquinas e expositores originais preservam sua identidade e recebem sombras de contato. Indicadores de estoque e pedidos refletem os valores da simulação.

## Renderização e expansão

O mapa continua com 2.048 × 1.153 unidades. As coordenadas de jogo ficam no plano do chão. O cenário estático é preparado uma vez e recortado pela área visível. Sombras são desenhadas antes das entidades. A fila visual ordena objetos e personagens pelo contato com o chão e aplica a regra do corredor lateral do caixa. Indicadores e efeitos elevados são desenhados depois, antes da interface HTML.

Novas áreas podem acrescentar cenários e entradas na fila sem mudar a renderização de atores, efeitos ou interface. O catálogo e o estado de cada novo equipamento devem ter identificadores estáveis e regras próprias de interação. As áreas de produção avançada e distribuição comercial ficam planejadas para etapas futuras.

O formato de save continua na versão interna 17. Os controles são WASD, setas, roda do mouse e joystick em tela de toque. O afastamento máximo é de 20%, limitado pelo tamanho do mapa.
