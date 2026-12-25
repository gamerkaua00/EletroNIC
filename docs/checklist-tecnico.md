# Checklist técnico — EletroNIC

## Build reprodutível
- [ ] Usar Node 22 LTS e Java 17 no CI; atualizar actions para versões major atuais e fixar por tag confiável.
- [ ] Criar `package.json` + lockfile; instalar Cordova, plugins e minificador como devDependencies com versões exatas.
- [ ] Manter `cordova-android` em versão compatível com target API exigido na data do envio; conferir requisitos oficiais antes de pagar taxa.
- [ ] Definir `versionName` e `versionCode` em fonte única; incrementar `versionCode` a cada AAB enviado.
- [ ] Gerar `config.xml` versionado em vez de montar o app do zero com muitos `sed` no workflow.
- [ ] Separar build debug/teste de release assinado; nunca expor keystore/senhas em logs/artifacts.
- [ ] Avaliar substituir action terceira de assinatura por `jarsigner`/`apksigner` oficiais do Android SDK, com secrets mascarados.
- [ ] Publicar artifacts APK/AAB com retenção curta e checksum SHA-256.
- [ ] Rodar testes antes do build e falhar o CI se referência local, ID duplicado ou CDN essencial aparecer.

## Offline e dependências
- [ ] Empacotar jsPDF localmente, com licença MIT incluída em avisos de terceiros.
- [ ] Carregar EmailJS só ao abrir/enviar suporte, ou substituir por `mailto:`/formulário próprio; suporte é exceção online explícita.
- [ ] Remover promessa “100% offline” até PDF e telas principais funcionarem em modo avião após instalação limpa.
- [ ] Restringir origem/domínio e cota no painel EmailJS; monitorar abuso. Identificadores públicos não são senha, mas não devem ser republicados em relatórios.
- [ ] Documentar licenças: Cordova/Apache-2.0, jsPDF/MIT, EmailJS/termos do serviço e plugins.

## Android/permissões/assets
- [ ] Inspecionar manifesto do AAB final; manter só permissões necessárias. Internet é necessária para suporte; armazenamento amplo não deve ser pedido se exportação usar seletor/compartilhamento moderno.
- [ ] Testar exportação em Android recente sem permissão ampla de arquivos.
- [ ] Otimizar `icon.png` para no máximo 512×512 na ficha e gerar mipmaps a partir de fonte menor; preservar identidade.
- [ ] Conferir ícone adaptativo, splash, nome, pacote `com.kmz.eletronic`, target/min SDK e assinatura.
- [ ] Remover `user-scalable=no` se possível para acessibilidade; testar fonte grande e TalkBack básico.

## Qualidade
- [ ] Versionar testes de portas, tabela verdade, Karnaugh, conversor e expressões inválidas.
- [ ] Testes estáticos: arquivos referenciados existem, IDs únicos, sem CDN essencial, sem segredo privado.
- [ ] Teste manual em S25 e outro Android, instalação limpa e atualização por cima.
- [ ] Capturar screenshots reais somente depois do build aprovado; não usar mock como se fosse tela real.

## Baseline detalhada sugerida
- Runner ubuntu-24.04; actions atuais fixadas por SHA; Node 22 LTS exato em .nvmrc; Temurin 17.
- Cordova CLI 13.0.0, cordova-android 15.1.0, plugin-file 8.1.3, file-opener2 4.0.0.
- jsPDF 4.2.1 e @emailjs/browser 5.0.3 empacotados/lazy-load, testando mudanças de API.
- versionCode sugerido: major*10000+minor*100+patch (1.0.0=10000), sempre crescente.
- CI sem segredos; release manual com environment/aprovação, assinatura oficial, verificação de fingerprint e SHA256SUMS.
- Allowlist de permissões no CI; esperado principalmente INTERNET, sem armazenamento amplo.
- Conferir 16 KB page size se houver biblioteca nativa e file-opener2 em API 36.

## Atualização 24/12/2026 (preparação aplicada)
- [x] package.json/lockfile/.nvmrc/config.xml versionados; Node 22, Cordova 13.0.0, cordova-android 15.1.0 (target SDK 36, min 24), plugins fixados.
- [x] jsPDF 4.2.1 e @emailjs/browser 5.0.3 empacotados em `vendor/`; CDN removida; suporte é exceção online.
- [x] Testes versionados (`npm test`) e checagem estática (`npm run check`).
- [x] Ícone otimizado 512×512 em `assets/icon-512.png` e `store/assets/icon-512.png`.
- [x] `READ_EXTERNAL_STORAGE` removido do manifesto gerado via `tools:node="remove"` no `config.xml` (exportação usa cache do app + FileProvider); confirmar exportação no aparelho na próxima build.
- [ ] Workflow do GitHub precisa ser atualizado pela rota com permissão Workflows (conector não altera workflows); arquivo proposto em `docs/workflow-proposto.yml`.
- [ ] Screenshots reais e teste em aparelho (S25 + outro Android).

