# Fashion Factory v0.18.6 • Prompt 06/09

Base recuperável em 20cf244, merge do PR #6. A nova carteira lateral abre cinco abas e pausa a simulação. O mês tem 900 segundos ativos. Saves anteriores começam com um mês completo, sem cobranças retroativas. O formato interno é o 23.

## Painel e vencimentos

![Resumo com saldo, caixa e previsão](docs/v0186/resumo.png)

O fechamento usa os acumuladores do período, mesmo depois que os lançamentos deixam o histórico recente. O jogador consulta os últimos 12 relatórios em Histórico. As vendas comuns e VIP só entram no saldo após a coleta.

[Histórico em tela de 390 × 844](docs/v0186/historico-mobile.png)

## Funcionários e aluguel

Os dois ajudantes recebem R$ 150 cada e o atendente recebe R$ 180 por mês completo. A taxa de contratação permanece separada. O salário considera apenas os segundos trabalhados, incluindo a tolerância de 120 segundos. Funcionários suspensos preservam seus itens. O jogador pode assumir o atendimento.

![Salários atrasados](docs/v0186/salarios.png)

![Alertas de suspensão sobre os três funcionários](docs/v0186/suspensao.png)

O aluguel é de R$ 250 por mês apenas para a fábrica original. A prioridade é salário antigo, aluguel antigo, salário novo e aluguel novo. Uma obrigação que não cabe no saldo permanece inteira. As demais continuam sendo examinadas. Antes da abertura da loja, as cobranças preservam o valor ainda necessário para concluir a linha de saias e o primeiro caixa. Essa reserva evita que um mês ocioso consuma a única fonte inicial de capital.

![Regularização das contas](docs/v0186/pendencias.png)

## Aquisição definitiva

O preço é R$ 15.000, com aluguel regularizado e confirmação. As duas expansões são independentes e não geram aluguel.

![Confirmação de compra](docs/v0186/confirmacao.png)

![Imóvel adquirido](docs/v0186/propriedade.png)

Na partida preparada para as capturas, a simulação registrou R$ 18.400 em entradas, quitou R$ 730 em obrigações e comprou a fábrica por R$ 15.000. Após recarregar, o saldo era de R$ 2.670, a fábrica continuava adquirida e os três funcionários estavam ativos. Os R$ 120 no balcão permaneceram separados.

## Verificação

- Os 29 testes anteriores passaram na base. A suíte ampliada passou nos 39 casos. Uma simulação percorreu 12 ciclos completos com falta de saldo, pagamentos e recargas. O 13º fechamento verificou o limite dos relatórios.
- Foram testados zero a três contratados, primeiro salário proporcional, tolerância, retomada, prioridade, pagamento integral e individual, alertas, compra única, migração, caixa manual e VIP. O teste com 600 lançamentos preservou R$ 6.000 de receita e R$ 5.750 de lucro. A penalidade de delivery foi limitada ao saldo.
- As regressões incluíram progressão dos 16 equipamentos, produção avançada, caixas, contratos, atendimento, publicidade, controle de teclado, joystick emulado e zoom. Os nove eventos financeiros foram verificados sem repetição após recarga.
- No Chromium Linux, o painel pausou a partida, aceitou os sete idiomas e coube em 390 px sem rolagem horizontal. A tela inicial e o vídeo de teste não avançaram o relógio. Os testes com eventos simulados de visibilidade e congelamento interromperam e retomaram a contagem. Sem erros de console observados.
- O ZIP passou na verificação de integridade. O JOGAR.html extraído foi servido via HTTP local, com requisições auxiliares bloqueadas e conexão desativada após a entrega do documento. O teste offline confirmou o save 23 e o bônus de 90 segundos.

## Pendências

O comando de congelamento do Chromium em modo sem janela não emitiu eventos de ciclo de vida. A simulação dos eventos não substitui a validação no Android físico. O atalho de Windows e o provedor real de anúncios também permanecem sem validação. Missões, conquistas e novos funcionários não foram ativados. O Prompt 07/09 aguarda aprovação.
