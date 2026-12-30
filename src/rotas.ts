export const Rotas = {
    apiSessao: "/api/sessao",
    apresentacao: "/*",
    cadastro: "/cadastro",
    apiCadastro: "/api/cadastro",
    entrada: "/entrada",
    apiEntrada: "/api/entrada",
    home: "/home",
    limpeza: "/limpeza/:idItem",
    apiLimpeza: "/api/limpeza",
    apiItem: "/api/item",
    apiItemId: "/api/item/:id",
} as const satisfies Record<string, string>

export type Rota = (typeof Rotas)[keyof typeof Rotas]

export function parametrizarRota(rota: Rota, parametros: Record<string, string> = {}): string {
    let rotaParametrizada: string = rota

    Object.entries(parametros).forEach(([nome, valor]) => {
        rotaParametrizada = rotaParametrizada.replace(`:${nome}`, encodeURIComponent(valor))
    })

    return rotaParametrizada
}
