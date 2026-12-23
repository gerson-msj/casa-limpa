import Componente from "./componente";

export class Senha extends Componente {  

    private senha!: HTMLInputElement
    private alternarSenha!: HTMLButtonElement
    private mostrarSenha!: HTMLSpanElement
    private ocultarSenha!: HTMLSpanElement

    static observedAttributes = ["aria-invalid"]
    
    public get senhaOculta(): boolean {
        return this.senha.type == "password"
    }
    
    public get value() : string {
        return this.senha.value
    }

    constructor() {
        super("senha");
    }

    protected override async inicializacao(): Promise<void> {
        this.senha = this.querySelector("#inputSenha")!
        this.alternarSenha = document.querySelector("#alternar-senha")!
        this.mostrarSenha = document.querySelector(".mostrar-senha")!
        this.ocultarSenha = document.querySelector(".ocultar-senha")!
        this.definirComportamentos()
    }

    protected override atributoAlterado(
        nome: string, 
        _anterior: string | null, 
        atual: string | null): void {
            if(nome == "aria-invalid") {
                this.senha.ariaInvalid = atual
            }
    }

    private definirComportamentos(): void {
        this.alternarSenha.addEventListener("click", () => this.alternar())
        this.senha.type = "password"
        this.ocultarSenha.style.display = "none"
        this.senha.addEventListener("input", (ev) => {
            ev.stopPropagation()
            this.dispatchEvent(new Event("input", { bubbles: true }))
        })
    }

    private alternar() {
        if (this.senhaOculta) {
            this.senha.type = "text"
            this.alternarSenha.ariaLabel = "Ocultar senha"
            this.mostrarSenha.style.display = "none"
            this.ocultarSenha.style.display = "block"
        } else {
            this.senha.type = "password"
            this.alternarSenha.ariaLabel = "Mostrar senha"
            this.mostrarSenha.style.display = "block"
            this.ocultarSenha.style.display = "none"
        }
    }

    override focus(options?: FocusOptions): void {
        this.senha.focus(options)
    }
}

export async function incluirSenha(): Promise<Senha> {
    customElements.define("senha-casa", Senha)
    const senha = document.querySelector("senha-casa") as Senha
    await senha.carregamento
    return senha
}