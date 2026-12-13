# Fashion Factory v0.19.0 — Release Candidate

Base recuperável [v0.18.8 • ecc4c48](https://github.com/ErickjrMartins/One_Thread_One_Million/commit/ecc4c48). Candidata para avaliação do proprietário. Nenhum lançamento em loja, publicidade real ou APK. [Manual](MANUAL_DO_JOGADOR.md) · [Checklist](CHECKLIST_PUBLICACAO.md) · [Galeria](docs/v0190)

## Auditoria por gravidade

| Gravidade | Achado | Tratamento e evidência |
|---|---|---|
| Alta | Dados inconsistentes podiam chegar à simulação. Não havia recuperação portátil. | Save 26 com checagem de estrutura, versão, inventários e IDs, aviso, exportação, confirmação e cópia local. Testes com JSON corrompido, versão futura, caixa duplicada, contagens inválidas e resgate repetido. |
| Alta | Parâmetro de URL permitia carregar SDK externo sem aprovação. | Removido o carregamento pela URL. Simulação cancelada manteve R$ 550 e a completa ativou 90 s de bônus. Intervalo observado de 41,2 s após expirar. |
| Média | Outro toque podia interferir na direção do joystick. | Controle por identificador. Duas entradas de toque, abertura de painel e retorno com eixos zerados. |
| Média | Atualização desnecessária de menus, áudio e caminhos. | HUD a cerca de 10 Hz, cache de até 384 rotas, pausa de áudio e limitação de tons repetidos. Efeitos, visibilidade por câmera e limite de resolução preservados. |
| Média | Instruções iniciais e recursos avançados apareciam fora de contexto. | Ajuda por etapa, detalhes condicionais e dicas para novas partidas. |
| Visual | Indicadores próximos às bordas, sobreposição de avisos e rigidez dos compradores. | Margens de visibilidade, avisos móveis reposicionados e balanço do tronco articulado ao passo. Mantidos os sprites, os pés como referência de profundidade e o limite de zoom de 20%. |

Nenhum erro crítico observado nas execuções relatadas. Os resultados não garantem ausência de defeitos em outras combinações de equipamentos, versões ou navegadores.

## Evidências de integração

- 56 testes na base e **59 de 59** na candidata. O teste das onze receitas verificou coleta, processamento, expositor correto, pedido, espera sem operador, pagamento físico e coleta. Uma unidade de cada categoria somou R$ 265. A blusa estampada consumiu uma blusa comum.
- Regressões cobrem bloqueio até 16 equipamentos, pagamentos parciais, colisões, troca de receitas, caixas e devoluções, contratos simultâneos e pagamento final, VIP, delivery, suspensão salarial, propriedade, missões, prêmios e intervalo do tênis. O caixa continua exigindo coleta manual.
- A simulação prolongada executou **7.200 segundos ativos**, oito fechamentos e oito recargas com sete funcionários. Foram 539 atendimentos, incluindo 39 VIPs, pico de cinco clientes, 57 registros comerciais e nenhuma dívida ao final. O mês das missões avançou para 9. A validação periódica não detectou estoque negativo ou posição inválida dos especialistas.
- O heap JavaScript medido após coleta de lixo passou de 3.765.036 bytes no primeiro fechamento para 5.476.084 no oitavo. O JSON passou de 86.589 para 117.594 caracteres. O livro de transações permaneceu em 400 entradas. Contratos e históricos cresceram. Monitorar partidas mais longas e a cota do navegador. O heap não mede toda a memória gráfica.
- Chromium em Linux, 120 intervalos por teste em tempo real. Em 1366 × 768, 60,0 FPS, mediana de 16,7 ms e percentil 95 de 16,8 ms. Em 390 × 844 emulado, 60,0 FPS, mediana e percentil 95 de 16,7 ms. As duas horas foram aceleradas, sem renderizar cada passo. Não foram duas horas de medição contínua de FPS.
- Testes de teclado, mouse, roda, áudio, joystick, multitoque, suspensão e retomada com Playwright. Cancelar anúncio não creditou dinheiro. Após três retomadas havia uma faixa em reprodução. O comando de silêncio pausou ambas. Sem erros de console nas verificações finais.
- Painéis de equipe, objetivos, melhorias, contratos, embalagem e ajuda em sete idiomas e nove tamanhos, incluindo 1920 × 1080, 1366 × 768, 1280 × 720, 2560 × 1440, 625 × 525, 390 × 844, 360 × 740, 844 × 390 e 568 × 320. Limites externos dentro da tela e nenhuma chave ausente nos fluxos exercitados. Idioma alemão persistiu na recarga. Não houve revisão linguística humana de todas as frases.

## Partidas e integridade

O navegador gerou partidas nos commits 580a560, 24c6d1d, 39e8fcc, 369e992, b4dd104, 9676c75, 20cf244, 81ec20a, 18cce61 e ecc4c48, da v0.17.5 à v0.18.8. Todas preservaram R$ 712 e R$ 63 investidos no primeiro estoque, com cópia exata do JSON anterior. Eram amostras preparadas, sem reproduzir toda combinação possível de inventário antigo.

A importação pelo seletor do navegador restaurou R$ 550 e preservou R$ 811 na cópia anterior. JSON danificado permaneceu intacto, com gravação bloqueada. Compra da fábrica antes das expansões manteve aluguel zero após recarregar. A rota longa também comprou o imóvel depois das duas expansões. O checksum detecta danos acidentais. Não impede alterações deliberadas. Encerramento forçado entre gravações ainda pode perder os últimos segundos.

## Economia

Primeiro crédito em 59,85, 34,85, 34,40, 59,85 e 34,85 segundos ativos. Média de **44,76 s** em cinco percursos roteirizados, com os R$ 550 iniciais. Uma rota sem assistir a anúncios priorizou o primeiro ajudante e resgatou missões. Completou a loja em 22 min 53 s, comprou a primeira expansão em 1 h 05 min 09 s, a segunda em 2 h 05 min 41 s e o imóvel em 4 h 22 min 11 s. Terminou com três funcionários, R$ 268,96 e nenhuma pendência. É uma estratégia automatizada específica, sem equipar as expansões nessa rota. Outra estratégia que antecipou investimentos ficou sem caixa. Recomenda-se orientar o jogador a reservar capital.

Os cenários abaixo isolam um ciclo de 900 s, com estoque inicial, jogador na coleta e sem anúncios, delivery ou resgates. Valores em reais.

| Cenário | Receita | Despesas | Resultado |
|---|---:|---:|---:|
| Um ajudante | 1.670 | 400 | 1.270 |
| Dois ajudantes | 2.630 | 550 | 2.080 |
| Loja original com atendente e dois ajudantes | 2.710 | 730 | 1.980 |
| Mesma loja em imóvel próprio | 2.710 | 480 | 2.230 |
| Avançada em instalação gradual | 5.589 | 8.109,17 | −2.520,17 |
| Avançada equipada | 6.522 | 1.230 | 5.292 |
| Sete funcionários, sem encomenda no mês | 6.522 | 1.880 | 4.642 |

Contrato separado de 15 itens, pronto em 339,6 s de 441 s e pago aos 346 s por R$ 180. Cenário de suspensão com atendimento manual quitou R$ 730 em 188 s. A primeira instalação exige capital, e a logística custa R$ 650 por mês mesmo ociosa. Preservados preços, salários e aluguéis. Testar mais perfis de compradores e ritmos de jogadores antes de rebalancear.

## Distribuição, arquivos e limites

- index.html, game.js, settings.js e settings.css integram ajuda, controles e backups. save.js valida e migra. ads.js, audio.js, movement.js, depth.js, render.js, goals-ui.js e team-ui.js ajustam integração e apresentação.
- tests/architecture.test.cjs contém as regressões. tests/start-route.js, progression-route.js, economy-scenarios.js e endurance.js são roteiros para perfil descartável. Não execute esses roteiros em um perfil com progresso real.
- tools/build_pc.py, tools/build_web.py e .github/workflows/pc-build.yml preparam o pacote. Os arquivos de documentação, instruções e regras foram atualizados. Nenhum asset visual aprovado foi substituído.
- 150 imagens raster verificadas, incluindo personagens, clientes, cenários, roupas, acessórios, embalagens, 16 vistas de compradores e 16 de especialistas. O HTML extraído incorporou 157 recursos. O teste decodificou as 82 imagens carregadas do manifesto e as vistas dos especialistas, com 49 conquistas disponíveis. ZIP íntegro, contendo JOGAR.html, INICIAR_JOGO.bat e LEIA-ME_PC.txt. Teste em perfil limpo com servidor local para o documento, requisições auxiliares bloqueadas e navegador offline após carregar.
- Permanecem pendentes abertura direta via file e BAT no Windows, Android físico, avaliação manual longa e inspeção quadro a quadro de cada acessório em todas as direções. O teste de toque foi emulado. Não foi gerado APK. Não se comprovou licença de redistribuição das faixas Ateliê ao Sol, Janelas Abertas, Fim de Tarde ou dos efeitos em assets/audio. Confirmar licenças antes de publicar.

## Capturas reais do Chromium

As cenas avançadas usam estados preparados no jogo em execução. Os arquivos abrem em tamanho integral.

| Tela | Tela |
|---|---|
| [1. Abertura](docs/v0190/01.jpg)<br><img src="docs/v0190/01.jpg" width="380" alt="Abertura"> | [2. Seleção de personagem](docs/v0190/02.jpg)<br><img src="docs/v0190/02.jpg" width="380" alt="Seleção de personagem"> |
| [3. Fábrica inicial](docs/v0190/03.jpg)<br><img src="docs/v0190/03.jpg" width="380" alt="Fábrica inicial"> | [4. Loja completa](docs/v0190/04.jpg)<br><img src="docs/v0190/04.jpg" width="380" alt="Loja completa"> |
| [5. Produção avançada](docs/v0190/05.jpg)<br><img src="docs/v0190/05.jpg" width="380" alt="Produção avançada"> | [6. Estampagem](docs/v0190/06.jpg)<br><img src="docs/v0190/06.jpg" width="380" alt="Estampagem"> |
| [7. Calçados](docs/v0190/07.jpg)<br><img src="docs/v0190/07.jpg" width="380" alt="Calçados"> | [8. Bolsas e mochilas](docs/v0190/08.jpg)<br><img src="docs/v0190/08.jpg" width="380" alt="Bolsas e mochilas"> |
| [9. Embalagem](docs/v0190/09.jpg)<br><img src="docs/v0190/09.jpg" width="380" alt="Embalagem"> | [10. Expedição](docs/v0190/10.jpg)<br><img src="docs/v0190/10.jpg" width="380" alt="Expedição"> |
| [11. Comprador externo](docs/v0190/11.jpg)<br><img src="docs/v0190/11.jpg" width="380" alt="Comprador externo"> | [12. VIP](docs/v0190/12.jpg)<br><img src="docs/v0190/12.jpg" width="380" alt="VIP"> |
| [13. Contratos](docs/v0190/13.jpg)<br><img src="docs/v0190/13.jpg" width="380" alt="Contratos"> | [14. Finanças](docs/v0190/14.jpg)<br><img src="docs/v0190/14.jpg" width="380" alt="Finanças"> |
| [15. Fábrica própria](docs/v0190/15.jpg)<br><img src="docs/v0190/15.jpg" width="380" alt="Fábrica própria"> | [16. Missões](docs/v0190/16.jpg)<br><img src="docs/v0190/16.jpg" width="380" alt="Missões"> |
| [17. Troféus](docs/v0190/17.jpg)<br><img src="docs/v0190/17.jpg" width="380" alt="Troféus"> | [18. Especialistas](docs/v0190/18.jpg)<br><img src="docs/v0190/18.jpg" width="380" alt="Especialistas"> |
| [19. PC](docs/v0190/19.jpg)<br><img src="docs/v0190/19.jpg" width="380" alt="PC"> | [20. Toque emulado](docs/v0190/20.jpg)<br><img src="docs/v0190/20.jpg" width="220" alt="Toque emulado"> |
| [21. Ajuda e backups](docs/v0190/21.jpg)<br><img src="docs/v0190/21.jpg" width="220" alt="Ajuda e backups"> |  |
