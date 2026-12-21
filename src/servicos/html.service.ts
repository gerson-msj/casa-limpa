export function HtmlSeguro(texto: string): string {
    return texto
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;")
}

export function normalizarEspacos(texto: string): string {
    return texto.trim().replace(/\s+/g, " ")
}

export function normalizarTexto(texto: string): string {
    return normalizarEspacos(texto)
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
}
