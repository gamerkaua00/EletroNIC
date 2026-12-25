<div align="center">

# ⚡ EletroNIC

**App de eletrônica digital para Android e Windows — tabelas verdade, Mapa de Karnaugh, diagramas de circuito e mais, ferramentas principais offline.**

Desenvolvido por **Kauã Mazur dos Reis** (KMZ Technologies)

</div>

---

## Sobre o projeto

EletroNIC é um aplicativo Android (APK) e Windows (instalador + EXE portátil) voltado a estudantes, técnicos e entusiastas de
eletrônica digital. A proposta é reunir num só app as ferramentas que normalmente
exigem várias calculadoras/planilhas espalhadas: montar tabelas verdade, simplificar
expressões booleanas, visualizar o circuito resultante e consultar pinagem de CIs TTL
comuns — ferramentas principais funcionando **offline** (o envio de suporte é a exceção: precisa de internet).

## Funcionalidades

- **Simulador de portas lógicas** — AND, OR, NOT, NAND, NOR, XOR, XNOR, com
  visualização animada do circuito e dos sinais.
- **Tabela Verdade** — três modos: porta única, expressão livre (com teclado
  dedicado para os operadores booleanos) e "Montar Tabela", onde o usuário define
  a saída desejada (incluindo *don't cares*) e o app calcula a expressão minimizada.
- **Mapa de Karnaugh** — simplificação automática (2 a 4 variáveis) com
  agrupamentos destacados interativamente e detecção de padrões XOR/XNOR.
- **Diagrama Lógico** — desenha o circuito correspondente a qualquer expressão.
- **Calculadora Universal** — conversão e operações entre binário, octal, decimal
  e hexadecimal.
- **Pinagem de Chips** — consulta rápida de CIs TTL comuns (7400, 7408, 7432 etc).
- **Histórico local** — expressões salvas ficam guardadas só no aparelho, sob
  controle total do usuário (salvar/abrir/excluir).
- **Exportação em PDF/imagem** — no Android, salva e abre pelo leitor de PDF
  do sistema; no Windows/web, baixa o PDF direto; imagem é o último fallback.
- **Suporte integrado** — formulário de contato com o desenvolvedor direto no app.

## Stack técnica

| Camada | Tecnologia |
|---|---|
| App shell | [Apache Cordova](https://cordova.apache.org/) no Android (`cordova-android` fixado) e [Electron](https://www.electronjs.org/) no Windows, reaproveitando o mesmo `www` |
| Frontend | HTML5, CSS3, JavaScript puro (sem frameworks) |
| PDF | [jsPDF](https://github.com/parallax/jsPDF) |
| E-mail (suporte) | [EmailJS](https://www.emailjs.com/) |
| CI/CD | GitHub Actions — build de APK assinado de testes + instalador/portátil Windows a cada push relevante; release oficial só manual (`workflow_dispatch`) |

## Estrutura do repositório

```
├── index.html              # ponto de entrada do app
├── css/                     # estilos, divididos por seção (01-base, 02-forms...)
├── js/                      # lógica, um arquivo por módulo/tela
├── res/android/             # ícone adaptativo (Android 8+)
├── electron/                # shell Windows (main.cjs + electron-builder)
├── privacy-policy.html      # política de privacidade
└── .github/workflows/       # pipeline de build (APK assinado + instalador/portátil Windows)
```

## Build

Pré-requisitos: Node 22 (ver `.nvmrc`) e Java 17 para build Android.

Android (APK de testes, debug):

```bash
npm ci
npm test
npm run check
npm run prepare:www
npx cordova platform add android@15.1.0
npx cordova build android --debug -- --packageType=apk
```

Windows (instalador NSIS + portátil, sem assinatura):

```bash
npm ci
npm run prepare:www
# copiar www/ para electron/www/ (o workflow faz isso automaticamente)
cd electron
npm install
npm run build:win
```

Versão atual: **1.0.4** (`versionCode` base 10004; nas releases, `10000 + número da execução do Actions`, sempre crescente), pacote `com.kmz.eletronic`.
Dependências de runtime (jsPDF, EmailJS) ficam empacotadas em `vendor/`;
o envio de suporte é a única função que precisa de internet.

## Download (versão de testes)

As releases oficiais no GitHub trazem o **APK de testes assinado com a chave KMZ** para
Android, o **instalador** para Windows (atualiza por cima da versão
instalada, com opção de atalho na área de trabalho) e o **EXE portátil**
como alternativa, com `SHA256SUMS.txt` para
conferir os arquivos. É uma versão de testes, fora da Play Store:

- **Android:** o sistema pode pedir permissão para instalar de fora da
  Play Store. Instale só a partir da release oficial deste repositório.
- **Windows:** baixe `EletroNIC-windows-x64.exe` (instalador) e rode por
  cima da versão anterior — ele reconhece a instalação e atualiza sem
  duplicar nem apagar dados; marque a opção de atalho na área de trabalho
  se quiser. `EletroNIC-windows-portable-x64.exe` é a alternativa sem
  instalar. Nenhum dos dois tem assinatura digital, então o SmartScreen
  pode avisar na primeira abertura. Confira a fonte oficial e o SHA256
  antes de executar.

## Preparação para Play Store (sem taxa paga)

Estado em 24/12/2026: APK debug + EXE portátil publicados como versão de
testes; preparação técnica/documental aplicada, **sem** conta de
desenvolvedor, publicação na Play Store ou monetização. Ver
[`docs/checklist-tecnico.md`](./docs/checklist-tecnico.md),
[`docs/data-safety-e-publico.md`](./docs/data-safety-e-publico.md),
[`docs/validacao-testadores.md`](./docs/validacao-testadores.md) e
[`store/ficha-play-store.md`](./store/ficha-play-store.md).
Pendências: screenshots reais, teste em aparelho e validação com
12 testadores antes de decidir pagar a taxa de US$ 25.


## Apoio voluntário e iPhone (planos, não implementados)

Ideia de Kauã: um site KMZ estilo WinRAR para doações voluntárias de quem
quiser apoiar; quem não doar continua usando o app gratuitamente. Isso pode
complementar ou substituir um futuro Pro único, sem bloquear o estudo.
Nenhum pagamento está implementado e nenhuma receita é prometida.

Sobre iPhone: já houve reclamação de falta de suporte a iOS. App nativo
exigiria Mac/Xcode e conta Apple Developer paga, então não é promessa atual.
A alternativa realista é uma versão web/PWA responsiva instalável pelo
Safari, reaproveitando o mesmo código, com limitações de exportação/offline.


Distribuição atual: releases oficiais do GitHub com APK assinado + instalador/portátil Windows (ver "Download" acima). Futuro cogitado: site KMZ linkando essas
releases e versão web/PWA leve para iPhone. O repositório público
ajuda portfólio e prova de autoria, mas expõe o código mesmo com licença
proprietária; tornar privado é uma decisão separada de Kauã. O apoio voluntário fica no site oficial KMZ (aba Apoie), sem bloquear o uso gratuito.

## Licença

© 2026 Kauã Mazur dos Reis / KMZ — **todos os direitos reservados**.
O EletroNIC é software **proprietário**: você pode baixar o app dos canais
oficiais e usá-lo para fins pessoais e educacionais, mas copiar o código,
redistribuir, vender, sublicenciar ou criar derivados comerciais exige
permissão prévia e por escrito. Bibliotecas de terceiros mantêm suas
licenças próprias e o app é fornecido sem garantia. Detalhes em
[`LICENSE`](./LICENSE); permissões: **kmzsuportt1@gmail.com**.

---

<div align="center">
© 2026 KMZ Technologies — Todos os direitos reservados.
</div>
