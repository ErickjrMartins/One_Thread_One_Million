# One Thread One Million • Android 1.0.0

O projeto Android Studio está em `android/`. Extraia o repositório inteiro para manter os arquivos do jogo na pasta imediatamente acima de `android/`. A edição web e o pacote de PC seguem na versão 0.19.0. O aplicativo Android utiliza o mesmo jogo e o mesmo formato de partida 26.

| Variante | Identificador | Finalidade |
| --- | --- | --- |
| Release | `com.onethreadonemillion.game` | Play Console, sem monetização ativa. Requer assinatura de upload |
| Debug padrão | `com.onethreadonemillion.game.preview` | Fashion Factory Teste, offline, loja simulada |
| Debug com googleSandbox | `com.onethreadonemillion.game.preview` | Laboratório opcional com anúncios de demonstração e leitura do catálogo |

O código 21 sucede os pacotes Android 19 e 20. Antes de enviar, consulte o maior código em todas as faixas no Play Console e confira se o identificador pertence à sua conta. O nome de produção segue o logotipo e a identidade Android anteriores. O APK de testes foi assinado com o certificado do APK de teste 0.19.0. A versão de teste convive com a instalação original e tem dados próprios.

## 1. Preparar o Windows

Instale Android Studio com suporte a Android Gradle Plugin 8.11.1, JDK 17, SDK Platform 36, Build Tools 35.0.0 e Platform Tools. Abra **File → Open** e selecione a pasta `android`. Em **Settings → Build Tools → Gradle**, selecione o JDK 17. O Wrapper baixa Gradle 8.13 e verifica o SHA-256. A primeira compilação precisa de internet para resolver dependências.

Para usar PowerShell, abra o terminal na raiz do repositório. Ajuste o caminho do JDK e do SDK se necessário. Com as ferramentas de linha de comando instaladas pelo SDK Manager, execute os comandos abaixo e revise as licenças exibidas.

~~~powershell
$env:JAVA_HOME = "C:\Java\jdk-17"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:Path = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\build-tools\35.0.0;$env:Path"
java -version
& "$env:ANDROID_HOME\cmdline-tools\latest\bin\sdkmanager.bat" "platforms;android-36" "build-tools;35.0.0" "platform-tools"
Push-Location android
.\gradlew.bat -PgoogleSandbox=false :app:assembleDebug :app:bundleRelease :app:assembleRelease :app:test :app:lintRelease
Pop-Location
~~~

No Linux e macOS, configure JAVA_HOME e ANDROID_HOME, entre em `android` e use `./gradlew` com as mesmas tarefas. No Android Studio, a tarefa `stageWeb` copia automaticamente os recursos, scripts e folhas de estilo do jogo em cada compilação. Não é necessário editar a cópia gerada.

| Saída padrão relativa à raiz | Uso |
| --- | --- |
| `android/app/build/outputs/apk/debug/app-debug.apk` | Instalação de teste com assinatura de desenvolvimento |
| `android/app/build/outputs/bundle/release/app-release.aab` | Bundle sem assinatura para a etapa 3 |
| `android/app/build/outputs/apk/release/app-release-unsigned.apk` | APK sem assinatura para testes privados de atualização |
| `android/app/build/reports/lint-results-release.html` | Análise estática |

O APK gerado localmente usa a chave debug da máquina. Para repetir uma assinatura de teste existente, o Gradle também aceita FF_TEST_KEYSTORE e FF_TEST_PASSWORD_FILE apontando para arquivos privados fora do repositório, com alias preview. Reserve esse mecanismo ao laboratório. A versão Release não usa essas variáveis.

## 2. Instalar e testar

No celular, baixe o APK de teste e abra pelo gerenciador de arquivos. Permita a instalação dessa origem apenas se confiar no arquivo. A alternativa por cabo com depuração USB autorizada é a seguinte.

~~~powershell
adb devices
adb install -r android\app\build\outputs\apk\debug\app-debug.apk
adb shell am start -n com.onethreadonemillion.game.preview/com.onethreadonemillion.game.MainActivity
adb shell getconf PAGE_SIZE
~~~

Se aparecer conflito de assinatura, cancele e confira os certificados. Não desinstale o original nem limpe os dados. O Android exige o mesmo identificador e assinatura compatível para preservar a instalação. Para um APK privado, copie o APK Release sem assinatura para uma pasta de trabalho com o nome `update.apk`, junto de `android/assinar.py`, `android/ASSINAR.bat` e `android/LEIA-ME.txt`. O assistente verifica versão, identificador e certificado contra o APK antigo. Ele exige a chave histórica para esse caso. O AAB usa outro processo.

