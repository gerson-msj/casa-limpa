export type sessaoResponse = {
    autenticado: boolean
}

export function consultarSessao(request: Bun.BunRequest): Response {
    
    const valor = request.cookies.get("sessao")
    const response: sessaoResponse = {
        autenticado: valor !== null
    }

    return Response.json(response, {
        status: 200,
        headers: {
            "Cache-Control": "no-store"
        }
    })
}