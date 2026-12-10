# Textos para o Firefox Add-ons (AMO)

Arquivo para enviar: `~/extensoes/filtro-de-pais-twostrangers-3.2.zip`
Capturas: `en-1.png`, `en-2.png`, `pt-1.png`, `pt-2.png` (1280x800)

## Configurações do envio
- Distribuição: **On this site** (listada no addons.mozilla.org)
- Plataformas: Firefox e Firefox para Android
- Categoria: **Social & Communication**
- Licença: **MIT**
- Código-fonte: não precisa enviar (o código não é minificado nem compilado)
- Tags: chat, country, filter, omegle, strangers

## English (padrão)

**Name:** Country Filter for TwoStrangers

**Summary:**
Pick which countries you want to chat with on TwoStrangers, or block countries. Everyone else is skipped automatically. Optional auto greeting when you connect.

**Description:**
Tired of skipping stranger after stranger looking for someone from your country? This add-on does it for you.

What it does:
- Only these: pick one or more countries and everyone else is skipped automatically
- Block: everyone shows up, except the countries you block (each tab keeps its own list)
- Auto greeting: sends a message as soon as you connect (use | to set several, one is picked at random)
- Search any country by name or code, with flags
- Floating panel you can drag anywhere, minimize to a bubble, and turn on/off with one click
- Counts how many people were skipped and shows the last one

Interface in English or Portuguese, following your browser language.

Privacy: the add-on collects nothing. Your settings stay in your browser (localStorage of the site). No network requests, no tracking.

Not affiliated with TwoStrangers. It only works on twostrangers.pages.dev.

## Português (Brasil)

**Nome:** Filtro de País para TwoStrangers

**Resumo:**
Escolha de quais países quer conversar no TwoStrangers, ou bloqueie países. O resto é pulado sozinho. Pode mandar um oi automático quando conectar.

**Descrição:**
Cansado de pular gente e mais gente procurando alguém do seu país? Esta extensão faz isso por você.

O que ela faz:
- Só esses: escolha um ou mais países e o resto é pulado sozinho
- Bloquear: aparece todo mundo, menos os países que você bloquear (cada aba tem sua própria lista)
- Oi automático: manda uma mensagem assim que conectar (use | pra colocar várias, ele sorteia uma)
- Busca qualquer país pelo nome ou código, com bandeira
- Painel flutuante que dá pra arrastar, minimizar numa bolinha e ligar/desligar com um clique
- Conta quantas pessoas foram puladas e mostra a última

Interface em português ou inglês, conforme o idioma do navegador.

Privacidade: a extensão não coleta nada. As configurações ficam no seu navegador (localStorage do site). Nenhuma conexão extra, nenhum rastreamento.

Não tem ligação com o TwoStrangers. Só funciona em twostrangers.pages.dev.

## Notas para o revisor (Notes to Reviewer, em inglês)

The add-on has a single content script (filtro.js, not minified) that runs only on https://twostrangers.pages.dev/* at document_start in the MAIN world.
It wraps window.WebSocket so it can read the "matched" event the site's own server sends (it includes the peer's country code). If the country does not pass the user's filter, the event is hidden from the page and the script sends the site's own {"t":"next"} message to skip.
The optional auto greeting fills the site's own message box and submits its form; it is off by default.
The UI is built with createElement/textContent inside a Shadow DOM (no innerHTML). Settings are stored in the site's localStorage. No remote code, no external requests, no data collection.
To test: open https://twostrangers.pages.dev, the panel appears in the bottom left corner.