Antes de uma troca de versão, exporte a partida pelo menu de configurações se disponível. Após atualizar, confira idioma, saldo, parcelas, áreas, funcionários, pedidos e progresso. O jogo mantém a origem `https://appassets.androidplatform.net/assets/index.html`, as chaves `fashionFactorySave01` e `fashionFactoryLanguage01`, e faz cópia antes de migrar. O backup JSON é manual. A transferência automática entre instalações diferentes não está habilitada.

## 3. Assinar o AAB

Primeiro consulte **Play Console → Integridade do app**. Se o app já existir, use a chave de upload cadastrada. Se ela estiver perdida e o Play App Signing já estiver ativo, siga o procedimento de redefinição da chave de upload no Console. Para atualizar instalações antigas distribuídas fora da loja, a chave usada pelo Google para assinar os APKs precisa ser compatível com a instalação antiga. Redefinir a chave de upload não muda essa assinatura.

Na primeira publicação que precise atualizar APKs históricos, escolha a opção de fornecer a chave de assinatura existente ao Play App Signing conforme o assistente do Google. Confirme a impressão digital do certificado no APK original com `apksigner verify --print-certs original.apk`. Gerar uma chave diferente não recupera a identidade anterior. O APK contém apenas o certificado público e a assinatura.

Se uma nova **chave de upload** for necessária e autorizada no Console, crie-a uma única vez. Use uma pasta privada fora do Git e um gerenciador de senhas. Faça duas cópias cifradas em locais independentes. Nunca publique chaves, arquivos de senha ou credenciais. Os comandos solicitam a senha interativamente.

~~~powershell
$private = Join-Path $env:USERPROFILE "AndroidSigning"
New-Item -ItemType Directory -Force -Path $private | Out-Null
$key = Join-Path $private "otm-upload.p12"
if (Test-Path $key) { throw "Escolha o arquivo de upload existente. Não gere outra chave." }
keytool -genkeypair -storetype PKCS12 -keystore $key -alias upload -keyalg RSA -keysize 3072 -validity 10000
keytool -exportcert -rfc -keystore $key -alias upload -file "$private\upload_certificate.pem"
~~~

Disponibilize apenas o certificado público ao Play Console quando solicitado. Para assinar, escolha **Build → Generate Signed Bundle / APK → Android App Bundle** no Android Studio ou use o bloco seguinte na raiz do projeto. Ajuste a entrada para o AAB entregue e informe o caminho e alias corretos da sua chave. O arquivo assinado sai separado. Use `jarsigner` para AAB e `apksigner` para APK.

~~~powershell
$key = Join-Path $env:USERPROFILE "AndroidSigning\otm-upload.p12"
$inputBundle = "android\app\build\outputs\bundle\release\app-release.aab"
$signed = "One_Thread_One_Million_1.0.0_signed.aab"
if (Test-Path $signed) { throw "O destino já existe" }
jarsigner -keystore $key -signedjar $signed $inputBundle upload
if ($LASTEXITCODE -ne 0) { throw "Assinatura falhou" }
jarsigner -verify -verbose -certs $signed
keytool -printcert -jarfile $signed
~~~

Compare o SHA-256 do certificado com a chave de upload registrada. Um certificado de desenvolvedor autoassinado pode gerar aviso de cadeia de confiança. Investigue qualquer falha de integridade ou de certificado antes do envio.

## 4. Validar e publicar

