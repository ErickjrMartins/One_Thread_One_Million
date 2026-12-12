# Fashion Factory v0.18.7 • Objetivos e recompensas

Base recuperável [81ec20a](https://github.com/ErickjrMartins/One_Thread_One_Million/commit/81ec20a), após o PR 7. Abra a prancheta abaixo da carteira e escolha uma aba. O ponto vermelho indica prêmios. O resgate coletivo inclui todas as abas e meses anteriores.

## 32 missões principais

Valores em reais, na mesma ordem das metas.

| Capítulo | Metas | Prêmios |
|---|---|---|
| Primeiros passos | Estoque, máquina, 10 peças, expositor, caixa, 10 vendas | 30, 50, 75, 50, 75, 100 |
| Crescimento | Primeiro ajudante, segundo ajudante, atendente, 3 linhas, 100 vendas, 16 instalações originais | 100, 150, 150, 200, 300, 500 |
| Produção avançada | Área, prensa, 20 estampadas, máquina de calçados, 30 calçados, máquina de bolsas, 20 bolsas ou mochilas, 9 instalações | 500, 200, 250, 300, 400, 300, 400, 750 |
| Distribuição | Área, embaladora, 10 caixas, 1 contrato, 5 contratos, 5 VIPs | 500, 500, 300, 750, 1.000, 500 |
| Empresário de sucesso | 1 mês, aluguel ou imóvel próprio, 5 folhas pagas, compra do imóvel, duas expansões equipadas, R$ 100.000 recebidos | 100, 100, 300, 1.000, 1.500, 2.500 |

## Desafios

A cada 15 minutos ativos, quatro objetivos de R$ 25 e bônus de R$ 200 pelo conjunto. O limite mensal é R$ 300. A seleção alterna compra inicial, deslocamento, tempo ativo, visita a setores, coleta de rolos, produção, vendas, reposição, coleta de dinheiro, delivery pronto para entrega, produção premium, caixas e contratos prontos. Metas incompletas podem voltar com quantidade menor.

| Especial opcional | R$ |
|---|---:|
| 3 perfis de compradores atendidos em contratos | 300 |
| 100 produtos premium | 250 |
| 50 calçados vendidos | 200 |
| 25 caixas | 250 |
| 10 clientes VIP | 250 |
| 1 mês lucrativo | 100 |
| Regularizar todas as pendências | 100 |

## 45 conquistas

| Família | Bronze • R$ 100 | Prata • R$ 400 | Ouro • R$ 1.000 |
|---|---:|---:|---:|
| Mestre da produção | 100 | 1.000 | 10.000 |
| Estampagem | 50 | 250 | 1.000 |
| Calçados | 50 | 250 | 1.000 |
| Acessórios | 50 | 250 | 1.000 |
| Mestre das vendas | 100 | 1.000 | 10.000 |
| Rei da distribuição | 5 | 25 | 100 |
| Delivery | 10 | 50 | 200 |
| Atendimento VIP | 10 | 50 | 200 |
| Empresário de sucesso • receitas em R$ | 10.000 | 100.000 | 1.000.000 |
| Empregador exemplar • folhas quitadas | 5 | 20 | 50 |
| Administrador • meses lucrativos | 5 | 20 | 50 |

Cada troféu exclusivo paga R$ 100. Os 12 marcos são primeira venda, contratação, loja completa, primeira expansão, produção avançada completa, central comercial completa, primeiro contrato, primeiro VIP, fábrica própria, duas expansões compradas, oito máquinas de produção no máximo e os outros 44 troféus.

## Verificação

- 39 testes antes da alteração e 47 de 47 depois, com node --test tests/architecture.test.cjs. Incluem 12 meses financeiros, quatro renovações com bônus pendente, migração, todos os troféus, eventos, falha de gravação e resgates repetidos.
- Chromium com toque simulado, 390 × 844 e desktop. Sete idiomas sem chaves ausentes no painel. Após resgatar em lote, a recarga manteve R$ 7.705 na simulação e recusou novo pagamento. Abas verificadas também em 568 × 320 e 844 × 390.
- Regressão em Chromium com produção, atendimento, coleta, ajudantes, zoom e joystick sem erros de console. Em 90 desenhos de teste, mediana de 4,6 ms e percentil 95 de 6,9 ms. A medição cobre draw(), não o quadro completo.
- ZIP verificado com zipfile. JOGAR.html carregado por servidor local com requisições auxiliares bloqueadas e navegador offline após carregar. As imagens dos 45 cartões foram decodificadas. Bônus do tênis de 90 segundos e intervalo de publicidade conferidos.
- PNG individuais otimizados até 116 px em assets/goals. Usados mission_clipboard, reward_gift, calendar_badge, employee_badge, production_trophy, sales_medal, dispatch_trophy, vip_star, finance_bronze, finance_silver, finance_gold e factory_trophy. Atlas fora do jogo.

## Limites e pendências

Históricos antigos truncados permitem reconhecer apenas valores comprovados. O cálculo inicial usa o maior subtotal documentado por tipo entre fontes sobrepostas. Estatísticas ausentes começam em zero. A partir do save 24 os contadores continuam sem depender da retenção dos relatórios. Vendas seguem as unidades de loja e delivery. Contratos têm contagem separada. Os prêmios contam no resultado financeiro do mês, mas ficam fora da meta de receita comercial.

R$ 25 por recorrente, valores especiais e R$ 100 por exclusivo são escolhas iniciais de configuração. Não houve alteração de preços, salários ou aluguel. Faltam validação física em Android e Windows e avaliação de longo prazo da economia. O Prompt 08 depende de aprovação.

## Capturas de partidas simuladas

![Prancheta lateral](docs/v0187/inicio.png)
![Principais](docs/v0187/principais.png)
![Troféus e níveis](docs/v0187/trofeus.png)

<img src="docs/v0187/mensais.png" width="330" alt="Recorrentes"> <img src="docs/v0187/especiais.png" width="330" alt="Especiais">
