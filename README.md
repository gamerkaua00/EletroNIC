<div align="center">

# ⚡ EletroNIC

**App de eletrônica digital para Android — tabelas verdade, Mapa de Karnaugh, diagramas de circuito e mais, ferramentas principais offline.**

Desenvolvido por **Kauã Mazur dos Reis** (KMZ Technologies)

</div>

---

## Sobre o projeto

EletroNIC é um aplicativo Android voltado a estudantes, técnicos e entusiastas de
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
- **Exportação em PDF/imagem** — com múltiplos fallbacks para garantir entrega
  mesmo em WebViews mais restritivos.
- **Suporte integrado** — formulário de contato com o desenvolvedor direto no app.

## Stack técnica

| Camada | Tecnologia |
|---|---|
| App shell | [Apache Cordova](https://cordova.apache.org/) (`cordova-android` fixado) |
| Frontend | HTML5, CSS3, JavaScript puro (sem frameworks) |
| PDF | [jsPDF](https://github.com/parallax/jsPDF) |
| E-mail (suporte) | [EmailJS](https://www.emailjs.com/) |
| CI/CD | GitHub Actions — build automático de APK + AAB assinados a cada push |

## Estrutura do repositório

```
├── index.html              # ponto de entrada do app
├── css/                     # estilos, divididos por seção (01-base, 02-forms...)
├── js/                      # lógica, um arquivo por módulo/tela
├── res/android/             # ícone adaptativo (Android 8+)
├── privacy-policy.html      # política de privacidade (Play Store)
└── .github/workflows/       # pipeline de build (APK + AAB assinados)
```

## Build

Pré-requisitos: Node 22 (ver `.nvmrc`) e Java 17 para build Android.

```bash
npm ci
npm test
npm run check
npm run prepare:www
npx cordova platform add android@15.1.0
npx cordova build android --debug -- --packageType=apk
```

Versão atual: **1.0.0** (`versionCode 10000`), pacote `com.kmz.eletronic`.
Dependências de runtime (jsPDF, EmailJS) ficam empacotadas em `vendor/`;
o envio de suporte é a única função que precisa de internet.

## Preparação para Play Store (sem taxa paga)

Estado em 24/12/2026: preparação técnica/documental aplicada, **sem**
conta de desenvolvedor, publicação ou monetização. Ver
[`docs/checklist-tecnico.md`](./docs/checklist-tecnico.md),
[`docs/data-safety-e-publico.md`](./docs/data-safety-e-publico.md),
[`docs/validacao-testadores.md`](./docs/validacao-testadores.md) e
[`store/ficha-play-store.md`](./store/ficha-play-store.md).
Pendências: atualizar o workflow do Actions (proposta em
`docs/workflow-proposto.yml`), screenshots reais, teste em aparelho e
validação com 12 testadores antes de decidir pagar a taxa de US$ 25.


## Apoio voluntário e iPhone (planos, não implementados)

Ideia de Kauã: um site KMZ estilo WinRAR para doações voluntárias de quem
quiser apoiar; quem não doar continua usando o app gratuitamente. Isso pode
complementar ou substituir um futuro Pro único, sem bloquear o estudo.
Nenhum pagamento está implementado e nenhuma receita é prometida.

Sobre iPhone: já houve reclamação de falta de suporte a iOS. App nativo
exigiria Mac/Xcode e conta Apple Developer paga, então não é promessa atual.
A alternativa realista é uma versão web/PWA responsiva instalável pelo
Safari, reaproveitando o mesmo código, com limitações de exportação/offline.


Distribuição futura cogitada: site KMZ linkando releases oficiais do GitHub
(APK/EXE em `.zip`) e versão web/PWA leve para iPhone. O repositório público
ajuda portfólio e prova de autoria, mas expõe o código mesmo com licença
proprietária; tornar privado é uma decisão separada de Kauã. Doação por Pix
aleatória ou plataforma de apoio ainda é só plano, sem chave exposta.

## Licença

Este projeto é de código **proprietário** — veja [`LICENSE`](./LICENSE). O
repositório está público para fins de portfólio e consulta, mas isso não
concede permissão de uso, cópia ou redistribuição. Para isso, entre em
contato: **kmzsuportt1@gmail.com**.

---

<div align="center">
© 2026 KMZ Technologies — Todos os direitos reservados.
</div>
