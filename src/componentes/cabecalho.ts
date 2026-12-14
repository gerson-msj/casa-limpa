class Cabecalho extends HTMLElement {
    async connectedCallback(): Promise<void> {
        const resposta = await fetch(
            "/componentes/fragmentos/cabecalho.html",
        );

        const html = await resposta.text();

        const documento = new DOMParser().parseFromString(html, "text/html");
        const template = documento.querySelector("template")!;

        this.appendChild(template.content.cloneNode(true));
    }
}

customElements.define("cabecalho-casa", Cabecalho);