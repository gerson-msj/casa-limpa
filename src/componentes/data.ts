import Componente from "./componente"

export class Data extends Componente {
    private data!: HTMLInputElement
    private abrirCalendario!: HTMLButtonElement
    private diaDaSemana!: HTMLSpanElement

    static observedAttributes = ["aria-invalid"]

    constructor() {
        super("data")
    }

    public get value(): string {
        return this.data.value
    }

    public set value(valor: string) {
        this.data.value = valor
        this.atualizarDiaDaSemana()
    }

    public get valida(): boolean {
        return this.data.value !== "" && this.data.validity.valid
    }

    protected override async inicializacao(): Promise<void> {
        this.data = this.querySelector("#dataCasa")!
        this.data.ariaInvalid = this.ariaInvalid
        this.abrirCalendario = this.querySelector("#dataCasaAbrirCalendario")!
        this.diaDaSemana = this.querySelector("#dataCasaDiaDaSemana")!

        const hoje = new Date()
        const mes = String(hoje.getMonth() + 1).padStart(2, "0")
        const dia = String(hoje.getDate()).padStart(2, "0")
        this.data.max = `${hoje.getFullYear()}-${mes}-${dia}`
        this.data.value = this.data.max
        this.data.oninput = () => this.atualizarDiaDaSemana()
        this.abrirCalendario.onclick = () => this.data.showPicker()
        this.atualizarDiaDaSemana()
    }

    protected override atributoAlterado(
        nome: string,
        _anterior: string | null,
        atual: string | null
    ): void {
        if (nome === "aria-invalid" && this.data) {
            this.data.ariaInvalid = atual
        }
    }

    private atualizarDiaDaSemana(): void {
        this.data.classList.toggle("sem-data", !this.data.value)
        if (!this.valida) {
            this.diaDaSemana.textContent = ""
            return
        }

        const selecionada = new Date(`${this.data.value}T00:00:00`)
        const dia = selecionada.toLocaleDateString("pt-BR", { weekday: "long" })
        const hoje = selecionada.toDateString() === new Date().toDateString()
        this.diaDaSemana.textContent = hoje ? `${dia}, hoje` : dia
    }

    override focus(options?: FocusOptions): void {
        this.data.focus(options)
    }
}

export async function incluirData(): Promise<Data> {
    customElements.define("data-casa", Data)
    const data = document.querySelector("data-casa") as Data
    await data.carregamento
    return data
}
