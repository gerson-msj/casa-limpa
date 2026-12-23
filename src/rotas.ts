export const Rotas = {
    apiSessao: "/api/sessao",
    apresentacao: "/*",
    cadastro: "/cadastro",
    apiCadastro: "/api/cadastro",
    entrada: "/entrada",
    apiEntrada: "/api/entrada",
    home: "/home",
    apiItem: "/api/item"
} as const satisfies Record<string, string>

export type Rota = (typeof Rotas)[keyof typeof Rotas]
