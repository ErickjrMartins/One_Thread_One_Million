# Checklist de publicação • v0.19.0 RC

## Evidências disponíveis

- [x] Testes automatizados, ciclo de duas horas aceleradas e migração das dez versões.
- [x] ZIP com HTML autônomo, lançador e instruções, verificado após extração.
- [x] Preparação web separada, interface de toque emulada e sete idiomas.
- [x] Cópia antes da importação, confirmação e rejeição de arquivos inconsistentes.

## Antes da distribuição

- [ ] Obter avaliação do proprietário e aprovação das artes, dos textos e da economia.
- [ ] Confirmar direitos de redistribuição de imagens, fontes e áudio. Arquivar licenças e créditos.
- [ ] Testar o BAT e a abertura direta por arquivo em Windows limpo com Edge e Chrome, som e permissões de download. Repetir o backup entre perfis.
- [ ] Na web, testar HTTPS, cache, tamanho inicial, persistência por origem, Firefox e Safari. Servir apenas a pasta gerada por tools/build_web.py.
- [ ] Em Android, empacotar os arquivos web com origem local estável, implementar seletor de arquivos e download de Blob no WebView, testar recortes, rotação, áudio, memória, retomada e multitoque em aparelhos físicos. Gerar e assinar APK ou AAB apenas após aprovação.
- [ ] Validar sessões humanas prolongadas, acessórios em todas as direções e jogadores com ritmos diferentes. Acompanhar crescimento dos históricos e espaço local.
- [ ] Antes de qualquer SDK, revisar consentimento, privacidade, classificação etária e regras da loja. A candidata não requer rede publicitária e não foi enviada a plataformas.
