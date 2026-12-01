
// ==========================================
// 1. CARROSSEL DE ANIMAIS
// ==========================================

const janelaCarrossel = document.querySelector(".janela-carrossel");

if (janelaCarrossel) {
    const trilho = janelaCarrossel.querySelector(".trilho-carrossel");

    if (trilho) {
        const cartoes = Array.from(trilho.children);
        const botaoAnterior = document.querySelector(".seta-carrossel.anterior");
        const botaoProximo = document.querySelector(".seta-carrossel.proximo");
        const indicador = document.querySelector(".indicador-carrossel");

        let posicao = 0;
        let intervaloCarrossel;
        let quantidadeVisivel = 3;

        function atualizarCarrossel() {
            if (cartoes.length === 0) return;

            if (window.innerWidth <= 560) {
                quantidadeVisivel = 1;
            } else if (window.innerWidth <= 800) {
                quantidadeVisivel = 2;
            } else {
                quantidadeVisivel = 3;
            }

            const larguraCartao = cartoes[0].getBoundingClientRect().width;
            const estilosTrilho = getComputedStyle(trilho);
            const espacamento = parseFloat(estilosTrilho.gap) || 0;

            const ultimaPosicao = Math.max(
                0,
                cartoes.length - quantidadeVisivel
            );

            posicao = Math.min(posicao, ultimaPosicao);

            trilho.style.transform =
                `translateX(-${posicao * (larguraCartao + espacamento)}px)`;

            if (indicador) {
                indicador.textContent =
                    `${posicao + 1} de ${ultimaPosicao + 1}`;
            }
        }

        function proximoAnimal() {
            const ultimaPosicao = Math.max(
                0,
                cartoes.length - quantidadeVisivel
            );

            posicao = posicao >= ultimaPosicao ? 0 : posicao + 1;

            atualizarCarrossel();
        }

        function animalAnterior() {
            const ultimaPosicao = Math.max(
                0,
                cartoes.length - quantidadeVisivel
            );

            posicao = posicao <= 0 ? ultimaPosicao : posicao - 1;

            atualizarCarrossel();
        }

        function iniciarRotacao() {
            clearInterval(intervaloCarrossel);

            if (cartoes.length > quantidadeVisivel) {
                intervaloCarrossel = setInterval(proximoAnimal, 4000);
            }
        }

        if (botaoProximo) {
            botaoProximo.addEventListener("click", function() {
                proximoAnimal();
                iniciarRotacao();
            });
        }

        if (botaoAnterior) {
            botaoAnterior.addEventListener("click", function() {
                animalAnterior();
                iniciarRotacao();
            });
        }

        window.addEventListener("resize", function() {
            atualizarCarrossel();
            iniciarRotacao();
        });

        atualizarCarrossel();
        iniciarRotacao();
    }
}


// ==========================================
// 2. FUNÇÃO PARA PRÉ-VISUALIZAR FOTOS
// ==========================================

function configurarPreview(campo, imagem, texto) {
    if (!campo || !imagem || !texto) return;

    campo.addEventListener("change", function() {
        const arquivo = campo.files[0];

        if (!arquivo) {
            imagem.removeAttribute("src");
            imagem.style.display = "none";
            texto.style.display = "block";
            return;
        }

        if (!arquivo.type.startsWith("image/")) {
            alert("Selecione um arquivo de imagem válido.");

            campo.value = "";
            imagem.removeAttribute("src");
            imagem.style.display = "none";
            texto.style.display = "block";
            return;
        }

        const leitor = new FileReader();

        leitor.onload = function() {
            imagem.src = leitor.result;
            imagem.style.display = "block";
            texto.style.display = "none";
        };

        leitor.onerror = function() {
            alert("Não foi possível carregar a imagem.");
        };

        leitor.readAsDataURL(arquivo);
    });
}


// Pré-visualização da foto do animal
const campoFoto = document.querySelector("#foto-animal");
const previewFoto = document.querySelector("#preview-foto");
const textoPreview = document.querySelector("#texto-preview");

configurarPreview(campoFoto, previewFoto, textoPreview);


// Pré-visualização da foto do item
const fotoItem = document.querySelector("#foto-item");
const previewItem = document.querySelector("#preview-item");
const textoPreviewItem = document.querySelector("#texto-preview-item");

configurarPreview(fotoItem, previewItem, textoPreviewItem);


// ==========================================
// 3. FUNÇÕES AUXILIARES
// ==========================================

function lerLocalStorage(chave) {
    try {
        const dados = JSON.parse(localStorage.getItem(chave));
        return Array.isArray(dados) ? dados : [];
    } catch (erro) {
        console.error("Erro ao ler o armazenamento:", erro);
        return [];
    }
}

