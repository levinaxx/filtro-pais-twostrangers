<div align="center">

<img src="icons/icon-128.png" width="96" alt="ícone">

# Filtro de País para TwoStrangers

**Converse só com quem você quer.** Escolha os países, e o resto é pulado sozinho.

[![Firefox Add-ons](https://img.shields.io/badge/Firefox_Add--ons-em_revis%C3%A3o-FF7139?logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/firefox/addon/country-filter-twostrangers/)
[![Userscript](https://img.shields.io/badge/Violentmonkey-instalar-8B5CF6?logo=javascript&logoColor=white)](https://github.com/levinaxx/filtro-pais-twostrangers/raw/main/filtro-pais-twostrangers.user.js)
[![Baixar](https://img.shields.io/badge/baixar-Chrome_%7C_Edge_%7C_Firefox-22C55E?logo=github&logoColor=white)](https://github.com/levinaxx/filtro-pais-twostrangers/releases/latest)
![Versão](https://img.shields.io/badge/vers%C3%A3o-3.2-22D3EE)
![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-F472B6)
![Sem coleta de dados](https://img.shields.io/badge/dados_coletados-nenhum-10B981)

[Português](#português) · [English](#english)

<img src="loja/pt-1.png" width="760" alt="Painel no modo Só esses, conectado com Portugal e oi automático">

</div>

---

## Português

### O que faz

| | Recurso | Como funciona |
|---|---|---|
| ✨ | **Só esses** | Escolha um ou mais países. Quem for de outro lugar é pulado na hora, sem você ver. |
| 🚫 | **Bloquear** | Aparece todo mundo, menos os países bloqueados. Cada aba guarda a sua própria lista. |
| 💬 | **Oi automático** | Manda uma mensagem assim que conecta. Use `\|` pra colocar várias, e ele sorteia uma. |
| 🔎 | **Busca de país** | Por nome ou código (`BR`, `alemanha`, `japão`), com bandeira. |
| 🖱️ | **Painel flutuante** | Arraste pra onde quiser, minimize numa bolinha, ligue e desligue com um clique. |
| 🌐 | **Idioma automático** | Português no navegador em português, inglês no resto. |

<img src="loja/pt-2.png" width="760" alt="Modo Bloquear com Índia, Rússia e China bloqueados e busca por Bangladesh">

### Como instalar

Escolha o jeito que combina com o seu navegador:

| Jeito | Navegadores | Fica instalado de vez? | Dificuldade |
|---|---|---|---|
| [A. Loja da Mozilla](#a-firefox-pela-loja-da-mozilla) | Firefox (PC e Android) | ✓ | fácil |
| [B. Userscript](#b-userscript-qualquer-navegador) | Chrome, Edge, Brave, Opera, Firefox | ✓ | fácil |
| [C. Arquivo da extensão](#c-chrome-edge-brave-ou-opera-arquivo-da-extensão) | Chrome, Edge, Brave, Opera | ✓ | médio |
| [D. Firefox sem a loja](#d-firefox-sem-a-loja) | Firefox | só até fechar o Firefox | médio |

Os arquivos ficam na página de [**Releases (downloads)**](https://github.com/levinaxx/filtro-pais-twostrangers/releases/latest).

#### A. Firefox pela loja da Mozilla

Abra a [página da extensão](https://addons.mozilla.org/firefox/addon/country-filter-twostrangers/) e clique em **Adicionar ao Firefox**. *(A primeira versão ainda está em revisão pela Mozilla. Enquanto isso, use o B ou o D.)*

#### B. Userscript (qualquer navegador)

1. Instale o [Violentmonkey](https://violentmonkey.github.io/) (ou o Tampermonkey) na loja do seu navegador.
2. Clique em [**instalar o userscript**](https://github.com/levinaxx/filtro-pais-twostrangers/raw/main/filtro-pais-twostrangers.user.js) e depois em **Confirmar instalação**.
3. Abra o [TwoStrangers](https://twostrangers.pages.dev). O painel aparece no canto de baixo à esquerda.

Atualiza sozinho quando sair versão nova.

#### C. Chrome, Edge, Brave ou Opera (arquivo da extensão)

1. Baixe o [**filtro-de-pais-twostrangers-3.2-chrome.zip**](https://github.com/levinaxx/filtro-pais-twostrangers/releases/download/v3.2/filtro-de-pais-twostrangers-3.2-chrome.zip).
2. Extraia o zip. Vai sair uma pasta chamada `filtro-de-pais-twostrangers`. Guarde ela num lugar fixo (por exemplo, Documentos), porque o navegador lê a extensão dali.
3. Abra a página de extensões, digitando na barra de endereço:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
   - Brave: `brave://extensions`
   - Opera: `opera://extensions`
4. Ligue o **Modo do desenvolvedor** (canto de cima à direita no Chrome, menu da esquerda no Edge).
5. Clique em **Carregar sem compactação** (*Load unpacked*) e escolha a pasta `filtro-de-pais-twostrangers`.
6. Abra o [TwoStrangers](https://twostrangers.pages.dev). Pronto.

> Pra atualizar: baixe o zip novo, troque os arquivos da pasta e clique no botão de recarregar (↻) da extensão. Se apagar a pasta, a extensão some.

#### D. Firefox sem a loja

O Firefox normal só deixa instalar de vez extensões assinadas pela Mozilla. Sem a loja, dá pra usar assim:

**Temporário (qualquer Firefox, some quando fechar o navegador):**
1. Baixe o [**filtro-de-pais-twostrangers-3.2-firefox.zip**](https://github.com/levinaxx/filtro-pais-twostrangers/releases/download/v3.2/filtro-de-pais-twostrangers-3.2-firefox.zip) (não precisa extrair).
2. Digite `about:debugging#/runtime/this-firefox` na barra de endereço.
3. Clique em **Carregar extensão temporária...** e escolha o zip.

**De vez (só Firefox Developer Edition, Nightly ou ESR):**
1. Digite `about:config`, procure `xpinstall.signatures.required` e mude pra `false`.
2. Renomeie o zip do Firefox pra `.xpi`.
3. Em `about:addons`, clique na engrenagem ⚙️, **Instalar extensão de um arquivo...** e escolha o `.xpi`.

Quer de vez no Firefox normal sem esperar a loja? Use o **B (userscript)**.

### Como funciona por dentro

O TwoStrangers manda o país da outra pessoa junto com o aviso de conexão (`matched`), pelo WebSocket do próprio site. A extensão:

```mermaid
flowchart LR
    A[Servidor avisa: conectou<br/>país = XX] --> B{Passa no filtro?}
    B -- sim --> C[Mostra a conversa<br/>e manda o oi, se ligado]
    B -- não --> D[Esconde o aviso<br/>e pede o próximo]
    D --> A
```

- Roda só em `twostrangers.pages.dev`, num único arquivo ([`filtro.js`](filtro.js)), sem código minificado.
- O painel é montado com `createElement`/`textContent` dentro de um Shadow DOM, então não mistura estilo com o site.
- As configurações ficam no `localStorage` do próprio site.

### Privacidade

Não coleta nada, não manda nada pra servidor nenhum e não tem rastreamento. O único tráfego é o do próprio site.

### Para desenvolver

```bash
./scripts/empacotar.sh          # gera dist/*-firefox.zip, dist/*-chrome.zip e atualiza o .user.js
npx web-ext lint --source-dir . --ignore-files 'dist/*' 'loja/*' 'scripts/*' '*.md' '*.user.js'
npx web-ext run                 # abre um Firefox de teste com a extensão
```

As capturas da loja saem de [`loja/vitrine.html`](loja/vitrine.html) (`?lang=pt|en&cena=1|2`) com Firefox headless:

```bash
firefox --headless --no-remote --profile /tmp/ffshot --window-size=1280,800 \
  --screenshot loja/pt-1.png "http://127.0.0.1:8000/loja/vitrine.html?lang=pt&cena=1"
```

---

## English

**Only chat with who you want.** Pick the countries and everyone else gets skipped automatically.

- ✨ **Only these:** pick one or more countries; everyone else is skipped instantly.
- 🚫 **Block:** everyone shows up except blocked countries (each tab keeps its own list).
- 💬 **Auto greeting:** sends a message as soon as you connect (`|` separates options, one is picked at random).
- 🔎 **Country search** by name or code, with flags.
- 🖱️ **Floating panel:** drag it anywhere, minimize to a bubble, toggle with one click.
- 🌐 **Automatic language:** Portuguese for Portuguese browsers, English for everyone else.

<img src="loja/en-1.png" width="760" alt="Panel in Only these mode, connected to the United Kingdom">

### Install

Downloads are on the [**Releases page**](https://github.com/levinaxx/filtro-pais-twostrangers/releases/latest).

- **Firefox Add-ons:** [add it from the Mozilla store](https://addons.mozilla.org/firefox/addon/country-filter-twostrangers/) (first version still under review).
- **Userscript (any browser):** install [Violentmonkey](https://violentmonkey.github.io/) or Tampermonkey, then click [**install the userscript**](https://github.com/levinaxx/filtro-pais-twostrangers/raw/main/filtro-pais-twostrangers.user.js). Updates automatically.
- **Chrome, Edge, Brave, Opera:**
  1. Download [**filtro-de-pais-twostrangers-3.2-chrome.zip**](https://github.com/levinaxx/filtro-pais-twostrangers/releases/download/v3.2/filtro-de-pais-twostrangers-3.2-chrome.zip) and extract it somewhere permanent.
  2. Open `chrome://extensions` (or `edge://`, `brave://`, `opera://extensions`) and turn on **Developer mode**.
  3. Click **Load unpacked** and pick the `filtro-de-pais-twostrangers` folder.
- **Firefox without the store:**
  - *Temporary* (until Firefox closes): download [**filtro-de-pais-twostrangers-3.2-firefox.zip**](https://github.com/levinaxx/filtro-pais-twostrangers/releases/download/v3.2/filtro-de-pais-twostrangers-3.2-firefox.zip), open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on...** and pick the zip.
  - *Permanent* (Developer Edition, Nightly or ESR only): set `xpinstall.signatures.required` to `false` in `about:config`, rename the zip to `.xpi` and use **Install Add-on From File...** in `about:addons`.

**Privacy:** collects nothing, sends nothing, no tracking. Settings live in the site's own `localStorage`.

---

<div align="center">

Feito com ☕ no Linux · [Licença MIT](LICENSE) · Sem ligação oficial com o TwoStrangers / Not affiliated with TwoStrangers

</div>
