
async function main(): Promise<void> {
    const titulo = document.getElementsByTagName("h1")[0]!

    const response = await fetch("/api/apresentacao", {
        method: "QUERY"
    })

    if (response.ok) {
        const data: { message: string } = await response.json()
        titulo.innerText = data.message
    } else {
        titulo.innerText = response.status.toString()
    }
}

main()