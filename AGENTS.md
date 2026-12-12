# Fashion Factory

Comece sempre pela versão mais recente de `origin/main` no repositório `ErickjrMartins/One_Thread_One_Million`. Faça alterações em uma branch de trabalho e abra um pull request para `main`.
O projeto usa HTML, CSS, JavaScript e Canvas 2D. Preserve a ordem dos scripts clássicos em `index.html` e a execução offline.

## Cena e jogabilidade

- Use `catalog.js` para produtos, `equipment.js` para equipamentos, `world.js` para áreas e `progression.js` para desbloqueios. Preserve identificadores gravados em saves.
- Preserve as posições, áreas físicas e pontos de interação. `movement.js` usa o registro de equipamentos para colisões, e `scene.js`, `depth.js` e `render.js` desenham o cenário 2.5D.
- Posicione equipamentos pela base e personagens pelos pés. Preserve os encaixes em `boot-fit.js`, `accessories.js` e `carrying.js`, e verifique `camera.js` e `zoom.js` nos extremos do mapa e no caixa.
- Solicite débitos e créditos com `Economy.post()`. Confira saldo antes de desbloquear objetos. Grave o prêmio, seu identificador de resgate e o progresso no mesmo snapshot. Use o tempo de jogo ativo para ciclos financeiros.
- Preserve `fashionFactorySave01` e `fashionFactoryLanguage01`. Faça migrações em `save.js` e guarde o JSON original antes de gravar um formato novo.
- Passe caminhos de imagem e áudio pelo `AssetURL()`. Acrescente traduções aos sete idiomas usando `I18n.addTranslations()` para novos conjuntos de textos.

## Verificação

Sirva a raiz com `python3 -m http.server 8000`. Rode `node --test tests/architecture.test.cjs` e verifique jogabilidade, controles de toque, saves anteriores e o console no navegador. Use `python3 tools/build_pc.py /caminho/Fashion_Factory_PC.zip` para gerar o ZIP offline.

Consulte [ARQUITETURA.md](ARQUITETURA.md) para os pontos de extensão e [GAME_DESIGN.md](GAME_DESIGN.md) para as regras do jogo.

Na v0.18.2, preserve os IDs das áreas e reservas de world.js, os corredores entre setores e o formato de save 19. Use CONFIG.width apenas para a sala individual e WorldAreas.width(S) para o limite horizontal da câmera. Verifique uma compra parcial retomada e a coleta no caixa após abrir as duas expansões.
