import Componente from "./componente";

export class MensagemErro extends Componente {

    private lista!: HTMLDivElement

    constructor() {
        super("mensagem-erro");
    }

    protected override async inicializacao(): Promise<void> {
        this.lista = this.root.querySelector<HTMLDivElement>(".mensagem-erro-lista")!
    }

    public incluirErrosCampo(erros?: Partial<Record<string, string[]>>): void {
        if (erros && Object.keys(erros).length > 0) {
            for (const [campo, mensagens] of Object.entries(erros)) {
                this.removerErroCampo(campo)
                mensagens?.forEach(mensagem => { this.incluirErroCampo(campo, mensagem) })
            }
        }
    }

    public incluirErroCampo(campo: string, mensagem: string): void {
        this.removerErroCampo(campo)
        this.lista.append(this.criarErro(mensagem, campo))
        this.ownerDocument.getElementById(campo)?.setAttribute("aria-invalid", "true")
    }

    public removerErroCampo(campo: string): void {
        const seletor = `:scope > p[data-campo="${CSS.escape(campo)}"]`
        this.lista.querySelectorAll(seletor).forEach(e => e.remove())
        this.ownerDocument.getElementById(campo)?.removeAttribute("aria-invalid")
    }

    public incluirErroMensagem(mensagem: string | undefined): HTMLParagraphElement | undefined {
        if (!mensagem) {
            return undefined
        }

        return this.lista.appendChild(this.criarErro(mensagem))
    }

    public removerErros(): void {
        this.lista.querySelectorAll<HTMLElement>("p[data-campo]")
            .forEach(p => {
                this.ownerDocument.getElementById(p.dataset.campo!)
                    ?.removeAttribute("aria-invalid")
            })

        this.lista.replaceChildren()
    }

    private criarIcone(): HTMLSpanElement {
        const span = document.createElement("span")
        span.classList.add("icone", "localizar-campo-erro")
        span.ariaHidden = "true"
        return span
    }

    private criarErro(mensagem: string, campo?: string): HTMLParagraphElement {
        const p = document.createElement("p")
        if (campo) {
            const b = document.createElement("button")
            b.type = "button"
            b.append(mensagem, " ", this.criarIcone())
            b.addEventListener("click", () => {
                this.ownerDocument.getElementById(campo)?.focus()
            })
            p.appendChild(b)
            p.dataset.campo = campo
        } else {
            p.innerText = mensagem
        }
        return p
    }
}

export async function incluirMensagemErro(): Promise<MensagemErro> {
    const nome = "mensagem-erro-casa"
    customElements.define(nome, MensagemErro)
    const customElement = document.querySelector(nome) as MensagemErro
    await customElement.carregamento
    return customElement
}
