export const Rotas = {
    sessao: "/api/sessao",
    fragmentos: "/componentes/fragmentos/*",
    diretorioFragmentos: "./componentes/fragmentos",
    apresentacao: "/*",
    cadastro: "/cadastro",
    home: "/home"
} as const satisfies Record<string, string>
