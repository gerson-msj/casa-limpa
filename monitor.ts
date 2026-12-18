const url = "https://admissao.jef.digital/area-do-candidato/login";
const intervalo = 10_000;

let tentativas = 0;

while (true) {
    tentativas++;

    console.clear();

    console.log(`Tentativa: ${tentativas}`);
    console.log(`Horário: ${new Date().toLocaleTimeString("pt-BR")}`);
    console.log(`URL: ${url}\n`);

    try {
        const response = await fetch(url, {
            signal: AbortSignal.timeout(8_000),
            cache: "no-store"
        });

        if (response.ok) {
            console.clear();

            console.log("\x1b[1;42;30m");
            console.log("==================================================");
            console.log("                                                  ");
            console.log("           SITE OPERACIONAL !!!                  ");
            console.log("                                                  ");
            console.log("==================================================");
            console.log("\x1b[0m");

            console.log(`Tentativas: ${tentativas}`);
            console.log(`Horário: ${new Date().toLocaleTimeString("pt-BR")}`);
            console.log(`Status: ${response.status} ${response.statusText}`);
            console.log(`\n${url}`);

            process.stdout.write("\x07");

            break;
        }

        console.log(
            `\x1b[1;31mERRO ${response.status} - ${response.statusText}\x1b[0m`
        );
    } catch (error) {
        console.log("\x1b[1;31mERRO DE CONEXÃO\x1b[0m");
        console.log(error);
    }

    console.log("\nNova tentativa em 10 segundos...");

    await Bun.sleep(intervalo);
}