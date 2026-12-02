
// ==========================================
// 1. CARROSSEL DE ANIMAIS
// ==========================================

const janelaCarrossel = document.querySelector(".janela-carrossel");

if (janelaCarrossel) {
    const trilho = janelaCarrossel.querySelector(".trilho-carrossel");

    if (trilho) {

        // Busca os animais cadastrados
        const animaisCadastrados = lerLocalStorage("animaisDOACAO");

        // Se houver animais cadastrados, substitui os demonstrativos
        // Mantém os cartões demonstrativos e substitui
// somente a quantidade correspondente aos cadastros.

if (animaisCadastrados.length > 0) {

    const cartoesDemonstrativos = Array.from(trilho.children);

    // Remove os demonstrativos do final, um por cadastro
    const quantidadeRemover = Math.min(
        animaisCadastrados.length,
        cartoesDemonstrativos.length
    );

    for (let i = 0; i < quantidadeRemover; i++) {
        trilho.removeChild(trilho.lastElementChild);
    }

    // Adiciona os animais cadastrados
    animaisCadastrados.forEach(function(animal) {

        const cartao = document.createElement("article");
        cartao.classList.add("cartao-animal");

        const foto = document.createElement("img");
        foto.src = animal.foto || "";
        foto.alt = "Foto de " + (animal.nome || "animal");

        const informacoes = document.createElement("div");
        informacoes.classList.add("informacoes-animal");

        const nome = document.createElement("h3");
        nome.textContent = animal.nome || "Animal sem nome";

        const especie = document.createElement("p");
        especie.textContent =
            (animal.especie === "cachorro" ? "Cachorro" :
            animal.especie === "gato" ? "Gato" :
            animal.especie || "Não informado") +
            " • Idade: " + (animal.idade || "Não informada");

        const cidade = document.createElement("p");
        cidade.classList.add("cidade-animal");
        cidade.textContent = animal.cidade || "Cidade não informada";

        const botao = document.createElement("button");
        botao.type = "button";
        botao.textContent = "Conheça o Pet";

        botao.addEventListener("click", function() {
            window.location.href =
                "adoção.html?animal=" + encodeURIComponent(animal.id);
        });

        informacoes.appendChild(nome);
        informacoes.appendChild(especie);
        informacoes.appendChild(cidade);
        informacoes.appendChild(botao);

        cartao.appendChild(foto);
        cartao.appendChild(informacoes);

        trilho.appendChild(cartao);
    });
}

        // Configuração do carrossel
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

            // Foto
            const foto = document.createElement("img");
            foto.src = animal.foto || "";
            foto.alt = "Foto de " + (animal.nome || "animal");
            foto.classList.add("foto-animal-adocao");

            // Nome
            const nome = document.createElement("h3");
            nome.textContent = animal.nome || "Animal sem nome";

            // Espécie
            const especie = document.createElement("p");
            especie.textContent =
                animal.especie === "cachorro" ? "Cachorro" :
                animal.especie === "gato" ? "Gato" :
                animal.especie || "Não informado";

            // Cidade
            const cidade = document.createElement("p");
            cidade.textContent = animal.cidade || "Cidade não informada";

            // Botão conhecer pet
            const botao = document.createElement("button");
            botao.type = "button";
            botao.textContent = "Conheça o Pet";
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
            cartao.appendChild(nome);
            cartao.appendChild(especie);
            cartao.appendChild(cidade);
            cartao.appendChild(botao);
            cartao.appendChild(botaoRemover);

        });
    }

    carregarAnimais();
}


// ==========================================
// 8. CATÁLOGO DE ITENS
// ==========================================

const listaCatalogoItens = document.querySelector(
    "#lista-catalogo-itens"
);

