import { Rotas } from "./rotas"
import apresentacao from "./recursos/apresentacao/apresentacao.html"
import cadastro from "./recursos/cadastro/cadastro.html"
import entrada from "./recursos/entrada/entrada.html"
import home from "./recursos/home/home.html"
import limpeza from "./recursos/limpeza/limpeza.html"
import { postCadastro } from "./recursos/cadastro/cadastro.controller"
import { postEntrada } from "./recursos/entrada/entrada.controller"
import { getSessao, deleteSessao } from "./recursos/sessao/sessao.controller"
import { acao, acaoAutenticada, exporDiretorioAtivo } from "./servicos/http.server.service"
import { getItem, getItens, postItem } from "./recursos/item/item.controller"
import { postLimpeza } from "./recursos/limpeza/limpeza.controller"

const server: Bun.Server<unknown> = Bun.serve({
    hostname: Bun.env.RENDER === "true" ? "0.0.0.0" : "localhost",
    port: Number(Bun.env.PORT ?? 3000),
    routes: {
        //"/favicon.ico": () => new Response(Bun.file("./src/ativos/icones/favicon.svg"), { headers: { "Content-Type": "image/svg+xml" } }),

        // Fragmentos
        ...exporDiretorioAtivo("fragmentos"),
        
        // Estilos
        ...exporDiretorioAtivo("estilos"),

        // Ilustracoes
        ...exporDiretorioAtivo("ilustracoes"),
        
        // Sessão
        [Rotas.apiSessao]: {
            GET: acao(getSessao, "Não foi possível consultar a sessão."),
            DELETE: acao(deleteSessao)
        },
        
        // Apresentação
        [Rotas.apresentacao]: apresentacao,

        // Cadastro
        [Rotas.cadastro]: cadastro,
        [Rotas.apiCadastro]: { POST: acao(postCadastro, "Não foi possível concluir o cadastro.") },

        // Login
        [Rotas.entrada]: entrada,
        [Rotas.apiEntrada]: { POST: acao(postEntrada, "Não foi possível realizar a entrada.") },

        // Home
        [Rotas.home]: home,
        
        // Limpeza
        [Rotas.limpeza]: limpeza,
        [Rotas.apiLimpeza]: { POST: acaoAutenticada(postLimpeza, "Não foi possível registrar a limpeza.") },

        // Item
        [Rotas.apiItem]: {
            GET: acaoAutenticada(getItens, "Não foi possível localizar seus itens."),
            POST: acaoAutenticada(postItem, "Não foi possível concluir a inclusão do item.")
        },
        [Rotas.apiItemId]: { GET: acaoAutenticada(getItem, "Não foi possível localizar o item.") }
    }
})

console.info(`Servidor rodando em ${server.url}`)

async function encerrarServidor(): Promise<void> {
    console.info("Encerrando servidor...")
    await server.stop()
    console.info("Servidor encerrado.")
    process.exit(0)
}

// O Bun preserva os ouvintes do processo ao recarregar com --hot.
const estado = globalThis as typeof globalThis & { encerrarCasaLimpa?: typeof encerrarServidor }
if (estado.encerrarCasaLimpa) {
    process.off("SIGINT", estado.encerrarCasaLimpa)
    process.off("SIGTERM", estado.encerrarCasaLimpa)
}
estado.encerrarCasaLimpa = encerrarServidor

process.once("SIGINT", encerrarServidor)
process.once("SIGTERM", encerrarServidor)
