# Fashion Factory v0.18.5 • Prompt 05/09

A base recuperável é 9676c75, merge do PR #5. A versão acrescenta quatro perfis comerciais, propostas presenciais, reservas, retirada, histórico e visitas VIP de varejo. O save 22 preserva a expedição do formato 21.

## Compradores e painel

Os 16 PNGs direcionais de Fashion_Factory_Prompt_05_Assets.zip estão em assets/v0185. O jogo seleciona a vista, articula as pernas e ajusta o tronco conforme a passada. São animações geradas em Canvas a partir das poses fornecidas. Os clientes originais continuam com seus ciclos anteriores.

![Moda Aurora no balcão](docs/v0185/balcao.png)

Outros perfis na central comercial — [Grupo Horizonte](docs/v0185/corporate_buyer.png), [Equipe Veloz](docs/v0185/sports_representative.png) e [Maison Estrela](docs/v0185/vip_buyer.png).

![Proposta e valores congelados](docs/v0185/proposta.png)

[Prancheta em tela de 390 × 844](docs/v0185/mobile.png)

## Reserva, retirada e caixa

A prioridade direciona a embalagem e reserva mercadorias compatíveis. A caixa final pode conter de uma a quatro peças. A entrega é presencial e persistida por caixa. A transação final usa uma chave estável. Na simulação capturada, a Moda Aurora pediu 24 peças em cinco caixas. O subtotal de R$ 660 e o bônus de R$ 165 resultaram em um crédito de R$ 825.

![Retirada na expedição](docs/v0185/retirada.png)

O VIP da loja possui estrela e relógio de bônus. O pagamento passa pelo balcão da loja, sem crédito direto no saldo. O entregador online mantém seu fluxo.

![Atendimento VIP no caixa original](docs/v0185/vip.png)

## Verificação

- Os 20 testes da base passaram antes da edição. A suíte final com 29 testes passou em 12 execuções consecutivas. Os casos novos cobrem bloqueio, navegação, ofertas, dois contratos, preços congelados, perfil VIP, prazos, reserva exclusiva, recusa, cancelamento, expiração e retomada.
- Uma encomenda de 17 produtos gerou três caixas completas e uma com duas unidades. Após uma entrega, recarga e conclusão, houve um único crédito de R$ 204. A migração do formato 21 manteve uma caixa armazenada e outra em transporte.
- No Chromium, os quatro perfis chegaram ao balcão. O painel funcionou com os sete idiomas e em largura de 390 px. A simulação usou estoque preparado e relógio acelerado. Não foram observados erros de console.
- A regressão incluiu fila sem atendente, coleta manual com atendente, cinco linhas originais, ajudantes, tecla D, seta direita, zoom e joystick por toque emulado. Os testes de produção avançada, anúncios, expedição e delivery também passaram.
- Em 90 chamadas de draw na cena VIP, mediana de 3,7 ms e percentil 95 de 4,2 ms. Na regressão executada junto do empacotamento, os valores foram 4,6 ms e 30,5 ms. São tempos da chamada de desenho em Chromium Linux e não incluem composição final da GPU.
- ZIP íntegro. O HTML extraído foi servido localmente com requisições auxiliares bloqueadas. Após a entrega do documento, o teste sem rede verificou sprites incorporados, vídeo simulado, bônus de 90 segundos e espera de 43,7 segundos após recarregar.

## Pendências

Ainda falta validar o atalho em Windows, Android físico e anúncios reais. Os prazos e bônus são configuráveis e precisam de avaliação em partidas longas. As estatísticas registram contratos expirados separadamente das propostas que venceram sem aceite. Não foram implementados salários, aluguel, aquisição da fábrica, missões ou novos funcionários. O Prompt 06/09 aguarda aprovação.
