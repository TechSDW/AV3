async function medirMetricas() {
    const inicio = performance.now();

    const resposta = await fetch("http://localhost:3001/metricas");
    const dados = await resposta.json();

    const fim = performance.now();

    const tempoResposta = fim - inicio;
    const tempoProcessamento = dados.tempoProcessamento;
    const latencia = tempoResposta - tempoProcessamento;

    return {
        latencia,
        tempoProcessamento,
        tempoResposta
    };
}

(async () => {
    console.log("Testando 1 usuário...");
    const resultado = await medirMetricas();
    console.table(resultado);
})();

(async () => {
    console.log("Testando 5 usuários...");
    let promessas = [];

    for (let i = 0; i < 5; i++) {
        promessas.push(medirMetricas());
    }

    const resultados = await Promise.all(promessas);
    console.table(resultados);
})();

(async () => {
    console.log("Testando 10 usuários...");
    let promessas = [];

    for (let i = 0; i < 10; i++) {
        promessas.push(medirMetricas());
    }

    const resultados = await Promise.all(promessas);
    console.table(resultados);
})();