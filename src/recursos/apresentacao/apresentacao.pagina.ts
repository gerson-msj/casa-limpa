export default class ApresentacaoPagina {
    private cadastrar: HTMLButtonElement
    private entrar: HTMLButtonElement
    private il01: HTMLImageElement

    constructor() {
        this.cadastrar = document.querySelector<HTMLButtonElement>("#cadastrar")!
        this.entrar = document.querySelector<HTMLButtonElement>("#entrar")!
        this.il01 = document.querySelector<HTMLImageElement>("#il01")!
        this.definirComportamento()
    }

    definirComportamento() {
        this.cadastrar.addEventListener("click", () => window.location.assign("/cadastro"))
        this.entrar.addEventListener("click", () => window.location.assign("/entrada"))
    }

    async aguardarImagens() {
        await this.il01.decode()
    }    
}