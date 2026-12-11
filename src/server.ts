import apresentacao from "./resources/apresentacao/apresentacao.html"


const server: Bun.Server<unknown> = Bun.serve({
    hostname: "0.0.0.0",
    port: Number(Bun.env.PORT ?? 3000),
    routes: {
        "/*": apresentacao,
        "/api/apresentacao": request => {
            const { method } = request
            const message = method === "QUERY" ? "Aceitamos QUERY!" : ":("
            return Response.json({message: `Casa Limpa: ${message}`}, {status: 200})
        }
    }
})

console.info(`Servidor rodando em ${server.url}`)
