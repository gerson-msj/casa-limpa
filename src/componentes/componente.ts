export default abstract class Componente extends HTMLElement {

    private fragmento: string
    private readonly carregamentoResolver = Promise.withResolvers<void>()
    private carregamentoIniciado = false
    public readonly carregamento = this.carregamentoResolver.promise
    protected root: ShadowRoot | HTMLElement

    /**
     * Preparação do componente.
     * @param nomeFragmento Somente o nome do fragmento, sem caminho e sem extensão.
     * @param shadowDOM Permite alternar entre LightDOM ou ShadowDOM, com ShadowDOM é possível utilizar <slot></slot> no componente.
     */
    constructor(nomeFragmento: string, shadowRootMode: ShadowRootMode | null = null) {
        super();
        this.fragmento = `./ativos/fragmentos/${nomeFragmento}.html`
        if (!!shadowRootMode) {
            this.attachShadow({ mode: shadowRootMode })
        }

        this.root = this.shadowRoot ?? this
    }

    /**
     * Permite a tratativa de recursos internos do componente antes de sua conclusão.
     */
    protected inicializacao?(): Promise<void>

    /**
     * Permite a tratativa da alteração de atributos.
     * Implemente os atributos a serem observados na classe derivada com:
     * static observedAttributes = ["nome-do-atributo"]
     * @param nome Nome do atributo
     * @param anterior Valor anterior a alteração
     * @param atual Valor posterior a alteração
     */
    protected atributoAlterado?(
        nome: string,
        anterior: string | null,
        atual: string | null,
    ): void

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
            this.root.appendChild(template.content.cloneNode(true))
            await this.esperarFolhas()
            await this.inicializacao?.()
            this.carregamentoResolver.resolve()
        } catch (error) {
            this.carregamentoResolver.reject(error)
        }
    }

    private esperarFolhas(): Promise<void> {
        const folha = this.root.querySelector<HTMLLinkElement>('link[rel="stylesheet"]')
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

    attributeChangedCallback(
        nome: string,
        anterior: string | null,
        atual: string | null,
    ): void {
        if (anterior !== atual) {
            this.atributoAlterado?.(nome, anterior, atual)
        }
    }
}