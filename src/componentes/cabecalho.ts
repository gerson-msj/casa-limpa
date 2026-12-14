import Componente from "./componente";

export default class Cabecalho extends Componente {
        
    constructor() {
        super("/componentes/fragmentos/cabecalho.html");
    }

    override async connectedCallback(): Promise<void> {
        await super.connectedCallback()
        
        const titulo = this.getAttribute("titulo")
        const elementoTitulo = this.querySelector<HTMLHeadingElement>("[data-titulo]")
        if(titulo !== null && !!elementoTitulo) {
            elementoTitulo.textContent = titulo
        }

        this.carregamentoResolver.resolve()
    }
}