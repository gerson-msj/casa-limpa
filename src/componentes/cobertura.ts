import Componente from "./componente"

export class Cobertura extends Componente {

    private cobertura!: HTMLDivElement
    private cabecalho: HTMLElement | null = null
    private main: HTMLElement | null = null

    constructor() {
        super("cobertura")
    }

    protected override async inicializacao(): Promise<void> {
        this.cobertura = this.root.querySelector<HTMLDivElement>("#cobertura")!
    }

    public exibir(): void {
        if (!this.cobertura.hidden) return

        this.cobertura.hidden = false
        this.cobertura.focus({ preventScroll: true })

        this.main = this.ownerDocument.querySelector<HTMLElement>("main:not([inert])")
        this.cabecalho = this.ownerDocument.querySelector<HTMLElement>("cabecalho-casa:not([inert])")

        if (this.main) this.main.inert = true
        if (this.cabecalho) this.cabecalho.inert = true
    }

    public ocultar(): void {
        if (this.cobertura.hidden) return

        this.cobertura.hidden = true
        if (this.main) this.main.inert = false
        if (this.cabecalho) this.cabecalho.inert = false
    }
}

export async function incluirCobertura(): Promise<Cobertura> {
    customElements.define("cobertura-casa", Cobertura)
    const cobertura = document.querySelector("cobertura-casa") as Cobertura
    await cobertura.carregamento
    return cobertura
}