Use a versão oficial [bundletool 1.18.2](https://github.com/google/bundletool/releases/tag/1.18.2) ou uma versão compatível mais recente. No PowerShell, valide o AAB gerado e repita no assinado.

~~~powershell
$bt = Join-Path $env:TEMP "bundletool-all-1.18.2.jar"
Invoke-WebRequest -Uri "https://github.com/google/bundletool/releases/download/1.18.2/bundletool-all-1.18.2.jar" -OutFile $bt
if ((Get-FileHash $bt -Algorithm SHA256).Hash -ne "378b5434cd1378bef6b2bc527b8c7f0ff2584b273830335bce54d6d0813c8584") { throw "Verifique o download do bundletool" }
java -jar $bt validate "--bundle=$signed"
if ($LASTEXITCODE -ne 0) { throw "AAB inválido" }
java -jar $bt dump manifest "--bundle=$signed"
~~~

1. Confirme versão, pacote e API exigida na data do envio. Revise os [requisitos de API](https://developer.android.com/google/play/requirements/target-sdk) e as [regras de assinatura](https://developer.android.com/studio/publish/app-signing).
2. Confirme os direitos sobre música, imagens e efeitos. Prepare ficha, política de privacidade, contato, ícone de loja de 512 × 512, gráfico de recursos, capturas reais de celular e tablet, classificação indicativa, público-alvo, acesso, declaração de anúncios e segurança de dados conforme o binário enviado.
3. Envie o AAB assinado à faixa interna. Confira a assinatura de distribuição, o relatório de pré-lançamento e qualquer exigência de teste fechado da conta. Instale pela Play Store em aparelho de teste. A validação estrutural não assegura aprovação.
4. Verifique desempenho, consumo, modo avião, recortes de tela, rotação, gestos, retorno de segundo plano, multitoque, áudio e backups em aparelhos reais. Confirme atualização a partir da versão anterior em uma instalação descartável. Só promova a versão após os testes e a aprovação do proprietário.

## 5. Laboratório de monetização

O Release preserva o vídeo simulado do jogo e a loja inativa. Sem SDKs de publicidade ou faturamento no Release. O APK de teste padrão oferece compras simuladas pelo botão de dinheiro. As duas quantias de teste creditam o mesmo saldo virtual existente. A opção de remover anúncios obrigatórios oculta os testes de banner e intersticial e mantém as recompensas voluntárias. O direito simulado fica no armazenamento local do laboratório. Os créditos e os identificadores de resgate são gravados juntos, com rejeição de repetição e estado pendente.

Para experimentar o adaptador Google em desenvolvimento, use a variante opcional. Ela requer conexão, usa IDs oficiais de demonstração do AdMob e apenas consulta produtos no Google Play Billing. O catálogo pode ficar indisponível no pacote de testes. Não há chamada para abrir pagamento real.

~~~powershell
Push-Location android
.\gradlew.bat -PgoogleSandbox=true :app:assembleDebug
Pop-Location
~~~

Esse comando substitui o APK Debug na pasta de saída. Recompile com `-PgoogleSandbox=false` para voltar ao modo offline. Os serviços opcionais estão em `android/app/src/googleLab`. O catálogo usa `coins_100`, `cash_500` e `remove_ads`. O SDK de anúncios é 24.9.0 e o Billing é 8.3.0. Os callbacks de recompensa dependem da confirmação do vídeo.

Para monetizar futuramente, obtenha autorização, crie os produtos e blocos oficiais, revise as versões aceitas dos SDKs, implemente consentimento e revise a política de dados. Adicione verificação de tokens em servidor, reconciliação na retomada, consumo das compras consumíveis, reconhecimento e restauração do direito permanente. Mantenha compras pendentes sem crédito. A simulação local não é uma autoridade de pagamento. Não reutilize os IDs de teste em produção.

## 6. Testes e próximas atualizações

~~~powershell
node --test tests/architecture.test.cjs
py -3 tests/android_signing.py
py -3 tools/build_android.py --verify --test android/app/build/outputs/apk/debug/app-debug.apk
py -3 tools/build_android.py --verify android/app/build/outputs/bundle/release/app-release.aab
py -3 -m pip install playwright
py -3 -m playwright install chromium
py -3 tests/android_web.py android/app/build/outputs/apk/debug/app-debug.apk
py -3 tools/build_pc.py Fashion_Factory_PC.zip
~~~

Os comandos usam Node 24 e Python 3.10 ou mais recente. O teste de Chromium usa um perfil descartável, conteúdo extraído do APK e uma ponte simulada. Rode-o somente sobre o APK gerado por este projeto. Na versão 1.0.0 foram validados os 231 arquivos web do AAB, o alinhamento e a assinatura do APK, a criação de APK universal via bundletool, os testes de áudio, os testes do jogo e a restauração de partida. O Android Lint encontrou zero erros e cinco avisos sobre versão do Gradle, flags específicas de API, orientação e JavaScript no WebView. A navegação é restrita ao conteúdo empacotado. Não houve teste físico.

O Android usa orientação horizontal nos dois sentidos, modo imersivo e adaptação de tela. Tablets e janelas múltiplas podem ignorar a orientação solicitada. O Canvas limita a superfície no Android a aproximadamente 2,56 milhões de pixels, mantendo coordenadas lógicas. O áudio aceita intervalos sem copiar uma faixa inteira. APK e AAB não incluem bibliotecas nativas .so, portanto não dependem de ABI específica. Para testar ARM64 e 16 KB, use um telefone ou emulador compatível e confirme `adb shell getconf PAGE_SIZE` igual a 16384. Se acrescentar código nativo, confira arm64-v8a, alinhamento ELF e [páginas de 16 KB](https://developer.android.com/guide/practices/page-sizes) antes de distribuir.

Em cada atualização, mantenha o applicationId, a origem e a assinatura. Aumente versionCode acima do maior valor enviado, atualize versionName em `android/app/build.gradle` e repita os testes. Faça migrações em `save.js`. Preserve a ordem dos scripts de `index.html`. O Gradle sempre parte do jogo na raiz do projeto.
