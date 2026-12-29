import Componente from "./componente";

export default class Carga extends Componente {
    constructor() {
        super("carga", "open");
    }

    private get indicador(): HTMLDivElement {
        return this.root.querySelector<HTMLDivElement>("#carga")!
    }

    private get erro(): HTMLDivElement {
        return this.root.querySelector<HTMLDivElement>("#erro-carga")!
    }

    private get pagina(): HTMLDivElement {
        return this.root.querySelector<HTMLDivElement>("#conteudo-carga")!
    }

    protected override async inicializacao(): Promise<void> {
        this.indicador.hidden = false
    }

    public exibirPagina(): void {
        this.indicador.hidden = true
        this.pagina.hidden = false
    }

    public exibirErro(caminhoNovaTentativa: string): void {
        const erro = this.erro
        const link = erro.querySelector<HTMLAnchorElement>("a")!
        link.href = caminhoNovaTentativa
        this.indicador.hidden = true
        erro.hidden = false
    }
}

export async function iniciarPagina(
    main: () => Promise<void>,
    caminhoNovaTentativa: string,
    aposExibirPagina?: () => void
): Promise<void> {
    customElements.define("carga-casa", Carga)
    const carga = document.querySelector("carga-casa") as Carga
    await carga.carregamento

    try {
        await main()
        carga.exibirPagina()
        aposExibirPagina?.()
    } catch (error) {
        console.error(error)
        carga.exibirErro(caminhoNovaTentativa)
        return
    }

}
