import Componente from "./componente";

export class MensagemErro extends Componente {

    private lista!: HTMLDivElement

    constructor() {
        super("mensagem-erro");
    }

    protected override async inicializacao(): Promise<void> {
        this.lista = document.querySelector(".mensagem-erro")!
    }

    public incluirMensagemErro(mensagem: string, campo: HTMLElement | undefined): HTMLElement {
        return this.lista.appendChild(this.criarErro(mensagem, campo));
    }

    private criarIcone(): HTMLSpanElement {
        const span = document.createElement("span")
        span.classList.add("icone", "localizar-campo-erro")
        span.ariaHidden = "true"
        return span
    }

    private criarErro(mensagem: string, campo: HTMLElement | undefined): HTMLParagraphElement {
        const p = document.createElement("p")
        if (campo) {
            const b = document.createElement("button")
            b.type = "button"
            b.append(mensagem, " ", this.criarIcone())
            b.addEventListener("click", () => { campo.focus() })
            p.appendChild(b)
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