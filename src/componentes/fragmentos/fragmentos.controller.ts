import { Rotas } from "../../servicos/http/rotas"

export function configurarFragmentos(urlBase: string): Bun.Serve.DirectoryRouteOptions {
    const url = new URL(Rotas.diretorioFragmentos, urlBase)
    const caminho = Bun.fileURLToPath(url)
    return { dir: caminho }
}