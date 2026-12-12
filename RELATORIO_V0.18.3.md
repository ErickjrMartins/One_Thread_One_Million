# Fashion Factory v0.18.3 • Prompt 03/09

Base recuperável em 369e992, merge do PR #3. A produção avançada agora tem nove compras graduais e seis produtos. A distribuição continua sem máquinas. O save 20 preserva o progresso e cria backup do formato anterior.

## Acesso

A marcação mede 162 × 65 em lugar de 280 × 117, redução de 67,9% na área do quadro. O raio de pagamento continua em 58. O cadeado impede débitos até que as 16 instalações originais estejam pagas e concluídas. A animação de disponibilidade não concede a área. A compra continua custando R$ 5.000.

![Marcador com 12 de 16 instalações](docs/v0183/bloqueio.png)

[Ver marcador em tela móvel de 390 × 844](docs/v0183/mobile.png)

## Produção e arte

As duas imagens enviadas serviram de referência para gerar um atlas adaptado. Os 16 sprites WEBP transparentes em assets/v0183 são recortes dessa adaptação. O estoque de calçados representa couro e solados juntos. Os três modelos compartilham o expositor. Bolsas e mochilas têm expositores próprios. As imagens abaixo usam um estado de teste abastecido para mostrar o conteúdo de cada setor.

![Prensa e blusas estampadas](docs/v0183/prensa.png)

![Estoque, máquina e três modelos de calçados](docs/v0183/calcados.png)

![Tecido resistente, máquina e expositores de bolsas e mochilas](docs/v0183/bolsas.png)

## Testes

- 15 testes passaram com node --test tests/architecture.test.cjs. A suíte cobre regressão, pré-requisitos, instalação em andamento, área adquirida no formato 19, compras parciais, consumo de blusas, falta de solados, troca de receita durante fabricação, recarga, melhorias, limites de saída e exposição, preços, pedidos virtuais e anúncios.
- No Chromium, as nove instalações tiveram rota da entrada até a interação e de volta ao caixa. Um cliente percorreu a loja, recolheu uma mochila, pagou R$ 50 no balcão e saiu. O teste das cinco linhas originais confirmou produção, espera sem atendente, atendimento e coleta manual.
- Os sete idiomas foram alternados com o menu aberto, sem chaves ausentes na execução. O teste de controles confirmou D, seta direita, zoom e joystick por toque emulado. Nenhum erro de console observado.
- Em 90 chamadas de draw no Chromium Linux, a cena de regressão registrou mediana de 4 ms e percentil 95 de 4,5 ms. São tempos da chamada de desenho, sem medir composição final nem desempenho em aparelho físico.
- ZIP validado. O HTML extraído foi servido localmente com requisições auxiliares bloqueadas. Em modo offline o vídeo simulado concedeu 90 segundos. Após avançar o relógio em passos de 50 ms, a velocidade retornou a 150 e o prazo restante após recarga foi de 48,3 segundos. A suíte também verificou anúncios em dinheiro durante o bônus.

## Limites

Windows pelo atalho, Android físico e publicidade real do provedor seguem sem validação. O teste offline usou HTTP local por restrição do navegador a file://. Os ajudantes atuais mantêm as tarefas originais. Não foram ativados contratos, embalagem, VIP, salários, aluguel ou missões. O Prompt 04/09 aguarda aprovação.
