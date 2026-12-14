export default class Componente extends HTMLElement {

    private fragmento: string
    protected readonly carregamentoResolver = Promise.withResolvers<void>()
    private carregamentoIniciado = false
    public readonly carregamento = this.carregamentoResolver.promise

    constructor(fragmento: string) {
        super();
        this.fragmento = fragmento
    }

    async connectedCallback(): Promise<void> {
        if (this.carregamentoIniciado) {
            return
        }

        this.carregamentoIniciado = true

        try {
            const resposta = await fetch(this.fragmento);
            if (!resposta.ok) {
                throw new Error(`Falha ao carregar o cabeçalho: ${resposta.status}.`)
            }

            const html = await resposta.text()
            const documento = new DOMParser().parseFromString(html, "text/html")
            const template = documento.querySelector("template")!
            this.appendChild(template.content.cloneNode(true))
            await this.esperarFolhas()
        } catch (error) {
            this.carregamentoResolver.reject(error)
        }
    }

    private esperarFolhas(): Promise<void> {
        const folha = this.querySelector<HTMLLinkElement>('link[rel="stylesheet"]')
        return new Promise((resolve, reject) => {
            if (!folha) {
                resolve()
            } else {
                folha.addEventListener("load", () => resolve(), { once: true })
                folha.addEventListener("error", () => {
                    reject(new Error(`Falha ao carregar o CSS: ${folha.href}`))
                }, { once: true })
            }
        })
    }
}