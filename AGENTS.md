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

Na v0.19.0, preserve os IDs das áreas e reservas de world.js, os corredores entre setores e o formato de save 26. Use CONFIG.width apenas para a sala individual e WorldAreas.width(S) para o limite horizontal da câmera. Verifique uma compra parcial retomada e a coleta no caixa após abrir as duas expansões.

## Regras permanentes da produção avançada

- Mantenha NODES restrito aos 16 equipamentos originais. Exija cinco estoques, cinco máquinas, cinco expositores e caixa integralmente pagos, instalados e com a animação concluída. Não conte funcionários, melhorias ou extras. O marco libera a compra por R$ 5.000. Preserve áreas adquiridas, inclusive em saves anteriores à regra.
- Preserve o marcador compacto, o cadeado com contagem e o raio de pagamento de 58 unidades. Não debite parcelas enquanto houver requisito pendente.
- Mantenha PRODUCTS para as cinco linhas originais. Use ProductCatalog para comércio e inventário. Não reinicie job ao selecionar outra receita. Preserve os limites compartilhados, o consumo atômico e a cobrança no caixa.
- Separe o produto sneakers do bônus. Ao expirar o bônus, inicie o prazo de publicidade com tempo ativo e persista bootsNext. Teste a recarga antes e depois da expiração.

## Regras permanentes de embalagem

- Preserve os quatro IDs comerciais em CONFIG.packaging.order. Compras somente após aquisição da área comercial. Nunca inclua novos equipamentos comerciais na contagem dos 16 originais.
- Uma caixa lacrada tem um único dono por vez entre saída, jogador e expedição. Transfira o objeto identificado, preservando conteúdo, valor e vínculo contratual. A estimativa do balcão nunca entra no saldo.
- Respeite o peso da carga em carryCount e valide o conjunto completo em RecipeSystem.complete. Desempacotamento devolve tudo à bandeja persistente em uma operação.
- Teste migração do formato 20, recarga durante embalagem e transporte, limites de saída e prateleira, eventos e integridade dos produtos antes de alterar o fluxo.

## Contratos e clientes VIP

- Só ofereça contratos após adquirir a distribuição e concluir as quatro instalações comerciais. Use tempo de jogo ativo. Preserve preços congelados, prazos, IDs, reserva exclusiva e entrega parcial.
- Mantenha a caixa com cinco itens como padrão. Permita o saldo menor de uma encomenda específica. Desempacote a quantidade real. Nunca pague por caixas em trânsito ou apenas armazenadas.
- Após a primeira entrega, bloqueie o cancelamento. Na última, registre uma única transação contract via Economy.post com paymentId como claim. Grave retirada, estado, receita e estatísticas no mesmo snapshot.
- O VIP de varejo entra na fila da loja e paga no caixa original, inclusive o bônus. Preserve a independência entre VIP, delivery e contratos. Teste uma recarga após a primeira caixa e outra após o pagamento.

## Finanças

- Use CONFIG.finance, Finance e Economy.post. S.playTime é a base do mês e da tolerância. Não use o horário do aparelho para gerar despesas. Registre o fechamento, as obrigações individuais e os débitos no mesmo snapshot.
- Preserve a ordem de cobrança de salários atrasados, aluguéis atrasados, salários novos e aluguel novo. Liquide cada obrigação por inteiro. Preserve o capital mínimo para concluir a primeira linha e o caixa. Nunca permita saldo negativo.
- Somente a área original alugada gera aluguel. Preserve a compra definitiva, independente das expansões. Um funcionário suspenso mantém cargo, carga e melhorias, não trabalha nem acumula salário pelo intervalo de suspensão.
- Registre receitas da loja e do VIP apenas quando coletadas. Não derive totais dos históricos limitados. Preserve o primeiro mês completo para saves anteriores à v0.18.6. Rode a simulação de pelo menos 12 meses e confira os eventos após recarga.

## Objetivos e prêmios

- Preserve IDs de objetivos e transações entre idiomas, migrações e recargas. Use GoalConfig e MissionSystem.claim. Grave progresso, saldo e resgates juntos. Nunca credite por abrir um painel ou assistir a um anúncio de missão.
- Mantenha quatro desafios por mês ativo, compatíveis com a partida. Preserve prêmios vencidos pelo jogador, inclusive o bônus, e expire somente tarefas mensais incompletas.
- Conte produção nas máquinas e receita comercial no crédito efetivo. Preserve a equivalência entre imóvel próprio e a primeira meta de aluguel. Não exija desafios para avançar.
- Teste a migração de saves 23, resgates repetidos, falta de armazenamento, troca de idioma e viradas de mês. Preserve os 12 PNG individuais de assets/goals e a execução offline.

## Especialistas e automação

- Preserve os quatro IDs de CONFIG.team, o vínculo somente após pagamento integral e os cinco níveis calculados sobre a base. Pausar voluntariamente mantém a folha. Suspender por inadimplência libera a tarefa sem descartar carga.
- Revalide origem e destino em cada transferência. Conte caixas em trânsito no cálculo do saldo do contrato e preserve a reserva até a entrega. Mantenha a seleção de receitas e as decisões de aceitar, entregar e recolher dinheiro com o jogador.
- Use os PNG de assets/team, animação articulada e SceneDepth. Não mova personagens entre salas sem percorrer o corredor.
- Preserve os resgates do save 24. Confira prioridade, pausa, recuperação salarial e recarga durante transporte. Use os cenários de tests/economy-scenarios.js somente em perfil descartável. Não amplie demanda sem medir filas e produção.

## Candidata v0.19.0

- Preserve a validação antes e depois da migração. Nunca substitua uma partida ilegível sem confirmação. Exija backup anterior à importação e valide os dados sem avaliar código.
- Use perfis descartáveis nos testes que alteram o armazenamento. Confira os onze produtos até a coleta, a recarga mensal e a integridade do ZIP.
- Mantenha a publicidade simulada. Qualquer integração externa, distribuição ou publicação requer autorização do proprietário.

## Android 1.0.0

- Preserve o applicationId de produção, a origem do WebView, as chaves de armazenamento e o código crescente de versão. Leia ANDROID_BUILD.md. Compile com o Gradle Wrapper em android e compare os recursos com tools/build_android.py --verify.
- Mantenha a loja simulada e os SDKs de demonstração restritos às variantes de teste. Nunca inclua segredos, chaves de assinatura ou senhas no Git. Valide o AAB com bundletool e confira o manifesto final.
