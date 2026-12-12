# Fashion Factory v0.18.8 • Equipe e economia

Base recuperável [18cce61](https://github.com/ErickjrMartins/One_Thread_One_Million/commit/18cce61), após o PR 8. A versão mantém os três cargos originais e integra os novos à carteira.

## Contratação e trabalho

| Especialista | Taxa | Salário por 900 s | Velocidade base | Requisito e tarefa |
|---|---:|---:|---:|---|
| Lia • operadora | R$ 1.000 | R$ 250 | 155 | Máquina avançada e fonte de insumos. Leva blusas, kits de calçados e tecido resistente. |
| Caio • repositor | R$ 1.200 | R$ 250 | 160 | Expositor avançado. Distribui os seis produtos e respeita o espaço compartilhado dos calçados. |
| Bia • embaladora | R$ 1.500 | R$ 300 | 170 | Estoque vazio e embaladora. Segue o pedido prioritário ou o produto selecionado para um lote. |
| Davi • expedidor | R$ 1.800 | R$ 350 | 165 | Embaladora e expedição. Leva caixas lacradas ao estoque, sem cobrar o comprador. |

Cada área precisa estar comprada. A carteira permite pagamento integral. O marcador aceita parcelas após confirmação do salário. A pausa voluntária é remunerada. A tolerância por atraso continua em 120 segundos. A suspensão mantém a carga. A retomada não cobra nova taxa.

| Nível | Capacidade | Velocidade sobre a base | Custo em R$ |
|---|---:|---:|---:|
| 1 | 3 | 100% | contratação |
| 2 | 5 | 115% | 500 |
| 3 | 8 | 130% | 1.000 |
| 4 | 11 | 145% | 1.800 |
| 5 | 15 | 160% | 3.000 |

Uma caixa lacrada ocupa dois espaços. Os salários permanecem fixos. Cada melhoria é uma compra independente.

## Automação

A busca alterna máquinas, favorece prateleiras vazias e concede uma reserva de coleta por até 100 s. A movimentação usa os corredores e o mesmo teste de colisão do jogador. A equipe verifica novamente o saldo da origem e o espaço no destino. Uma intervenção manual pode reduzir ou cancelar a coleta. A entrega parcial mantém o excedente com o trabalhador. Uma mudança de contrato devolve peças incompatíveis à bandeja. Sem demanda, a embaladora espera.

A operadora protege duas blusas entre varejo e saída da máquina. Os modos loja, equilibrado e contratos protegem até três, duas e uma unidade por produto para varejo. O jogador controla receitas, aceitação e entrega comercial e coleta no caixa.

As novas missões pagam R$ 150 por contratação especializada, R$ 100 pela primeira melhoria e R$ 400 pela equipe de sete. Os quatro troféus pagam R$ 100 cada. Equipe completa exige sete vínculos. Produção automatizada exige produção avançada com insumos automatizados. Especialista em logística exige dez caixas armazenadas pelo expedidor. Mestre da automação exige os quatro especialistas no nível 5.

## Simulações econômicas

Valores em reais. Os resultados são observações com semente fixa, sem resgates, publicidade ou delivery. Não representam médias de jogadores. O roteiro em [tests/economy-scenarios.js](tests/economy-scenarios.js) roda em perfil descartável no Chromium com passo de 0,1 s. Carregue o script após a introdução com o jogo pausado e execute measureFactory para cada código. O roteiro substitui o estado da partida de teste.

| Cenário | Segundos | Receitas | Despesas | Resultado | Observação |
|---|---:|---:|---:|---:|---|
| A • início | 131 | 20 | 550 | −530 | Um atendimento, R$ 20 disponíveis após os investimentos. |
| B • cinco linhas e três funcionários | 900 | 2.710 | 730 | 1.980 | 68 atendimentos. |
| C • instalação gradual, código stages | 900 | 5.589 | 8.109,17 | −2.520,17 | 73 atendimentos. Um equipamento instalado a cada 75 s. |
| C • avançada equipada | 900 | 6.522 | 1.230 | 5.292 | 72 atendimentos e 97 itens avançados vendidos. |
| D • contrato isolado | 346 | 180 | 0 | 180 | 15 itens, prontos em 339,6 s de 441 s. Recebimento presencial após a preparação. |
| E • sete funcionários | 900 | 6.522 | 1.880 | 4.642 | 72 atendimentos, sem pendências. |
| F • recuperação | 188 após suspensão | 730 | 730 | 0 | 16 atendimentos até liquidar as quatro pendências no segundo 1.208. |

O início usa os R$ 550 reais para estoque, máquina, expositor e caixa (100 + 180 + 150 + 120). As demais partidas partem de instalações anteriores e prateleiras abastecidas. Nos ensaios de varejo o jogador permanece no caixa. Em F começa sem saldo e atende manualmente, quitando as contas conforme o dinheiro entra. Em D a capacidade das máquinas participantes foi preparada para 11 peças e o varejo ficou fora do ensaio. A folha ainda não venceu. Em E a equipe comercial recebe salário mesmo sem contrato. A comparação separa receita de vendas e pagamentos comerciais.

### Investimento e gargalos

- Em C gradual a área já estava comprada. Os nove equipamentos custam R$ 4.700 e os dois vínculos R$ 2.200. A receita maior não recuperou esse investimento no primeiro mês. Com a área de R$ 5.000, o investimento completo é R$ 11.900. A diferença operacional entre C equipada e B foi R$ 3.312 por mês. Se repetida, cobriria o investimento em cerca de 3,6 meses de operação plena.
- A distribuição custa R$ 8.000, os equipamentos R$ 4.000 e os dois vínculos R$ 3.300. A equipe comercial acrescenta R$ 650 por mês. O pedido isolado de R$ 180 não cobre sozinho essa folha. Percursos longos e pouca capacidade limitam o volume. A contratação gradual evita antecipar despesas.
- A prensa disputa blusas com o varejo. A reserva ajuda a preservar a loja. A produção leva de 3 a 5 s por peça avançada no nível inicial, com venda de R$ 20 a R$ 50. Receita escolhida, viagens e tamanho dos lotes limitam o retorno.
- Nenhum preço anterior mudou. O imóvel original custa R$ 15.000 e elimina R$ 250 mensais, equivalentes a 60 meses de aluguel. As expansões permanecem próprias. O limite inicial de três clientes comuns foi mantido. Com a loja completa e atendente ativo, quatro vagas elevaram o resultado de B de R$ 1.900 para R$ 1.980 e de E de R$ 4.396 para R$ 4.642. O pico foi de quatro comuns e um VIP. Seis e oito vagas ficam pendentes de validação.

## Verificação e assets

- 47 testes antes e 56 após, todos aprovados com node --test tests/architecture.test.cjs. Incluem permissões, parcelas, níveis, salários, suspensão, carga em trânsito, recarga, concorrência com o jogador, dois contratos, prioridade, devolução, limites de clientes e migração do save 24.
- Sete idiomas no painel, sem chaves ausentes ou erros de console no Chromium. Toque simulado em 390 × 844, joystick, câmera, zoom, produção e coleta verificados. Em 90 amostras de desenho da regressão a mediana foi 4,5 ms e o percentil 95 foi 5 ms. A medição não inclui um quadro completo nem garante 60 FPS.
- ZIP validado com zipfile. JOGAR.html foi carregado por servidor local, com requisições secundárias bloqueadas e o navegador offline após carregar. As 16 imagens foram decodificadas. Verificados 49 troféus e a duração de 90 segundos do bônus do tênis.
- Os 16 PNG de assets/team usam os quatro IDs de CONFIG.team.roles e as vistas front, back, left e right. O desenho articula pernas, tronco, inclinação de coleta e carga com profundidade. O atlas ficou fora do jogo.
- Os testes econômicos são roteiros controlados. Não houve teste físico em Windows ou Android nem avaliação prolongada com todas as modalidades simultâneas. O Prompt 09 não foi iniciado.

## Capturas de testes

![Marcador de contratação](docs/v0188/marcadores.png)
![Contratação pela carteira](docs/v0188/contratar.png)
![Equipe](docs/v0188/equipe.png)
![Repositor em transporte](docs/v0188/producao.png)
<img src="docs/v0188/celular.png" width="340" alt="Equipe em tela móvel">
