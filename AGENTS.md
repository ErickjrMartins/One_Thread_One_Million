# Fashion Factory

Faça alterações em uma branch de trabalho e abra um pull request para `main`.
O projeto usa HTML, CSS, JavaScript e Canvas 2D, com `index.html` como entrada. Preserve a ordem dos scripts clássicos carregados pelo HTML.

## Cena e jogabilidade

- `config.js` e `systems.js` definem o mapa, as áreas físicas, os pontos de interação, a economia e a produção. Alterações de arte devem preservar essas regras e coordenadas.
- `scene.js` desenha o piso e a arquitetura. `depth.js` organiza sombras e sprites pela base no chão. `game.js` compõe a cena e desenha avisos e efeitos elevados no final.
- Posicione sprites de equipamento pela base e personagens pelos pés. Use os mesmos pontos de contato em todas as direções e animações. Preserve os encaixes em `boot-fit.js`, `accessories.js` e `carrying.js`.
- Use os limites de câmera e o zoom de `camera.js` e `zoom.js`. Verifique enquadramento nos extremos e no caixa.
- Preserve `fashionFactorySave01` e `fashionFactoryLanguage01`. Use `migrate()` quando houver mudança real no formato do save.
- A versão PC deve carregar em um navegador sem rede. Passe novos caminhos de imagem e áudio pelo `AssetURL()` para que o pacote offline funcione.

## Verificação

Sirva a raiz com `python3 -m http.server 8000` para testar a versão web. A partir da raiz, execute `python3 tools/build_pc.py /caminho/Fashion_Factory_PC.zip` para produzir o ZIP offline. Confira também controles de toque, saves da versão anterior e erros do navegador.
