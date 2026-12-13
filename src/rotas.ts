
export const Rotas = {
    sessao: "/api/sessao",
    apresentacao: "/*",
    home: "/home"
} as const satisfies Record<string, string>