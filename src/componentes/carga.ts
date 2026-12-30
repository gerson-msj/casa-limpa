import { validarSessaoCliente, type Area } from "../recursos/sessao/sessao.client.service";
import type Cabecalho from "./cabecalho";
import { incluirCabecalho } from "./cabecalho";
import Componente from "./componente";
import { incluirDialogo, type Dialogo } from "./dialogo";

export default class Carga extends Componente {
    constructor() {
        super("carga", "open");
    }

    private get erro(): HTMLDivElement {
        return this.root.querySelector<HTMLDivElement>("#erro-carga")!
    }

    private get pagina(): HTMLDivElement {
        return this.root.querySelector<HTMLDivElement>("#conteudo-carga")!
    }

    public exibirPagina(): void {
        this.pagina.hidden = false
    }

    public exibirErro(caminhoNovaTentativa: string): void {
        const erro = this.erro
        const link = erro.querySelector<HTMLAnchorElement>("a")!
        link.href = caminhoNovaTentativa
        erro.hidden = false
    }
}

export async function iniciarPagina(
    area: Area,
    main: (cabecalho: Cabecalho, dialogo: Dialogo) => Promise<void>,
    caminhoNovaTentativa: string,
    aposExibirPagina?: () => void
): Promise<void> {
    customElements.define("carga-casa", Carga)
    const carga = document.querySelector("carga-casa") as Carga
    await carga.carregamento

    try {
        const [cabecalho, dialogo] = await Promise.all([
            incluirCabecalho(),
            incluirDialogo()
        ])

        if (!await validarSessaoCliente(area, dialogo)) return

        await main(cabecalho, dialogo)

        carga.exibirPagina()
        aposExibirPagina?.()
    } catch (error) {
        console.error(error)
        carga.exibirErro(caminhoNovaTentativa)
    }

}
