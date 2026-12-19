export default class ApresentacaoPagina {
    private cadastrar: HTMLButtonElement
    private il01: HTMLImageElement

    constructor() {
        this.cadastrar = document.querySelector<HTMLButtonElement>("#cadastrar")!
        this.il01 = document.querySelector<HTMLImageElement>("#il01")!
        this.definirComportamento()
    }

    definirComportamento() {
        this.cadastrar.addEventListener("click", () => window.location.assign("/cadastro"))
    }

    async aguardarImagens() {
        await this.il01.decode()
    }    
}