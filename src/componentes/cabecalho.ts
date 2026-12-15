import Componente from "./componente";

export default class Cabecalho extends Componente {


    constructor() {
        super("cabecalho");
    }

    protected override async inicializacao(): Promise<void> {
        const titulo = this.getAttribute("titulo")
        const elementoTitulo = this.querySelector<HTMLHeadingElement>("[data-titulo]")

        if (titulo !== null && !!elementoTitulo) {
            elementoTitulo.textContent = titulo
        }

        const elementoMinhaConta = this.querySelector<HTMLButtonElement>("[data-minha-conta]")
        if (elementoMinhaConta) {
            elementoMinhaConta.hidden = !this.hasAttribute("minha-conta")
            elementoMinhaConta.onclick = elementoMinhaConta.hidden ? null : () => alert("Minha Conta")
        }

        const elementoVoltar = this.querySelector<HTMLButtonElement>("[data-voltar]")
        if (elementoVoltar) {
            elementoVoltar.hidden = !this.hasAttribute("voltar")
            elementoVoltar.onclick = elementoVoltar.hidden ? null : () => window.location.assign("/")
        }
    }
}

export async function incluirCabecalho(): Promise<Cabecalho> {
    customElements.define("cabecalho-casa", Cabecalho)
    const cabecalho = document.querySelector("cabecalho-casa") as Cabecalho
    await cabecalho.carregamento
    return cabecalho
}
