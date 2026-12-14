import { Rotas } from "./servicos/http/rotas"
import { consultarSessao } from "./recursos/sessao/sessao.controller"
import apresentacao from "./recursos/apresentacao/apresentacao.html"
import cadastro from "./recursos/cadastro/cadastro.html"
import home from "./recursos/home/home.html"
import { configurarFragmentos } from "./componentes/fragmentos.controller"

const server: Bun.Server<unknown> = Bun.serve({
    hostname: Bun.env.RENDER === "true" ? "0.0.0.0" : "localhost",
    port: Number(Bun.env.PORT ?? 3000),
    routes: {
        // Sessão
        [Rotas.sessao]: consultarSessao,

        // Fragmentos
        [Rotas.fragmentos]: configurarFragmentos(import.meta.url),

        // Apresentação
        [Rotas.apresentacao]: apresentacao,

        // Cadastro
        [Rotas.cadastro]: cadastro,

        // Home
        [Rotas.home]: home
    }
})

console.info(`Servidor rodando em ${server.url}`)
