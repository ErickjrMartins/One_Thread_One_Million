# One Thread One Million

Fashion Factory é um jogo de gerenciamento de fábrica e loja de roupas em HTML5 e Canvas. A edição web e PC está na v0.19.0. A edição Android está na v1.0.0.

- **Web** — sirva a raiz com `python3 -m http.server 8000` e abra `http://localhost:8000`.
- **PC offline** — gere o ZIP com `python3 tools/build_pc.py Fashion_Factory_PC.zip`. Extraia o ZIP e abra `JOGAR.html`, ou execute `INICIAR_JOGO.bat` no Windows.
- **Android** — veja [compilação, assinatura local e atualização](ANDROID_BUILD.md).
- **Controles** — WASD ou setas para andar, roda do mouse para ajustar o zoom, R para devolver tecidos e joystick na tela em dispositivos de toque.

A arquitetura e as regras do jogo estão em [GAME_DESIGN.md](GAME_DESIGN.md).

## v0.19.0 — Release Candidate

[Manual](MANUAL_DO_JOGADOR.md) · [Testes e capturas](RELATORIO_FINAL_V0.19.0.md) · [Checklist de publicação](CHECKLIST_PUBLICACAO.md) · [Arquitetura](ARQUITETURA.md)

Use Node.js 24 e Python 3. Execute na raiz do repositório.

~~~sh
node --test tests/architecture.test.cjs
python3 tools/build_web.py /tmp/fashion-web
python3 -m http.server 3000 --directory /tmp/fashion-web
~~~

Abra http://localhost:3000 no navegador. Escolha um diretório vazio para cada preparação web. Para gerar a versão PC, execute em outro terminal.

~~~sh
python3 tools/build_pc.py dist/Fashion_Factory_v0.19.0_PC_Release_Candidate.zip
python3 -m zipfile -t dist/Fashion_Factory_v0.19.0_PC_Release_Candidate.zip
~~~

A versão candidata é para avaliação. Exporte o progresso antes de substituir uma instalação.
