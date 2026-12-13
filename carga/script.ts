
async function carregarCabecalho(): Promise<boolean> {
    const response = await fetch("./fragmentos/cabecalho.html");
    if (!response.ok) {
        alert(`Falha ao carregar a página: ${response.status}`);
        return false;
    }

    const data = await response.text();
    const template = new DOMParser()
        .parseFromString(data, "text/html")
        .getElementsByTagName("template")[0]!;
    const header = document.getElementsByTagName("header")[0]!;
    header.replaceChildren(template.content.cloneNode(true));

    return true
}

document.addEventListener("DOMContentLoaded", async () => {
    
    await new Promise<void>((resolve) => setTimeout(resolve, 6000));

    const carregado = await carregarCabecalho();

    const sessaoCarga = document.getElementById("carga")!;
    const sessaoPagina = document.getElementById("pagina")!;
    if (carregado) {
        sessaoCarga.classList.add("ocultar");
        sessaoPagina.classList.remove("ocultar");
    }
}, { once: true })