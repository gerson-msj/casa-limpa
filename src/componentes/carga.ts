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

    public exibirPagina(): void {
        this.indicador.classList.add("nao-exibir")
        this.pagina.hidden = false
    }

    public exibirErro(caminhoNovaTentativa: string): void {
        const erro = this.erro
        const link = erro.querySelector<HTMLAnchorElement>("a")!
        link.href = caminhoNovaTentativa
        this.indicador.classList.add("nao-exibir")
        erro.classList.remove("nao-exibir")
    }
}

export async function incluirCarga(main: () => Promise<boolean>, caminhoNovaTentativa: string): Promise<void> {
    customElements.define("carga-casa", Carga)
    const carga = document.querySelector("carga-casa") as Carga
    await carga.carregamento

    try {
        const resultadoMain = await main()
        if (resultadoMain) {
            carga.exibirPagina()
        }
    } catch (error) {
        console.error(error)
        carga.exibirErro(caminhoNovaTentativa)
    }
}
