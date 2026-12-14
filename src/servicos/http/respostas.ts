export const headersSemCache = {
    "Cache-Control": "no-store"
}

export function respostaErro(message: string, status: number, headers?: HeadersInit): Response {
    const erro = new Error(message)
    return Response.json({ name: erro.name, message: erro.message }, { status, headers })
}
