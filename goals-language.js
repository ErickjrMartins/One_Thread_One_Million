'use strict';

// Stable keys are independent of display language. PT, EN, DE, FR, ZH, JA, ES.
const GoalText={};
const goalTranslations={};
for(const line of `
empty|Nenhum troféu neste filtro|No trophies in this filter|Keine Trophäen für diesen Filter|Aucun trophée pour ce filtre|此筛选下没有奖杯|該当するトロフィーはありません|No hay trofeos en este filtro
title|Missões e conquistas|Missions & achievements|Missionen und Erfolge|Missions et succès|任务与成就|ミッションと実績|Misiones y logros
main|Principais|Story|Hauptziele|Principales|主线|メイン|Principales
monthly|Recorrentes|Monthly|Monatlich|Mensuelles|每月|月間|Mensuales
special|Especiais|Special|Spezial|Spéciales|特别|特別|Especiales
awards|Troféus|Trophies|Trophäen|Trophées|奖杯|トロフィー|Trofeos
all|Todas|All|Alle|Toutes|全部|すべて|Todas
production|Produção|Production|Produktion|Production|生产|生産|Producción
sales|Vendas|Sales|Verkäufe|Ventes|销售|販売|Ventas
trade|Contratos|Contracts|Verträge|Contrats|合同|契約|Contratos
finance|Finanças|Finances|Finanzen|Finances|财务|財務|Finanzas
areasTab|Expansões|Expansions|Erweiterungen|Extensions|扩建|拡張|Expansiones
done|Concluídas|Completed|Abgeschlossen|Terminées|已完成|達成済み|Completadas
claim|Resgatar|Claim|Abholen|Obtenir|领取|受け取る|Cobrar
claimAll|Resgatar tudo|Claim all|Alle abholen|Tout obtenir|全部领取|一括受取|Cobrar todo
claimed|Resgatada|Claimed|Abgeholt|Obtenue|已领取|受取済み|Cobrada
locked|Bloqueada|Locked|Gesperrt|Verrouillée|未解锁|未解除|Bloqueada
available|Disponível|Available|Verfügbar|Disponible|可领取|受取可能|Disponible
new|Novas missões do mês|New monthly missions|Neue Monatsziele|Nouvelles missions du mois|新月度任务|新しい月間ミッション|Nuevas misiones del mes
error|Falha ao salvar|Save failed|Speichern fehlgeschlagen|Échec de sauvegarde|保存失败|保存失敗|Error al guardar
bronze|Bronze|Bronze|Bronze|Bronze|铜|銅|Bronce
silver|Prata|Silver|Silber|Argent|银|銀|Plata
gold|Ouro|Gold|Gold|Or|金|金|Oro
1|Primeiros passos|First steps|Erste Schritte|Premiers pas|起步|はじめの一歩|Primeros pasos
2|Crescimento da fábrica|Factory growth|Fabrikwachstum|Croissance de l’usine|工厂成长|工場の成長|Crecimiento de la fábrica
3|Produção avançada|Advanced production|Fortgeschrittene Produktion|Production avancée|高级生产|高度な生産|Producción avanzada
4|Distribuição comercial|Commercial distribution|Großhandel|Distribution commerciale|商业配送|商業流通|Distribución comercial
5|Empresário de sucesso|Successful entrepreneur|Erfolgreicher Unternehmer|Entrepreneur à succès|成功企业家|成功した経営者|Empresario de éxito
rack|Comprar o primeiro estoque|Buy the first fabric rack|Erstes Stoffregal kaufen|Acheter le premier stock|购买首个布料架|最初の生地棚を購入|Comprar el primer almacén
machine|Instalar a primeira máquina|Install the first machine|Erste Maschine installieren|Installer la première machine|安装第一台机器|最初の機械を設置|Instalar la primera máquina
made|Fabricar produtos|Make products|Produkte herstellen|Fabriquer des articles|制造产品|商品を生産|Fabricar productos
display|Instalar o primeiro expositor|Install the first display|Erstes Verkaufsregal aufstellen|Installer le premier présentoir|安装首个货架|最初の陳列棚を設置|Instalar el primer expositor
checkout|Comprar o caixa|Buy the checkout|Kasse kaufen|Acheter la caisse|购买收银台|レジを購入|Comprar la caja
sold|Vender produtos|Sell products|Produkte verkaufen|Vendre des articles|出售产品|商品を販売|Vender productos
helper|Contratar o primeiro ajudante|Hire the first helper|Erste Hilfskraft einstellen|Recruter le premier assistant|雇用第一位助手|助手を1人雇用|Contratar al primer ayudante
helper2|Contratar o segundo ajudante|Hire the second helper|Zweite Hilfskraft einstellen|Recruter le deuxième assistant|雇用第二位助手|2人目の助手を雇用|Contratar al segundo ayudante
cashier|Contratar atendente|Hire a cashier|Kassenkraft einstellen|Recruter à la caisse|雇用收银员|レジ係を雇用|Contratar cajero
lines|Abrir linhas de produção|Open production lines|Produktionslinien eröffnen|Ouvrir des lignes de production|开通生产线|生産ラインを開放|Abrir líneas de producción
original|Completar a loja original|Complete the original shop|Ersten Laden fertigstellen|Terminer la boutique initiale|完成原店建设|最初の店を完成|Completar la tienda original
advanced|Comprar a produção avançada|Buy advanced production|Erweiterte Produktion kaufen|Acheter la production avancée|购买高级生产区|高度な生産区を購入|Comprar la producción avanzada
printer|Instalar a prensa|Install the press|Presse installieren|Installer la presse|安装印花机|プレス機を設置|Instalar la prensa
prints|Estampar blusas|Print shirts|Shirts bedrucken|Imprimer des hauts|制作印花衫|シャツに印刷|Estampar blusas
shoe|Instalar a máquina de calçados|Install the shoe machine|Schuhmaschine installieren|Installer la machine à chaussures|安装制鞋机|製靴機を設置|Instalar la máquina de calzado
shoes|Fabricar calçados|Make footwear|Schuhe herstellen|Fabriquer des chaussures|制作鞋子|靴を生産|Fabricar calzado
bag|Instalar a máquina de bolsas|Install the bag machine|Taschenmaschine installieren|Installer la machine à sacs|安装制包机|バッグ製造機を設置|Instalar la máquina de bolsos
bags|Fabricar bolsas e mochilas|Make bags and backpacks|Taschen und Rucksäcke nähen|Fabriquer des sacs et sacs à dos|制作包和背包|バッグとリュックを生産|Fabricar bolsos y mochilas
workshop|Equipar a produção avançada|Equip advanced production|Erweiterte Produktion ausstatten|Équiper la production avancée|配齐高级生产设备|高度な生産設備を揃える|Equipar la producción avanzada
distribution|Comprar a distribuição|Buy distribution|Vertrieb kaufen|Acheter la distribution|购买配送区|流通区を購入|Comprar la distribución
packing|Instalar a embaladora|Install the packer|Packmaschine installieren|Installer l’emballeuse|安装包装机|包装機を設置|Instalar la embaladora
boxes|Preparar caixas|Pack boxes|Kartons packen|Préparer des cartons|打包箱子|箱詰めする|Preparar cajas
contracts|Concluir contratos|Complete contracts|Verträge erfüllen|Honorer des contrats|完成合同|契約を完了|Completar contratos
vip|Atender clientes VIP|Serve VIP customers|VIPs bedienen|Servir des VIP|接待贵宾|VIPに対応|Atender a clientes VIP
months|Concluir o primeiro mês|Finish the first month|Ersten Monat abschließen|Finir le premier mois|完成首月|最初の月を終える|Completar el primer mes
rent|Pagar aluguel ou comprar a fábrica|Pay rent or buy the factory|Miete zahlen oder Fabrik kaufen|Payer le loyer ou acheter l’usine|付租金或购买工厂|家賃を払うか工場を購入|Pagar alquiler o comprar la fábrica
wages|Pagar folhas mensais completas|Pay full monthly payrolls|Monatslöhne vollständig zahlen|Régler tous les salaires mensuels|全额支付月薪|月給を全額支払う|Pagar nóminas mensuales completas
owner|Comprar a fábrica|Buy the factory|Fabrik kaufen|Acheter l’usine|购买工厂|工場を購入|Comprar la fábrica
expansions|Equipar as duas expansões|Fully equip both expansions|Beide Erweiterungen ausstatten|Équiper les deux extensions|配齐两个扩建区|両方の拡張区を完成|Equipar ambas expansiones
revenue|Receber receitas comerciais (R$)|Collect sales revenue (R$)|Umsätze einnehmen (R$)|Encaisser les ventes (R$)|收到营业收入 (R$)|売上を回収 (R$)|Cobrar ingresos comerciales (R$)
buyers|Concluir contratos com compradores distintos|Finish contracts for different buyers|Verschiedene Käufer beliefern|Livrer différents acheteurs|完成不同买家的合同|異なる買い手の契約を完了|Completar contratos de distintos compradores
premium|Fabricar produtos premium|Make premium products|Premiumprodukte herstellen|Fabriquer des produits premium|生产高级产品|高級品を生産|Fabricar productos prémium
shoeSales|Vender calçados|Sell footwear|Schuhe verkaufen|Vendre des chaussures|销售鞋子|靴を販売|Vender calzado
profit|Fechar meses com lucro|Finish profitable months|Monate mit Gewinn abschließen|Finir des mois bénéficiaires|实现月度盈利|月間黒字を達成|Cerrar meses con ganancias
settled|Quitar todas as pendências|Clear all debts|Alle Schulden begleichen|Régler tous les impayés|清偿所有欠款|未払いをすべて清算|Liquidar las deudas
delivery|Concluir entregas online|Complete online orders|Onlinebestellungen liefern|Livrer des commandes en ligne|完成线上订单|オンライン注文を完了|Completar entregas en línea
staff|Primeira contratação|First hire|Erste Einstellung|Premier recrutement|首次雇用|初採用|Primera contratación
areas|Comprar a primeira expansão|Buy the first expansion|Erste Erweiterung kaufen|Acheter la première extension|购买首个扩建区|初めての拡張|Comprar la primera expansión
central|Completar a central comercial|Complete the trade hub|Handelszentrum fertigstellen|Terminer le centre commercial|完成商业中心|商業センターを完成|Completar el centro comercial
areasBoth|Comprar as duas expansões|Buy both expansions|Beide Erweiterungen kaufen|Acheter les deux extensions|购买两个扩建区|両方の拡張区を購入|Comprar ambas expansiones
max|Maximizar todas as máquinas|Max out all machines|Alle Maschinen maximieren|Améliorer toutes les machines au maximum|所有机器满级|全機械を最大強化|Mejorar todas las máquinas al máximo
master|Desbloquear os outros troféus|Unlock all other trophies|Alle anderen Trophäen erhalten|Débloquer les autres trophées|解锁所有其他奖杯|他の全トロフィーを解除|Desbloquear los demás trofeos
rolls|Coletar rolos|Collect rolls|Rollen holen|Récupérer des rouleaux|收集布卷|生地を回収|Recoger rollos
restock|Abastecer expositores|Restock displays|Regale auffüllen|Remplir les présentoirs|补充货架|陳列棚に補充|Reponer expositores
cash|Recolher do caixa (R$)|Collect counter cash (R$)|Kasse leeren (R$)|Vider la caisse (R$)|收取现金 (R$)|レジから回収 (R$)|Recoger de la caja (R$)
walk|Percorrer passos pela fábrica|Walk steps in the factory|Schritte in der Fabrik gehen|Faire des pas dans l’usine|在工厂行走|工場内を歩く|Dar pasos en la fábrica
seconds|Jogar por segundos ativos|Play for active seconds|Aktive Sekunden spielen|Jouer en secondes actives|在线游戏秒数|プレイ秒数|Jugar segundos activos
visit|Visitar o lado esquerdo da loja|Visit the left side of the shop|Linke Ladenseite besuchen|Visiter la gauche du magasin|到达店铺左侧|店の左へ行く|Visitar el lado izquierdo
south|Visitar a parte de baixo da loja|Visit the bottom of the shop|Unteren Ladenbereich besuchen|Visiter le bas du magasin|到达店铺下方|店の下へ行く|Visitar la parte inferior
bonus|Concluir as quatro missões|Complete all four missions|Alle vier Ziele erreichen|Finir les quatre missions|完成四个任务|4件すべて達成|Completar las cuatro misiones
a_made|Mestre da produção|Production master|Produktionsmeister|Maître de production|生产大师|生産マスター|Maestro de producción
a_prints|Especialista em estampagem|Print specialist|Druckprofi|Spécialiste de l’impression|印花专家|プリントの達人|Especialista en estampado
a_shoes|Especialista em calçados|Footwear specialist|Schuhprofi|Spécialiste des chaussures|制鞋专家|製靴の達人|Especialista en calzado
a_bags|Especialista em acessórios|Accessories specialist|Accessoire-Profi|Spécialiste des accessoires|配饰专家|小物の達人|Especialista en accesorios
a_sold|Mestre das vendas|Sales master|Verkaufsmeister|Maître des ventes|销售大师|販売マスター|Maestro de ventas
a_contracts|Rei da distribuição|Distribution king|Vertriebskönig|Roi de la distribution|配送之王|流通王|Rey de la distribución
a_delivery|Especialista em delivery|Delivery specialist|Lieferprofi|Spécialiste de la livraison|配送专家|配達の達人|Especialista en entregas
a_vip|Especialista em atendimento VIP|VIP specialist|VIP-Profi|Spécialiste VIP|贵宾服务专家|VIP対応の達人|Especialista en atención VIP
a_revenue|Empresário de sucesso|Successful entrepreneur|Erfolgreicher Unternehmer|Entrepreneur à succès|成功企业家|成功した経営者|Empresario de éxito
a_wages|Empregador exemplar|Model employer|Vorbildlicher Arbeitgeber|Employeur exemplaire|模范雇主|模範雇用主|Empleador ejemplar
a_profit|Administrador|Manager|Geschäftsführung|Gestionnaire|管理者|管理者|Administrador
`.trim().split('\n')){
 const [id,pt,...values]=line.split('|');
 GoalText[id]=pt;
 if(!Object.hasOwn(LANGUAGE_DATA,pt))goalTranslations[pt]=values;
}
I18n.addTranslations(goalTranslations);
const goalLabel=id=>tr(GoalText[id]);
