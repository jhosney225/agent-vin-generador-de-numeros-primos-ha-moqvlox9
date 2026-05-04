import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

async function generatePrimesWithExplanation(n: number): Promise<void> {
  // First, generate the primes using a simple algorithm
  function getPrimesUpToN(limit: number): number[] {
    if (limit < 2) return [];

    const sieve = Array(limit + 1).fill(true);
    sieve[0] = sieve[1] = false;

    for (let i = 2; i * i <= limit; i++) {
      if (sieve[i]) {
        for (let j = i * i; j <= limit; j += i) {
          sieve[j] = false;
        }
      }
    }

    return sieve
      .map((isPrime, num) => (isPrime ? num : null))
      .filter((num) => num !== null) as number[];
  }

  const primes = getPrimesUpToN(n);

  console.log(`\n🔢 Generador de Números Primos hasta ${n}\n`);
  console.log(`Números primos encontrados: ${primes.join(", ")}`);
  console.log(`Total de primos: ${primes.length}\n`);

  // Now use Claude to explain the algorithm and results
  const prompt = `
Explica de manera clara y concisa cómo funciona el algoritmo de la Criba de Eratóstenes para encontrar números primos.
Los números primos encontrados hasta ${n} son: ${primes.join(", ")}

Por favor:
1. Explica brevemente qué es un número primo
2. Describe cómo funciona la Criba de Eratóstenes
3. Destaca algunos datos interesantes sobre los primos encontrados
4. Proporciona un ejemplo de cómo el algoritmo elimina números no primos

Mantén la explicación clara y accesible para principiantes en programación.
`;

  console.log("📚 Explicación del algoritmo y resultados:\n");
  console.log("-------------------------------------------");

  const stream = client.messages.stream({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  // Process the stream
  for await (const chunk of stream) {
    if (
      chunk.type === "content_block_delta" &&
      chunk.delta.type === "text_delta"
    ) {
      process.stdout.write(chunk.delta.text);
    }
  }

  console.log("\n-------------------------------------------\n");

  // Additional statistics
  console.log("📊 Estadísticas:\n");
  if (primes.length > 0) {
    console.log(`• Primer primo: ${primes[0]}`);
    console.log(`• Último primo: ${primes[primes.length - 1]}`);
    console.log(
      `• Densidad de primos: ${((primes.length / n) * 100).toFixed(2)}%`
    );

    const maxGap = Math.max(
      ...primes.slice(1).map((p, i) => p - primes[i])
    );
    console.log(`• Mayor brecha entre primos: ${maxGap}`);
  }

  console.log("\n✅ Proceso completado\n");
}

// Main execution
const limit = process.argv[2] ? parseInt(process.argv[2]) : 50;

if (isNaN(limit) || limit < 2) {
  console.log("Por favor, proporciona un número válido mayor que 1");
  console.log("Uso: node index.js [número]");
  console.log("Ejemplo: node index.js 100");
  process.exit(1);
}

generatePrimesWithExplanation(limit).catch((error) => {
  console.error("Error:", error);
  process.exit(1);
});