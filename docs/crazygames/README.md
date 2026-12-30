# One Thread, One Million · CrazyGames Edition

**Etapa 01 · candidata a Basic Launch, sem publicação.** Somente os acessórios usam o saldo virtual da partida. O pacote não oferece dinheiro por reais, anúncios, pagamentos simulados nem SDK externo.

## Origem e preservação

- [Repositório](https://github.com/ErickjrMartins/One_Thread_One_Million) e [base testada](https://github.com/ErickjrMartins/One_Thread_One_Million/commit/ce2e12614d41ec2d724cad7e0fd740d949c56ff1) em `origin/main`, merge do PR 12. A base inclui o jogo web v0.19.0 e a preparação Android 1.0.0. A cópia local estava limpa. O teste inicial executou a distribuição web dessa revisão antes das mudanças.
- [Backup](https://github.com/ErickjrMartins/One_Thread_One_Million/tree/backup/pre-crazygames-ce2e126) no mesmo commit. Trabalho em [release/crazygames](https://github.com/ErickjrMartins/One_Thread_One_Million/tree/release/crazygames). O diff pode ser consultado com `git diff --stat ce2e126...HEAD`. Não mesclar ou publicar automaticamente.
- A branch de trabalho contém os ajustes autorizados de loja e botas também no código compartilhado. Para reproduzir a web, PC ou Android **anteriores**, use a referência de backup em outro diretório. Nenhum APK foi substituído.

## Instalação e testes

Use Node.js 20+ com npm, Python 3.10+ e ImageMagick com suporte WebP (`magick` ou `convert` no PATH). Em Debian/Ubuntu, instale `imagemagick`. Nenhuma dependência npm em tempo de execução. Execute na raiz da branch.

```sh
npm test
npm run build:crazygames
python3 -m zipfile -t dist/One_Thread_One_Million_CrazyGames_Basic.zip
npm run preview:crazygames
```

Abra [o servidor estático](http://127.0.0.1:8292/). Para jogar offline, extraia o ZIP inteiro preservando as pastas e abra `index.html` no Firefox. Se uma política do navegador bloquear arquivos locais, use o servidor acima. No Windows com Python Launcher use `py -3 tools/build_crazygames.py` e `py -3 -m http.server 8292 --bind 127.0.0.1 --directory dist/crazygames`.

A saída está em `dist/crazygames/` e em `dist/One_Thread_One_Million_CrazyGames_Basic.zip`. O ZIP tem `index.html` na raiz. Envie somente esse pacote se a submissão for autorizada. O workflow CrazyGames Basic também gera um artefato do diretório estático no PR. Não realiza deploy. Versões diferentes do codificador podem produzir pequenas variações no tamanho. O empacotador recusa referências HTML externas ou ausentes e pacotes acima de 20.000.000 bytes ou 1.500 arquivos.

Em outro terminal, com o servidor em execução, instale Playwright em um ambiente Python descartável e rode os testes do iframe. Para navegadores instalados separadamente, acrescente `--executable CAMINHO` ao teste Chromium para usar Chrome ou Edge.

```sh
python3 -m pip install playwright
python3 -m playwright install --with-deps chromium firefox webkit
python3 tests/crazygames.py
python3 tests/crazygames.py --mobile --blocked-storage
python3 tests/crazygames.py --browser firefox
python3 tests/crazygames.py --browser webkit --mobile
```

Comandos anteriores preservados para web e PC, com destinos vazios ou novos.

```sh
python3 tools/build_web.py dist/web
python3 tools/build_pc.py dist/Fashion_Factory_PC.zip
```

## O que mudou

| Arquivos | Função |
|---|---|
| `styles-shop.js`, `economy.js`, `interface.js`, `index.html` | Saldo identificado como dinheiro do jogo, débito único, confirmação, equipar e retirar. |
| `boot-fit.js` | Encaixe feminino independente por pé e fase da passada, incluindo transporte. |
| `platform.js`, `platforms/crazygames/adapter.js` | Navegador ou Android por padrão. O pacote troca o adaptador por diálogos HTML, armazenamento e tratamento de foco compatíveis com iframe sem modais nativos. |
| `game.js`, `audio.js`, `settings.js`, `i18n.js`, `save.js`, `team-ui.js`, `trade-ui.js` | Suspensão, áudio, idioma, confirmações, backup e recuperação. Mantidos formato 26 e chaves anteriores. |
| `render.js`, `platforms/crazygames/no-ads.js`, `portal.css` da mesma pasta | Ocultar ofertas de vídeo, preservar bônus já adquirido, adaptar guarda-roupa e margens. |
| `tools/build_crazygames.py`, `package.json`, `.github/workflows/crazygames.yml` | Montagem derivada de build_web, validação e artefato. |
| `tests/architecture.test.cjs`, `tests/crazygames.py`, `docs/crazygames/` | Regressões, checklist e evidências visuais. |

O jogo usa scripts clássicos e Canvas 2D. A web independente e o PC usam o adaptador padrão. O Android mantém sua ponte nativa, laboratório de teste e comandos anteriores descritos em ANDROID_BUILD.md. Steam e Poki podem montar a mesma distribuição estática com adaptadores próprios de armazenamento, diálogos, ciclo de vida e publicidade. Nenhum SDK dessas plataformas foi incluído. O código de loja de dinheiro e o laboratório Android não são carregados na edição CrazyGames.

### Personalização

| Preço no jogo | Itens |
|---|---|
| 1.500 cada | Chapéu de palha com faixa, boné vermelho, coroa real, tiara real e chapéu pirata |
| 1.000 cada | Outros 11 acessórios, incluindo o chapéu de palha desfiado |
| Sem novo débito | Equipar novamente, trocar entre personagens ou voltar ao visual original |

O saldo e a posse são gravados no mesmo snapshot. Se a gravação falhar, o jogador conserva o dinheiro. Acessórios já adquiridos continuam disponíveis nos dois personagens. A confirmação mostra o preço em moeda do jogo, sem símbolo de cobrança em reais. O restante da fábrica conserva a convenção visual anterior. Não foram alterados preços de produção, salários, intervalos, receitas ou progressão.

[Loja a 800 × 450](loja.png) · [Botas antes](botas-antes.png) · [Botas depois](botas-depois.png). Nas lâminas de comparação, cada par de linhas mostra os tênis normais e as botas para as mesmas poses, de frente, costas, perfil e perfil com carga. O ajuste corrige sobreposição com os tênis e deslocamentos nos tornozelos. A bota não é vendida na loja.

## Medições locais e regressão

MB decimais. Comparação com a saída limpa de build_web da base. O tamanho inicial considerado pela plataforma sem SDK é a soma descompactada de todos os arquivos, inclusive os carregados sob demanda.

| Indicador | Base | CrazyGames |
|---|---:|---:|
| Arquivos | 231 | 200 |
| Total e inicial sem SDK | 62.718.322 bytes | 18.558.779 bytes |
| ZIP de envio | — | 16.892.169 bytes |
| Transferência observada até a escolha do personagem | 58,40 MB | 16,99 MB |
| Heap JavaScript usado | 3,79 MB | 3,68 MB |
| Memória de buffers indicada pelo Chromium | 5,49 MB | 9,13 MB |
| Cadência de quadros a 390 × 844 | 59,5 FPS | 60,0 FPS |
| Cadência de quadros a 1366 × 768 | 60,0 FPS | 57,6 FPS |

SHA-256 do ZIP local desta entrega `580792bc7062b2b43960316716a81e0e5610a920572a77989a973eff50327018`.

- Em Chromium Linux sem interface, página nova a 800 × 450, servidor local, abertura pulada e seleção automática, o tempo observado foi de 2,01 s para 0,92 s. Medidas de rede via CDP, memória 2,3 s após a escolha. A abertura normal tem 3 s e pode ser pulada. Os FPS medem 120 intervalos de requestAnimationFrame com uma partida de teste avançada. Mediana de 16,7 ms na candidata. São amostras curtas sujeitas à carga do ambiente, sem medição de memória total de GPU ou garantia de desempenho em celular.
- A redução de 70,4% decorre principalmente de WebP com qualidade 88 e dimensões preservadas, descarte de imagens sem uso e reaproveitamento de uma imagem para cinco estoques vazios idênticos. As texturas lidas por pixel ficam embutidas para uso offline, o que aumenta a memória de buffers. O desenho limita o canvas a aproximadamente 2,56 milhões de pixels e suspende o processamento em segundo plano. Há sprites e animação 2D, sem modelos 3D. As três músicas e os três efeitos em MP3 usados foram mantidos. Fontes de arte originais intactas.
- 60 de 60 testes Node passaram, incluindo os 11 produtos até o caixa, áreas, contratos, funcionários, 12 ciclos financeiros, migrações, prêmios, compra única e falha de gravação. Os dois testes Python de assinatura do projeto anterior passaram. Os ZIPs PC e CrazyGames passaram na verificação de integridade.
- O jogo original foi executado antes da alteração. Na base e na candidata foram verificados WASD, setas, zoom, joystick multitoque, pausa e retomada, importação com cópia anterior, exportação e persistência do idioma. Na candidata, 81 imagens de cena decodificadas sem falhas. Os painéis principais couberam nos nove tamanhos do teste, de 360 × 740 e 568 × 320 até 2560 × 1440. Nenhuma chave ausente nos fluxos exercitados nos sete idiomas. As 452 entradas registradas tinham inglês. Português brasileiro usa os textos de origem.
- Iframe de origem distinta, sem permissão para caixas nativas, em Google Chrome 159, Chromium 156, Edge 155, Firefox 153 e WebKit 26.5. Testados onze tamanhos do guarda-roupa, compra, cancelamento, fundos insuficientes, retirada e recarga. Toque emulado em WebKit e Chromium. Nenhum erro de console nos fluxos finais. Firefox abriu o arquivo local com 16 itens. A política do Chromium desta máquina bloqueou URLs locais, portanto foi usado HTTP para esse navegador.
- Com armazenamento bloqueado, a sessão exibe um aviso. Importar aplica o backup sem recarregar a página e conserva uma cópia anterior em memória. Essa situação foi simulada no Chromium. **Exporte antes de fechar** se estiver em sessão temporária. Uma nova origem de hospedagem tem armazenamento próprio. Use exportação e importação para transportar uma partida entre origens.

Consulte o [checklist técnico e comercial](CHECKLIST.md) antes de enviar a edição.
