
const API_URL = "https://pokeapi.co/api/v2/pokemon/";

const pokemonList = document.getElementById("pokemonList");
const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const loadMoreButton = document.getElementById("loadMore");
const message = document.getElementById("message");

let offset = 0;
const limit = 20;

let pokemons = [];
let carregando = false;

// Traduz os tipos para português
const tipos = {
    normal: "Normal",
    fire: "Fogo",
    water: "Água",
    grass: "Planta",
    electric: "Elétrico",
    ice: "Gelo",
    fighting: "Lutador",
    poison: "Veneno",
    ground: "Terra",
    flying: "Voador",
    psychic: "Psíquico",
    bug: "Inseto",
    rock: "Pedra",
    ghost: "Fantasma",
    dragon: "Dragão",
    dark: "Sombrio",
    steel: "Aço",
    fairy: "Fada"
};

// Busca os Pokémon na API
async function buscarPokemons() {
    if (carregando) return;

    carregando = true;
    loadMoreButton.disabled = true;
    message.textContent = "Carregando Pokémon...";

    try {
        const resposta = await fetch(
            `${API_URL}?limit=${limit}&offset=${offset}`
        );

        if (!resposta.ok) {
            throw new Error("Erro ao buscar Pokémon.");
        }

        const dados = await resposta.json();

        // Busca os detalhes de cada Pokémon
        const detalhes = await Promise.all(
            dados.results.map(async (pokemon) => {
                const respostaDetalhes = await fetch(pokemon.url);
                return await respostaDetalhes.json();
            })
        );

        pokemons.push(...detalhes);

        offset += limit;

        mostrarPokemons();

    } catch (erro) {
        message.textContent = "Não foi possível carregar os Pokémon.";
        console.error(erro);
    } finally {
        carregando = false;
        loadMoreButton.disabled = false;
    }
}

// Mostra os Pokémon na tela
function mostrarPokemons() {
    const pesquisa = searchInput.value.toLowerCase().trim();
    const tipoSelecionado = typeFilter.value;

    const filtrados = pokemons.filter((pokemon) => {
        const nomeCorresponde = pokemon.name.includes(pesquisa);

        const tipoCorresponde =
            !tipoSelecionado ||
            pokemon.types.some(
                tipo => tipo.type.name === tipoSelecionado
            );

        return nomeCorresponde && tipoCorresponde;
    });

    pokemonList.innerHTML = "";

    if (filtrados.length === 0) {
        message.textContent = "Nenhum Pokémon encontrado.";
        return;
    }

    message.textContent = `${filtrados.length} Pokémon encontrados.`;

    filtrados.forEach((pokemon) => {
        const card = document.createElement("div");
        card.classList.add("pokemon-card");

        const numero = String(pokemon.id).padStart(3, "0");

        const imagem = pokemon.sprites.other["official-artwork"].front_default
            || pokemon.sprites.front_default;

        const tiposHTML = pokemon.types.map((tipo) => {
            return `<span class="type">${tipos[tipo.type.name] || tipo.type.name}</span>`;
        }).join("");

        card.innerHTML = `
            <span class="pokemon-number">#${numero}</span>

            <img
                src="${imagem || ""}"
                alt="${pokemon.name}"
                loading="lazy"
            >

            <h2>${pokemon.name}</h2>

            <div class="types">
                ${tiposHTML}
            </div>
        `;

        pokemonList.appendChild(card);
    });
}

// Pesquisa por nome
searchInput.addEventListener("input", mostrarPokemons);

// Filtra por tipo
typeFilter.addEventListener("change", mostrarPokemons);

// Carrega mais Pokémon
loadMoreButton.addEventListener("click", buscarPokemons);

// Inicia o projeto
buscarPokemons();
