<div align="center">

<img src="icons/icon-128.png" width="96" alt="ícone">

# Filtro de País para TwoStrangers

**Converse só com quem você quer.** Escolha os países, e o resto é pulado sozinho.

[![Firefox Add-ons](https://img.shields.io/badge/Firefox_Add--ons-em_revis%C3%A3o-FF7139?logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/firefox/addon/country-filter-twostrangers/)
[![Userscript](https://img.shields.io/badge/Violentmonkey-instalar-8B5CF6?logo=javascript&logoColor=white)](https://github.com/levinaxx/filtro-pais-twostrangers/raw/main/filtro-pais-twostrangers.user.js)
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

**Firefox (recomendado):** pela [loja oficial da Mozilla](https://addons.mozilla.org/firefox/addon/country-filter-twostrangers/). Funciona no Firefox do PC e no Firefox para Android. *(A primeira versão está em revisão pela Mozilla.)*

**Qualquer navegador com Violentmonkey ou Tampermonkey:**
1. Instale o [Violentmonkey](https://violentmonkey.github.io/).
2. Clique em [**instalar o userscript**](https://github.com/levinaxx/filtro-pais-twostrangers/raw/main/filtro-pais-twostrangers.user.js) e confirme.
3. Abra o [TwoStrangers](https://twostrangers.pages.dev). O painel aparece no canto de baixo à esquerda.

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
./scripts/empacotar.sh          # gera dist/*.zip (Firefox) e atualiza o .user.js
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

**Install:** [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/country-filter-twostrangers/) (first version under review), or the [userscript](https://github.com/levinaxx/filtro-pais-twostrangers/raw/main/filtro-pais-twostrangers.user.js) with Violentmonkey/Tampermonkey.

**Privacy:** collects nothing, sends nothing, no tracking. Settings live in the site's own `localStorage`.

---

<div align="center">

Feito com ☕ no Linux · [Licença MIT](LICENSE) · Sem ligação oficial com o TwoStrangers / Not affiliated with TwoStrangers

</div>