function mostrarMensagem(elemento, texto, sucesso) {
    if (!elemento) return;

    elemento.textContent = texto;
    elemento.style.color = sucesso ? "#3F6748" : "#B3261E";
}

function lerFoto(arquivo) {
    return new Promise(function(resolve, reject) {
        const leitor = new FileReader();

        leitor.onload = function() {
            resolve(leitor.result);
        };

        leitor.onerror = function() {
            reject(new Error("Não foi possível ler a imagem."));
        };

        leitor.readAsDataURL(arquivo);
    });
}

function limparPreview(imagem, texto) {
    if (imagem) {
        imagem.removeAttribute("src");
        imagem.style.display = "none";
    }

    if (texto) {
        texto.style.display = "block";
    }
}


// ==========================================
// 4. CADASTRO E ARMAZENAMENTO DOS ANIMAIS
// ==========================================

const formularioAnimal = document.querySelector(
    ".cadastro-animal .formulario-cadastro"
);

const mensagem = document.querySelector("#mensagem-cadastro");

if (formularioAnimal && mensagem && campoFoto) {

    formularioAnimal.addEventListener("submit", async function(event) {
        event.preventDefault();

        if (!formularioAnimal.checkValidity()) {
            formularioAnimal.reportValidity();
            return;
        }

        const arquivo = campoFoto.files[0];

        if (!arquivo || !arquivo.type.startsWith("image/")) {
            mostrarMensagem(
                mensagem,
                "Selecione uma imagem válida do animal.",
                false
            );
            return;
        }

        const tamanhoMaximo = 1.5 * 1024 * 1024;

        if (arquivo.size > tamanhoMaximo) {
            mostrarMensagem(
                mensagem,
                "A imagem deve ter no máximo 1,5 MB.",
                false
            );
            return;
        }

        try {
            const foto = await lerFoto(arquivo);

            const novoAnimal = {
                id: Date.now() + Math.random(),
                nome: document.querySelector("#nome").value.trim(),
                especie: document.querySelector("#especie").value,
                idade: document.querySelector("#idade").value,
                sexo: document.querySelector("#sexo").value,
                porte: document.querySelector("#porte").value,
                cidade: document.querySelector("#cidade").value.trim(),
                saude: document.querySelector("#saude").value.trim(),
                descricao: document.querySelector("#descricao").value.trim(),
                contato: document.querySelector("#contato").value.trim(),
                foto: foto
            };

            const animais = lerLocalStorage("animaisDOACAO");

            animais.push(novoAnimal);

            localStorage.setItem(
                "animaisDOACAO",
                JSON.stringify(animais)
            );

            mostrarMensagem(
                mensagem,
                "Animal cadastrado com sucesso! 🐾",
                true
            );

            formularioAnimal.reset();
            limparPreview(previewFoto, textoPreview);

        } catch (erro) {
            mostrarMensagem(
                mensagem,
                "Não foi possível salvar o animal. Verifique o espaço disponível no navegador.",
                false
            );

            console.error("Erro ao cadastrar animal:", erro);
        }
    });
}


// ==========================================
// 5. CADASTRO E ARMAZENAMENTO DOS ITENS
// ==========================================

const formularioItens = document.querySelector("#formulario-itens");
const mensagemItens = document.querySelector("#mensagem-itens");

if (formularioItens && mensagemItens && fotoItem) {

    formularioItens.addEventListener("submit", async function(event) {
        event.preventDefault();

        if (!formularioItens.checkValidity()) {
            formularioItens.reportValidity();
            return;
        }

        const arquivo = fotoItem.files[0];

        if (!arquivo || !arquivo.type.startsWith("image/")) {
            mostrarMensagem(
                mensagemItens,
                "Selecione uma imagem válida do item.",
                false
            );
            return;
        }

        const tamanhoMaximo = 1.5 * 1024 * 1024;

        if (arquivo.size > tamanhoMaximo) {
            mostrarMensagem(
                mensagemItens,
                "A imagem deve ter no máximo 1,5 MB.",
                false
            );
            return;
        }

        try {
            const foto = await lerFoto(arquivo);

            const novoItem = {
                id: Date.now() + Math.random(),
                nomeDoador: document.querySelector("#nome-doador").value.trim(),
                email: document.querySelector("#email-doador").value.trim(),
                telefone: document.querySelector("#telefone-doador").value.trim(),
                tipo: document.querySelector("#tipo-item").value,
                nome: document.querySelector("#nome-item").value.trim(),
                quantidade: document.querySelector("#quantidade-item").value,
                estado: document.querySelector("#estado-item").value,
                descricao: document.querySelector("#descricao-item").value.trim(),
                foto: foto
            };

            const itens = lerLocalStorage("itensDOACAO");

            itens.push(novoItem);

            localStorage.setItem(
                "itensDOACAO",
                JSON.stringify(itens)
            );

            mostrarMensagem(
                mensagemItens,
                "Item cadastrado com sucesso! 🎁",
                true
            );

            formularioItens.reset();
            limparPreview(previewItem, textoPreviewItem);

        } catch (erro) {
            mostrarMensagem(
                mensagemItens,
                "Não foi possível salvar o item. Verifique o espaço disponível no navegador.",
                false
            );

            console.error("Erro ao cadastrar item:", erro);
        }
    });
}


