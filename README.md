<p align="center">
  <img src="./assets/icon.png" alt="Ícone Fique Com o Troco" width="120" />
</p>

# Fique Com o Troco

Aplicativo mobile e Web (PWA) em Português do Brasil para ajudar pessoas a **calcular e conferir o troco na hora** ao pagar compras em dinheiro vivo.

## Como baixar e usar no celular

### Android (Download direto `.apk`)
- Acesse a aba **[Releases](../../releases)** deste repositório e baixe o arquivo `.apk` mais recente no seu celular Android.
- Toque no arquivo baixado e permita a instalação de fontes desconhecidas quando solicitado.

### iPhone / iOS (Web App gratuito na Tela de Início)
> **Nota sobre iOS:** A Apple exige assinatura anual paga do *Apple Developer Program* para distribuir arquivos `.ipa` assinados fora da loja. Por isso, para iPhone disponibilizamos a versão **Web App (PWA)** gratuita, que instala com o ícone na tela inicial e não expira:
1. Abra **[https://fiquecomotroco.netlify.app](https://fiquecomotroco.netlify.app)** no **Safari** do iPhone.
2. Toque no botão **Compartilhar** (quadrado com seta para cima).
3. Toque em **Adicionar à Tela de Início** → **Adicionar**.

---

## Funcionalidades

- **Cálculo exato em centavos:** evita erros de arredondamento e formata automaticamente em Real (`R$`).
- **Atalhos rápidos de cédulas:** some notas entregues (`+ R$ 2` até `+ R$ 200`) com um toque.
- **Sugestão visual de troco:** mostra a menor combinação de cédulas e moedas do Real com cores reais.
- **Conferência na mão:** toque nas notas e moedas que o caixa devolveu para confirmar em tempo real se bateu, faltou ou passou (com vibração tátil).
- **Histórico local:** salva as últimas compras e conferências diretamente no aparelho.
- **Acessibilidade:**
  - **Modo `A+ Alto Contraste`** com letras gigantes e cores de alto contraste.
  - **Leitura por voz (`pt-BR`)** manual e modo **Voz Automática** (inclusive descrevendo as notas sugeridas).
  - **Teclado numérico gigante** na própria tela.
  - Compatível com **VoiceOver** (iOS) e **TalkBack** (Android).

---

## Desenvolvimento

```bash
# Instalar dependências
npm install

# Rodar no Expo Go (iOS / Android)
npx expo start

# Rodar testes e checagem de tipos
npx tsc --noEmit
node --test src/utils/currency.test.ts

# Gerar build Web / PWA (pasta dist/)
npm run build:web

# Gerar APK Android na nuvem (Expo EAS)
npx eas-cli build -p android --profile preview
```
