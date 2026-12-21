export const Rotas = {
    apiSessao: "/api/sessao",
    apresentacao: "/*",
    cadastro: "/cadastro", 
    apiCadastro: "/api/cadastro",
    entrada: "/entrada", 
    apiEntrada: "/api/entrada",
    home: "/home"
} as const satisfies Record<string, string>

export type Acao = (request: Bun.BunRequest) => Promise<Response>

const listaAtivos = ["fragmentos", "estilos"]as const
type Ativo = (typeof listaAtivos)[number]

export function exporDiretorioAtivo(ativo: Ativo): Record<string, Bun.Serve.DirectoryRouteOptions> {
    const base = Bun.pathToFileURL(`${process.cwd()}/`)
    const url = new URL(`src/ativos/${ativo}/`, base)
    const caminho = Bun.fileURLToPath(url)
    return {[`/ativos/${ativo}/*`]: { dir: caminho }}
}
