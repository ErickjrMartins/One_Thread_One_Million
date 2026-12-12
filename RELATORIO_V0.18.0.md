# Prompt 00/12 — Fashion Factory v0.18.0

## Alterações

- Fábrica e loja receberam pisos próprios, parede com espessura, rodapé, janelas, entrada alinhada ao fluxo existente, divisória e decoração de chão.
- Máquinas, balcão, estoques, expositores e personagens usam sombras de contato. A fila de desenho usa a base dos equipamentos e os pés dos personagens, com tratamento do corredor ao lado do balcão.
- A câmera segue o jogador suavemente, interpola os desbloqueios, mantém os limites do mapa e preserva o zoom de 20%. Animações de costura e coleta ganharam partículas com limite de quantidade.
- O cenário estático e as sombras usam buffers reutilizáveis. O renderizador omite entidades fora do enquadramento.
- O ZIP para PC incorpora scripts, imagens e áudio no HTML. O código original da v0.17.5 está no primeiro commit da branch de trabalho. O formato de save não mudou.

## Verificação

| Caso | Resultado observado |
| --- | --- |
| Controles de PC | WASD e setas em quatro direções, roda do mouse entre zoom normal e 80%. |
| Cena e câmera | Bloqueio físico do estoque, ordenação atrás e à frente, descarte fora da tela e limites na transição. Inspeção visual do balcão e do enquadramento da loja. |
| Produção e economia | Início com R$ 550, compra e animação de instalação, coleta e transformação de tecidos para os cinco produtos, carga mista, expositores e melhorias. |
| Ajudantes e clientes | Os dois ajudantes planejaram trabalho. Pedido com dois produtos aguardou o jogador sem atendente. Com atendente, numerário permaneceu no balcão até a coleta. |
| Entregas e personalização | Pedido virtual entregue, cobrança no prazo expirado, sete idiomas, acessório equipado e desenho do jogador em quatro direções com carga e tênis ativos. |
| Saves | Save criado na v0.17.5 carregou na v0.18.0 com dinheiro, estoque, ajudante, níveis, acessório, idioma e tempo de bônus. |
| Navegador para PC | Sem erros de console, exceções ou recursos ausentes durante os cenários testados. |
| Toque | Interface e joystick verificados em Chromium com viewport e eventos de toque emulados de Pixel 7. |
| Desempenho | Em 90 quadros de renderização da loja com vários atores no Chromium do ambiente, mediana e percentil 95 de 16,7 ms. |
| Pacote para PC | Teste de integridade do ZIP. O HTML autônomo abriu com bloqueio de requisições adicionais e iniciou o jogo com a rede desativada. |

## Assets

| Diretório | Uso |
| --- | --- |
| `assets/v04/` | Máquinas, expositores, balcão, rolos, produtos e sprites de personagens. |
| `assets/v06/`, `assets/v013/` | Atendente, entregador, ajudante animado, recompensas e tênis. |
| `assets/characters/`, `assets/clients/`, `assets/carry/` | Jogadores, clientes, poses e itens carregados. |
| `assets/v014/`, `assets/ui/` | Acessórios, encaixes e ícones. |
| `assets/audio/`, `assets/brand/` | Músicas, efeitos, logotipos e abertura. |
| `scene.js` | Cenário, decoração e sombras desenhados em Canvas. |

As expansões futuras precisarão de arte para a máquina de estampagem, calçados, bolsas e mochilas, embalagens, compradores externos e VIP, além dos novos cenários e equipamentos.

## Limites da validação

O teste de toque foi emulado. O desempenho em aparelhos Android físicos e a execução do atalho em Windows não foram medidos. O teste do HTML empacotado usou o Chromium em loopback para entregar o documento inicial, pois o navegador gerenciado bloqueia navegação `file://`. A compatibilidade de saves via arquivo local continua dependendo de abrir o mesmo caminho no mesmo navegador.