// ==========================================
// 6. CENTRAL DE SUPORTE DOACÃO
// ==========================================

const formPesquisa = document.querySelector("#search-form");
const inputPesquisa = document.querySelector("#search-input");

const perguntas = document.querySelectorAll(".faq-item");
const cartoesAjuda = document.querySelectorAll(".help-card");

const semResultados = document.querySelector("#no-results");

function normalizeText(text) {
    return text
        .toLocaleLowerCase("pt-BR")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

function filterHelp(term) {
    const query = normalizeText(term.trim());

    let perguntasVisiveis = 0;
    let cartoesVisiveis = 0;

    perguntas.forEach(function(item) {
        const texto = normalizeText(
            item.textContent + " " +
            (item.dataset.keywords || "")
        );

        const corresponde = !query || texto.includes(query);

        item.hidden = !corresponde;

        if (corresponde) {
            perguntasVisiveis++;
        }
    });

    cartoesAjuda.forEach(function(cartao) {
        const texto = normalizeText(
            cartao.textContent + " " +
            (cartao.dataset.keywords || "")
        );

        const corresponde = !query || texto.includes(query);

        cartao.hidden = !corresponde;

        if (corresponde) {
            cartoesVisiveis++;
        }
    });

    if (semResultados) {
        semResultados.hidden =
            perguntasVisiveis > 0 || cartoesVisiveis > 0;
    }
}

if (formPesquisa && inputPesquisa) {

    formPesquisa.addEventListener("submit", function(event) {
        event.preventDefault();

        filterHelp(inputPesquisa.value);

        const secaoAjuda = document.querySelector("#ajuda");

        if (secaoAjuda) {
            secaoAjuda.scrollIntoView({
                behavior: "smooth"
            });
        }
    });

    inputPesquisa.addEventListener("input", function() {
        filterHelp(inputPesquisa.value);
    });

    filterHelp("");
}


// ==========================================
// 7. EXIBIR E REMOVER ANIMAIS DA ADOÇÃO
// ==========================================

const listaAnimais = document.querySelector("#lista-animais");

if (listaAnimais) {

    function carregarAnimais() {
        listaAnimais.innerHTML = "";

        const animais = lerLocalStorage("animaisDOACAO");

        if (animais.length === 0) {
            listaAnimais.textContent =
                "Ainda não temos animais cadastrados para adoção.";
            return;
        }

        animais.forEach(function(animal, indice) {

            // Cartão do animal
            const cartao = document.createElement("article");
            cartao.classList.add("cartao-adocao");

            // Foto do animal
            const foto = document.createElement("img");

            foto.src = animal.foto || "";
            foto.alt = "Foto de " + (animal.nome || "animal");
            foto.classList.add("foto-animal-adocao");

            // Imagem alternativa
            const fotoIndisponivel = document.createElement("div");

            fotoIndisponivel.classList.add("foto-indisponivel");
            fotoIndisponivel.textContent = "Foto não disponível";
            fotoIndisponivel.style.display = "none";

            foto.addEventListener("error", function() {
                foto.style.display = "none";
                fotoIndisponivel.style.display = "flex";
            });

            // Nome
            const nome = document.createElement("h3");
            nome.textContent = animal.nome || "Animal sem nome";

            // Espécie
            const especie = document.createElement("p");

            especie.textContent =
                animal.especie === "cachorro" ? "Cachorro" :
                animal.especie === "gato" ? "Gato" :
                animal.especie || "Não informado";

            // Idade
            const idade = document.createElement("p");
            idade.textContent = "Idade: " + (animal.idade || "Não informada");

            // Sexo
            const sexo = document.createElement("p");
            sexo.textContent = "Sexo: " + (animal.sexo || "Não informado");

            // Porte
            const porte = document.createElement("p");
            porte.textContent = "Porte: " + (animal.porte || "Não informado");

            // Cidade
            const cidade = document.createElement("p");
            cidade.textContent = animal.cidade || "Cidade não informada";

            // Botão conhecer pet
            const botao = document.createElement("button");

            botao.type = "button";
            botao.textContent = "Conhecer pet";
            botao.classList.add("botao-conhecer");

            botao.addEventListener("click", function() {
                abrirDetalhesAnimal(animal);
            });

            // Botão remover cadastro
            const botaoRemover = document.createElement("button");

            botaoRemover.type = "button";
            botaoRemover.textContent = "Remover cadastro";
            botaoRemover.classList.add("botao-remover");

            botaoRemover.addEventListener("click", function() {

                const confirmar = confirm(
                    "Tem certeza que deseja remover " +
                    (animal.nome || "este animal") +
                    " do cadastro?"
                );

                if (!confirmar) return;

                // Remove somente o cartão selecionado
                const animaisAtualizados = lerLocalStorage("animaisDOACAO");

                animaisAtualizados.splice(indice, 1);

                try {
                    localStorage.setItem(
                        "animaisDOACAO",
                        JSON.stringify(animaisAtualizados)
                    );

                    carregarAnimais();

                } catch (erro) {
                    alert("Não foi possível remover o cadastro.");
                    console.error("Erro ao remover animal:", erro);
                }
            });

            // Adiciona os elementos ao cartão
            cartao.appendChild(foto);
            cartao.appendChild(fotoIndisponivel);
            cartao.appendChild(nome);
            cartao.appendChild(especie);
            cartao.appendChild(idade);
            cartao.appendChild(sexo);
            cartao.appendChild(porte);
            cartao.appendChild(cidade);
            cartao.appendChild(botao);
            cartao.appendChild(botaoRemover);

            listaAnimais.appendChild(cartao);
        });
    }

    carregarAnimais();
}


// ==========================================
// 8. ABRIR DETALHES DO ANIMAL
// ==========================================

const modalAnimal = document.querySelector("#modal-animal");
const fecharModal = document.querySelector("#fechar-modal");

function abrirDetalhesAnimal(animal) {

    if (!modalAnimal) return;

    const modalFoto = document.querySelector("#modal-foto");
    const modalNome = document.querySelector("#modal-nome");
    const modalEspecie = document.querySelector("#modal-especie");
    const modalIdade = document.querySelector("#modal-idade");
    const modalSexo = document.querySelector("#modal-sexo");
    const modalPorte = document.querySelector("#modal-porte");
    const modalCidade = document.querySelector("#modal-cidade");
    const modalSaude = document.querySelector("#modal-saude");
    const modalDescricao = document.querySelector("#modal-descricao");
    const modalContato = document.querySelector("#modal-contato");

    if (modalFoto) {
        modalFoto.src = animal.foto || "";
        modalFoto.alt = "Foto de " + (animal.nome || "animal");
    }

    if (modalNome) {
        modalNome.textContent = animal.nome || "Animal sem nome";
    }

    if (modalEspecie) {
        modalEspecie.textContent = "Espécie: " + (animal.especie || "Não informada");
    }

    if (modalIdade) {
        modalIdade.textContent = "Idade: " + (animal.idade || "Não informada");
    }

    if (modalSexo) {
        modalSexo.textContent = "Sexo: " + (animal.sexo || "Não informado");
    }

    if (modalPorte) {
        modalPorte.textContent = "Porte: " + (animal.porte || "Não informado");
    }

    if (modalCidade) {
        modalCidade.textContent = "Cidade: " + (animal.cidade || "Não informada");
    }

    if (modalSaude) {
        modalSaude.textContent = "Saúde: " + (animal.saude || "Não informada");
    }

    if (modalDescricao) {
        modalDescricao.textContent = "Descrição: " + (animal.descricao || "Sem descrição.");
    }

    if (modalContato) {
        modalContato.textContent = "Contato: " + (animal.contato || "Não informado");
    }

    modalAnimal.style.display = "flex";
}


// ==========================================
// 9. FECHAR JANELA DO ANIMAL
// ==========================================

if (modalAnimal && fecharModal) {

    // Fechar pelo botão de fechar
    fecharModal.addEventListener("click", function() {
        modalAnimal.style.display = "none";
    });

    // Fechar clicando fora do conteúdo
    modalAnimal.addEventListener("click", function(event) {
        if (event.target === modalAnimal) {
            modalAnimal.style.display = "none";
        }
    });

    // Fechar usando a tecla ESC
    document.addEventListener("keydown", function(event) {
        if (event.key === "Escape") {
            modalAnimal.style.display = "none";
        }
    });
}


// ==========================================
// 10. MENSAGEM DE INICIALIZAÇÃO
// ==========================================

console.log("JavaScript do DOACÃO carregado com sucesso! 🐾");
