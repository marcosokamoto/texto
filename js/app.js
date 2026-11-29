
"use strict";

// Elementos da aplicação

const textoOriginal = document.querySelector("#texto-original");
const textoResultado = document.querySelector("#texto-resultado");

const contagemOriginal = document.querySelector("#contagem-original");
const contagemResultado = document.querySelector("#contagem-resultado");

const status = document.querySelector("#status");

const botaoCopiar = document.querySelector("#copiar");
const botaoLimpar = document.querySelector("#limpar");
const botaoTema = document.querySelector("#alternar-tema");
const iconeTema = document.querySelector("#icone-tema");

const botoesFerramentas = document.querySelectorAll("[data-acao]");

// Controle da sequência de operações

let possuiResultado = false;

// Contagem de palavras, caracteres e linhas

function contarTexto(texto) {
    const palavras = texto.trim()
        ? texto.trim().split(/\s+/u).length
        : 0;

    const caracteres = texto.length;

    const linhas = texto
        ? texto.split(/\r\n|\r|\n/u).length
        : 0;

    return {
        palavras,
        caracteres,
        linhas
    };
}

// Atualizar contadores

function atualizarContagem() {
    const original = contarTexto(textoOriginal.value);
    const resultado = contarTexto(textoResultado.value);

    contagemOriginal.textContent =
        `${original.palavras} palavras · ${original.caracteres} caracteres`;

    contagemResultado.textContent =
        `${resultado.palavras} palavras · ${resultado.caracteres} caracteres`;
}

// Exibir resultado

function exibirResultado(texto, mensagem) {
    textoResultado.value = texto;
    possuiResultado = true;

    status.textContent = mensagem;

    atualizarContagem();
}

// Converter texto

function converterTexto(acao, texto) {
    switch (acao) {

        case "maiusculas":
            return texto.toLocaleUpperCase("pt-BR");

        case "minusculas":
            return texto.toLocaleLowerCase("pt-BR");

        case "iniciais":
            return texto
                .toLocaleLowerCase("pt-BR")
                .replace(
                    /(^|[\s-])(\p{L})/gu,
                    trecho => trecho.toLocaleUpperCase("pt-BR")
                );

        case "espacos":
            return texto
                .split(/\r\n|\r|\n/u)
                .map(linha =>
                    linha.replace(/[ \t]+/gu, " ").trim()
                )
                .join("\n");

        case "linhas-vazias":
            return texto
                .split(/\r\n|\r|\n/u)
                .filter(linha => linha.trim() !== "")
                .join("\n");

        case "ordenar":
            return texto
                .split(/\r\n|\r|\n/u)
                .sort((a, b) =>
                    a.localeCompare(b, "pt-BR", {
                        sensitivity: "base"
                    })
                )
                .join("\n");

        case "duplicadas": {
            const linhas = texto.split(/\r\n|\r|\n/u);
            const linhasUnicas = [...new Set(linhas)];

            return linhasUnicas.join("\n");
        }

        default:
            return texto;
    }
}

// Executar ferramentas em sequência

function executarFerramenta(acao) {

    // Se já existe um resultado, utilizar esse conteúdo.
    // Caso contrário, utilizar o texto original.

    const textoAtual = possuiResultado
        ? textoResultado.value
        : textoOriginal.value;

    if (!textoAtual.trim()) {
        status.textContent = "Digite ou cole um texto primeiro.";

        if (!possuiResultado) {
            textoOriginal.focus();
        }

        return;
    }

    const resultado = converterTexto(acao, textoAtual);

    const mensagens = {
        maiusculas: "Texto convertido para maiúsculas.",
        minusculas: "Texto convertido para minúsculas.",
        iniciais: "Iniciais das palavras convertidas.",
        espacos: "Espaços duplicados removidos.",
        "linhas-vazias": "Linhas vazias removidas.",
        ordenar: "Linhas organizadas em ordem alfabética.",
        duplicadas: "Linhas duplicadas removidas."
    };

    exibirResultado(resultado, mensagens[acao]);
}

// Eventos dos botões de ferramentas

botoesFerramentas.forEach(botao => {
    botao.addEventListener("click", () => {
        executarFerramenta(botao.dataset.acao);
    });
});

// Quando o texto original for alterado,
// reiniciar a sequência de operações.

textoOriginal.addEventListener("input", () => {

    possuiResultado = false;

    textoResultado.value = "";

    status.textContent = "";

    atualizarContagem();
});

// Copiar resultado

botaoCopiar.addEventListener("click", async () => {

    const resultado = textoResultado.value;

    if (!resultado) {
        status.textContent = "Não existe resultado para copiar.";
        return;
    }

    try {

        await navigator.clipboard.writeText(resultado);

        status.textContent = "Resultado copiado com sucesso.";

    } catch {

        textoResultado.focus();
        textoResultado.select();

        const copiado = document.execCommand("copy");

        status.textContent = copiado
            ? "Resultado copiado com sucesso."
            : "Não foi possível copiar automaticamente. Selecione e copie o texto.";
    }
});

// Limpar os campos

botaoLimpar.addEventListener("click", () => {

    textoOriginal.value = "";
    textoResultado.value = "";

    possuiResultado = false;

    status.textContent = "Campos limpos.";

    atualizarContagem();

    textoOriginal.focus();
});

// Alternância entre tema claro e escuro

let temaAtual = "escuro";

function alternarTema() {

    temaAtual = temaAtual === "escuro"
        ? "claro"
        : "escuro";

    document.documentElement.dataset.tema =
        temaAtual === "claro"
            ? "claro"
            : "escuro";

    if (temaAtual === "claro") {

        botaoTema.setAttribute(
            "aria-label",
            "Ativar tema escuro"
        );

        botaoTema.title = "Ativar tema escuro";

        iconeTema.textContent = "☾";

        botaoTema.querySelector(".texto-tema").textContent =
            "Tema escuro";

    } else {

        botaoTema.setAttribute(
            "aria-label",
            "Ativar tema claro"
        );

        botaoTema.title = "Ativar tema claro";

        iconeTema.textContent = "☀";

        botaoTema.querySelector(".texto-tema").textContent =
            "Tema claro";
    }

    status.textContent = `Tema ${temaAtual} ativado.`;
}

botaoTema.addEventListener("click", alternarTema);

// Inicialização

atualizarContagem();
