# Fashion Factory para Android

O APK inclui o conteúdo de `tools/build_web.py` em `assets/web`. A tela usa o WebView do Android 8 ou posterior. Mantenha o Android System WebView atualizado para suportar o JavaScript do jogo. O aplicativo não pede acesso à internet, não integra compras e não exige permissão geral para acessar arquivos.

## Compilar no Linux

Use Python 3.10+, JDK 17+, Android SDK Platform 36 e Build Tools 35.0.0. Configure ANDROID_HOME ou indique os caminhos em ANDROID_JAR e ANDROID_BUILD_TOOLS. O compilador alternativo ECJ pode ser indicado com ECJ_JAR.

```sh
node --test tests/architecture.test.cjs
python3 tests/android_signing.py
python3 tools/build_android.py dist/android/update.apk
cp android/assinar.py android/ASSINAR.bat android/LEIA-ME.txt dist/android/
python3 tools/build_android.py --test dist/preview.apk
```

Os dois arquivos saem alinhados e sem assinatura. O processo confere cada arquivo web dentro do APK. Para assinar a versão de teste, use uma chave separada guardada fora do repositório. Guarde a mesma chave para as próximas atualizações dessa versão.

```sh
apksigner sign --ks /caminho/privado/teste.jks --out dist/teste-assinado.apk dist/preview.apk
apksigner verify --verbose --print-certs dist/teste-assinado.apk
```

## Atualizar com segurança

O pacote principal usa `com.onethreadonemillion.game` e código 20. Preserve a origem `https://appassets.androidplatform.net/assets/index.html` e a chave `fashionFactorySave01`. Siga [as instruções de assinatura local](LEIA-ME.txt) no computador do responsável pela chave. O assistente compara o identificador, a versão e o certificado com o APK antigo antes de liberar o resultado. Ele exige um único certificado e não cobre rotação de chaves.

O pacote de teste usa `com.onethreadonemillion.game.preview` e um armazenamento independente. Para transferir progresso manualmente, é necessário que o jogo de origem consiga exportar um backup compatível.

Antes de distribuir, confira em aparelho de teste a atualização sobre uma partida conhecida, a cópia do formato anterior, os valores pagos, o saldo, o idioma, a saída pelo botão Voltar, a troca de app, o toque, a rotação e os arquivos JSON no seletor do Android. Não use a única cópia de uma partida nos testes.
