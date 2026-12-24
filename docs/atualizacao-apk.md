# Atualização do APK por cima do antigo

Para o Android atualizar sem apagar o app, três coisas precisam ser iguais/maiores:

1. **Mesmo pacote:** `com.kmz.eletronic` (não mudar nunca).
2. **Mesma chave de assinatura** em todas as releases.
3. **`versionCode` maior** que o instalado.

## Problema atual

O workflow antigo gerava APK **debug**. No GitHub Actions cada máquina é
temporária e cria uma chave debug nova, então cada release tinha uma
assinatura diferente — por isso o Android recusava atualizar por cima e
pedia para apagar o antigo.

## Correção preparada

- `versionCode` da release = `10000 + github.run_number` (sempre crescente;
  não apagar/recriar o workflow, pois o contador reiniciaria).
- `versionName` = versão do `config.xml` + `+<run_number>` (ex.: `1.0.1+112`).
- APK de release assinado com uma **chave KMZ fixa**, guardada só nos
  Secrets do GitHub Actions: `KMZ_KEYSTORE_BASE64`, `KMZ_KEYSTORE_PASSWORD`,
  `KMZ_KEY_ALIAS`, `KMZ_KEY_PASSWORD`. Nunca commitar a chave nem as senhas.
- Sem os secrets, o build de push continua gerando APK debug para teste,
  mas a release oficial **não** é publicada (para não voltar o problema).

## Transição (uma única vez)

Quem tem o APK debug atual instalado precisa desinstalar uma última vez e
instalar a primeira release assinada com a chave KMZ. Daí em diante, as
próximas atualizações instalam por cima, mantendo os dados do app.

Guardar backup da chave e das senhas fora do GitHub: se perder a chave,
não dá para atualizar os apps já instalados nem publicar atualização na
Play Store com a mesma identidade.