if (listaCatalogoItens) {

    const pesquisaItem = document.querySelector("#pesquisa-item");
    const filtroCategoria = document.querySelector("#filtro-categoria");

    function carregarCatalogoItens() {

        listaCatalogoItens.innerHTML = "";

        const itens = lerLocalStorage("itensDOACAO");

        const pesquisa = pesquisaItem.value.trim().toLowerCase();
        const categoria = filtroCategoria.value;

        const itensFiltrados = itens.filter(function(item) {

            const nomeCorresponde =
                item.nome.toLowerCase().includes(pesquisa);

            const categoriaCorresponde =
                categoria === "" || item.tipo === categoria;

            return nomeCorresponde && categoriaCorresponde;
        });

        if (itensFiltrados.length === 0) {
            listaCatalogoItens.textContent =
                "Nenhum item encontrado.";
            return;
        }

        itensFiltrados.forEach(function(item) {

            const cartao = document.createElement("article");
            cartao.classList.add("card-item-disponivel");

            const foto = document.createElement("img");
            foto.src = item.foto || "";
            foto.alt = "Foto de " + item.nome;

            const nome = document.createElement("h3");
            nome.textContent = item.nome;

            const tipo = document.createElement("p");
            tipo.textContent = item.tipo;

            const quantidade = document.createElement("p");
            quantidade.textContent =
                "Quantidade: " + item.quantidade;

            const estado = document.createElement("p");
            estado.textContent =
                "Conservação: " + item.estado;

          const botao = document.createElement("button");
botao.type = "button";
botao.textContent = "Ver detalhes";

botao.addEventListener("click", function() {

    document.querySelector("#modal-item-foto").src = item.foto || "";
    document.querySelector("#modal-item-nome").textContent = item.nome;

    document.querySelector("#modal-item-categoria").textContent =
        "Categoria: " + item.tipo;

    document.querySelector("#modal-item-quantidade").textContent =
        "Quantidade: " + item.quantidade;

    document.querySelector("#modal-item-estado").textContent =
        "Conservação: " + item.estado;

    document.querySelector("#modal-item-descricao").textContent =
        "Descrição: " + item.descricao;

    document.querySelector("#modal-item-doador").textContent =
        "Doador: " + item.nomeDoador;

    document.querySelector("#modal-item-telefone").textContent =
        "Telefone: " + item.telefone;

    document.querySelector("#modal-item-email").textContent =
        "E-mail: " + item.email;

    document.querySelector("#modal-item").style.display = "flex";

});

            cartao.appendChild(foto);
            cartao.appendChild(nome);
            cartao.appendChild(tipo);
            cartao.appendChild(quantidade);
            cartao.appendChild(estado);
            cartao.appendChild(botao);

            listaCatalogoItens.appendChild(cartao);

        });
    }

    pesquisaItem.addEventListener("input", carregarCatalogoItens);
    filtroCategoria.addEventListener("change", carregarCatalogoItens);

    carregarCatalogoItens();
}


// ==========================================
// 9. ABRIR DETALHES DO ANIMAL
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

    // Botão de interesse em adotar
    const botaoInteresse = document.querySelector("#botao-interesse");

    if (botaoInteresse) {
        botaoInteresse.onclick = function() {

            const nomeAnimal = animal.nome || "este animal";
            const contato = animal.contato || "Contato não informado";

            alert(
                "Que legal! Você tem interesse em adotar " +
                nomeAnimal + "!\n\n" +
                "Entre em contato com o responsável pela doação:\n" +
                contato
            );
        };
    }

}


// ==========================================
// 10. FECHAR JANELA DO ANIMAL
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
// 11. FECHAR MODAL DE DETALHES DOS ITENS
// ==========================================

const modalItem = document.querySelector("#modal-item");
const fecharModalItem = document.querySelector("#fechar-modal-item");

if (modalItem && fecharModalItem) {

    // Fechar pelo botão X
    fecharModalItem.addEventListener("click", function() {
        modalItem.style.display = "none";
    });

    // Fechar clicando fora da janela
    modalItem.addEventListener("click", function(event) {
        if (event.target === modalItem) {
            modalItem.style.display = "none";
        }
    });

    // Fechar pressionando ESC
    document.addEventListener("keydown", function(event) {
        if (event.key === "Escape") {
            modalItem.style.display = "none";
        }
    });

}

 // ==========================================
 // 12. ABRIR ANIMAL SELECIONADO PELO CARROSSEL
 // ==========================================

const parametrosURL = new URLSearchParams(window.location.search);
const idAnimalSelecionado = parametrosURL.get("animal");

if (idAnimalSelecionado) {

    const animaisSalvos = lerLocalStorage("animaisDOACAO");

    const animalSelecionado = animaisSalvos.find(function(animal) {
        return String(animal.id) === idAnimalSelecionado;
    });

    if (animalSelecionado) {
        abrirDetalhesAnimal(animalSelecionado);
    }
}
