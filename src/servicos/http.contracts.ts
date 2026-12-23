export const httpStatus = {
    /** OK: 200 */
    sucesso: 200,
    /** Created: 201 */
    criado: 201,
    /** No Content: 204 */
    semConteudo: 204,

    /** Bad Request: 400 */
    requisicaoInvalida: 400,
    /** Unauthorized: 401 */
    naoAutenticado: 401,
    /** Not Found: 404 */
    naoEncontrado: 404,
    /** Conflict: 409 */
    conflito: 409,

    /** Internal Server Error: 500 */
    erroInterno: 500
}

export type ErroHttp = {
    message: string
    details?: Partial<Record<string, string[]>>
}