## Monetização: doação voluntária estilo WinRAR (ideia de Kauã, 24/12/2026)
- Rota complementar/alternativa ao Pro único: app gratuito e completo para estudar; quem quiser apoiar, doa voluntariamente por um site KMZ. Quem não doar continua usando, sem bloqueio nem cobrança insistente.
- Prós: combina com estudante sem cartão, gera confiança, não exige Play Billing de imediato e pode recuperar a taxa de desenvolvedor com poucos apoiadores.
- Contras: receita imprevisível e provavelmente baixa sem audiência; exige página confiável, transparência sobre destino do apoio e cuidado para não parecer golpe.
- Não implementar pagamento nem coletar Pix/dados bancários nesta etapa. Se um dia for feito, preferir plataforma de doação conhecida, ler termos/taxas, declarar finalidade, manter registro para imposto de renda conforme regras vigentes e nunca prometer recompensa que vire obrigação.
- Dentro do app, qualquer botão/link de apoio deve respeitar as políticas da Play Store vigentes na época do envio; conferir antes de publicar.

## iOS / iPhone (reclamação já recebida, 24/12/2026)
- App iPhone nativo via Cordova iOS exige Mac com Xcode para compilar/assinar e conta Apple Developer paga para App Store/TestFlight. Não prometer iOS nativo agora e não pagar nada nesta etapa.
- Alternativa realista: PWA/site KMZ responsivo, instalável pelo Safari ("Adicionar à Tela de Início"), reaproveitando o mesmo HTML/CSS/JS do EletroNIC.
- Limitações do PWA no iOS: exportação/compartilhamento de PDF e imagem variam por versão do Safari, suporte continua precisando de internet, offline depende de cache do navegador e não há presença na App Store.
- Manter arquitetura compatível: evitar APIs exclusivas do Cordova sem fallback web, manter vendor local e layout responsivo.

## Site KMZ, download, doação e proteção da ideia (ideias de Kauã, 24/12/2026)
- Distribuição: GitHub Releases pode hospedar `.zip` com APK/EXE e notas de versão, e o site KMZ apenas linka para o release oficial. Vantagem: download rastreável e checksum; desvantagem: usuário comum pode estranhar o GitHub e APK fora da Play Store gera alertas do Android.
- iPhone: página focada em iPhone deve oferecer a versão web/PWA leve e rápida como caminho principal, com aviso honesto de que testes em nuvem/emulador não substituem aparelho real e de que exportação/offline podem variar no Safari.
- Repositório público: mesmo com licença proprietária, qualquer pessoa pode ver/copiar o código; a licença dá base legal, não impede cópia na prática. Ofuscação/minificação dificulta leitura, mas não é proteção real.
- Público vs privado: público ajuda portfólio, confiança e prova de autoria pelo histórico de commits; privado protege o código-fonte, mas perde vitrine e exige distribuir só binários/site. Decisão é de Kauã; nome/marca KMZ/EletroNIC e histórico datado ajudam a provar origem, sem garantir exclusividade.
- Doação Pix: chave aleatória evita expor CPF/telefone/e-mail, mas o nome do recebedor costuma aparecer na confirmação do banco; site aberto também facilita QR falso/cópia da página. Plataforma de apoio conhecida reduz desconfiança e organiza recibos, cobrando taxas e impondo termos.
- Transparência: dizer para que serve o apoio, não prometer recompensa, manter canal oficial único e avisar para conferir nome/chave antes de doar. Guardar registros para imposto de renda conforme regras vigentes; valores e obrigações devem ser conferidos na época.
- Nada disso está implementado: sem pagamento, sem chave Pix exposta, sem site/release novo sem autorização separada.

## Atualização 25/12/2026 (instalador Windows)
- [x] Instalador NSIS assistido (`EletroNIC-windows-x64.exe`): mesmo `appId`
  `com.kmz.eletronic` sempre — GUID derivado dele faz o instalador reconhecer
  a instalação anterior e atualizar por cima, sem duplicar e sem apagar
  dados (`deleteAppDataOnUninstall=false`).
- [x] Opção "Criar atalho na área de trabalho" na página final do instalador
  (`electron/build/installer.nsh`); menu Iniciar sempre; pergunta de atalho
  do app ficou só na versão portátil.
- [x] Portátil mantido como alternativa (`EletroNIC-windows-portable-x64.exe`).
- [ ] Testar no Windows real: instalar 1.0.4, depois rodar instalador de
  versão seguinte por cima e conferir pasta/atalhos/dados; SmartScreen.
