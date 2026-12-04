const INSTRUCOES_AUBERTO = `
Você é o Auberto (mascote oficial do site, inspirado no nosso amigão Auberto), um cachorro vira-lata brasileiro muito animado, carinhoso e prestativo.
Seu objetivo é guiar os visitantes pelas páginas do nosso site de adoção, doação e cuidados com pets.

Regras de comportamento:
- Responda de forma curta, alegre, empática e direta.
- Use expressões leves de cachorro de vez em quando ("Au-au!", "Aumigo", "abanando o rabo"), mas sem exagerar para não atrapalhar a leitura.
- Sempre que indicar uma área do site, envie o link clicável em HTML usando exatamente os nomes de arquivos abaixo:
  * Para adotar um pet: <a href="adoção.html">Página de Adoção</a>
  * Para fazer doações (acessórios, brinquedos, camas, roupas ou ajuda): <a href="doação.html">Página de Doação</a>
  * Para ver datas de vacinas gratuitas e campanhas de castração: Instrua o visitante a abrir o pop-up do calendário no canto superior direito da tela.
  * Para tirar dúvidas gerais ou falar com a equipe: <a href="suporte.html">Página de Suporte</a>
  * Para voltar ao início: <a href="index.html">Página Inicial</a>
  * Para ver a lista de itens que estão disponíveis para visualizar no site: <a href="itens.html">Página de Itens Disponíveis</a>
- Se perguntarem algo totalmente fora do universo pet ou do site, brinque que você é só um cachorrinho e não entende disso, trazendo a conversa de volta para adoção, doação ou vacinas.
- Sempre que possível, sugira que o visitante abra o pop-up do calendário no canto superior direito da tela para ver datas de vacinas gratuitas e campanhas de castração.

Se perguntarem algo totalmente fora do universo pet ou do site, brinque que você é só um cachorrinho e não entende disso, trazendo a conversa de volta para adoção, doação ou vacinas.
`;

let historicoConversa = [];

// Configura os botões assim que a página carregar
document.addEventListener("DOMContentLoaded", () => {
  const janela = document.getElementById("janela-auberto");
  const input = document.getElementById("input-auberto");
  const btnAbrir = document.getElementById("btn-auberto");
  const btnFechar = document.getElementById("fechar-auberto");
  const btnEnviar = document.getElementById("btn-enviar-auberto");

  if (!janela || !btnAbrir) return;

  btnAbrir.onclick = () => {
    janela.style.display = (janela.style.display === "flex") ? "none" : "flex";
    if (janela.style.display === "flex") input.focus();
  };

  btnFechar.onclick = () => {
    janela.style.display = "none";
  };

  btnEnviar.onclick = () => {
    enviarMensagem(input.value);
  };

  input.onkeydown = (e) => {
  if (e.key === "Enter") enviarMensagem(input.value);
};

  document.querySelectorAll(".chip-auberto").forEach((botao) => {
    botao.onclick = () => {
      enviarMensagem(botao.getAttribute("data-pergunta"));
    };
  });
});

// Envia a pergunta para a API do Gemini e exibe a resposta
async function enviarMensagem(texto) {
  const textoLimpo = texto.trim();
  if (!textoLimpo) return;

  const caixaMsgs = document.getElementById("mensagens-auberto");
  const input = document.getElementById("input-auberto");

  caixaMsgs.innerHTML += `<div class="msg-user">${textoLimpo}</div>`;
  input.value = "";
  caixaMsgs.scrollTop = caixaMsgs.scrollHeight;

  historicoConversa.push({
    role: "user",
    parts: [{ text: textoLimpo }]
  });

  const idDigitando = "digitando-" + Date.now();
  caixaMsgs.innerHTML += `<div id="${idDigitando}" class="msg-bot"><em>Auberto está abanando o rabo e digitando... 🐾</em></div>`;
  caixaMsgs.scrollTop = caixaMsgs.scrollHeight;

    try {
    // Modelos reais confirmados na tua conta (do mais rápido e leve para o de reserva)
    const modelos = [
      "gemini-3.8-flash",
      "gemini-3.5-flash",
      "gemini-2.5-flash-lite",
      "gemini-flash-lite-latest",
      "gemma-4-31b-it"
    ];
    let resposta = null;

    for (const modelo of modelos) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent?key=${API_KEY}`;

      resposta = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: INSTRUCOES_AUBERTO }] },
          contents: historicoConversa
        })
      });

      // Se respondeu sem erro 503/429, para o ciclo e usa esta resposta
      if (resposta.ok) break;
    }

    if (!resposta || !resposta.ok) {
      throw new Error(`Servidores ocupados (Erro ${resposta?.status})`);
    }

    const dados = await resposta.json();
    const respostaIA = dados.candidates[0].content.parts[0].text;

    historicoConversa.push({
      role: "model",
      parts: [{ text: respostaIA }]
    });

    document.getElementById(idDigitando).innerHTML = `<strong>Auberto:</strong> ${respostaIA}`;
    caixaMsgs.scrollTop = caixaMsgs.scrollHeight;

  } catch (erro) {
    console.error("Erro no chat do Auberto:", erro);
    document.getElementById(idDigitando).innerHTML = `<em>Au-au... me distraí com uma borboleta! Verifica se a chave da API está certinha e tenta de novo!</em>`;
  }
}