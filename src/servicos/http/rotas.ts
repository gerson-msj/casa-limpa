export const Rotas = {
    sessao: "/api/sessao",
    apresentacao: "/*",
    cadastro: "/cadastro",
    home: "/home"
} as const satisfies Record<string, string>

export type Acao = (request: Bun.BunRequest) => Promise<Response>

type ativos = "fragmentos"

export function exporDiretorioAtivo(ativo: ativos): Record<string, Bun.Serve.DirectoryRouteOptions> {
    const base = Bun.pathToFileURL(`${process.cwd()}/`)
    const url = new URL(`src/ativos/${ativo}/`, base)
    const caminho = Bun.fileURLToPath(url)
    console.log("caminho", caminho)
    return {[`/ativos/${ativo}/*`]: { dir: caminho }}
}