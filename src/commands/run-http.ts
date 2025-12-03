import { Command } from "commander";
import inquirer from "inquirer";
import { parseHttpFile } from "../core/httpFileParser.ts";
import { makeRequest } from "../utils/requests.ts";
import chalk from "chalk";

export const runHttpCommand = new Command()
  .name("run")
  .description("Ejecuta peticiones definidas en un archivo .http")
  .argument("<file>", "Archivo HTTP a procesar")
  .action(async (file) => {
    const requests = parseHttpFile(file);
    if (!requests) {
      throw new Error("Error al parsear el archivo HTTP.");
    }

    if (requests.requests.length === 0) {
      console.log(chalk.red("No se encontraron peticiones."));
      return;
    }

    const choices = [
      { name: "Ejecutar TODAS las peticiones", value: -1 },
      ...requests.requests.map((r, i) => ({
        name: `${r.method} ${r.url}`,
        value: i,
      })),
    ];

    try {
      const { index } = await inquirer.prompt([
        {
          type: "rawlist",
          name: "index",
          message: "Selecciona la petición a ejecutar:",
          choices,
        },
      ]);

      // ----------------------------------
      // EJECUTAR TODAS
      // ----------------------------------
      if (index === -1) {
        console.log(chalk.blueBright("\nEjecutando todas las peticiones...\n"));

        for (let i = 0; i < requests.requests.length; i++) {
          const req = requests.requests[i];
          console.log(
            chalk.cyan(`\n--- (${i + 1}) ${req.method} ${req.url} ---`),
          );

          try {
            const start = performance.now();

            const response = await makeRequest(req.method, req.url, {
              headers: req.headers,
              data: req.body ? JSON.parse(req.body) : undefined,
            });

            const time = performance.now() - start;

            const color =
              response.status >= 200 && response.status < 300
                ? chalk.green
                : chalk.red;

            console.log(color(`Status: ${response.status}`));
            console.log(chalk.blue(`Tiempo: ${time.toFixed(2)} ms`));

            console.log(chalk.gray("Body:"));
            console.log(
              typeof response.data === "string"
                ? response.data
                : JSON.stringify(response.data, null, 2),
            );
          } catch (err: any) {
            console.log(chalk.red("✗ Error en la petición:"));
            console.log(err?.response?.data ?? err.message);
          }
        }

        console.log(chalk.blueBright("\nFinalizado."));
        return;
      }

      // ----------------------------------
      // EJECUTAR SOLO UNA
      // ----------------------------------
      const req = requests.requests[index];
      console.log(chalk.cyan(`Ejecutando: ${req.method} ${req.url}`));

      const start = performance.now();
      const response = await makeRequest(req.method, req.url, {
        headers: req.headers,
        data: req.body ? JSON.parse(req.body) : undefined,
      });
      const time = performance.now() - start;

      const color =
        response.status >= 200 && response.status < 300
          ? chalk.green
          : chalk.red;

      console.log(color(`Status: ${response.status}`));
      console.log(chalk.blue(`Tiempo: ${time.toFixed(2)} ms`));

      console.log(chalk.gray("Body:"));
      console.log(
        typeof response.data === "string"
          ? response.data
          : JSON.stringify(response.data, null, 2),
      );
    } catch (error: any) {
      if (error.name === "ExitPromptError") {
        console.log(chalk.yellow("\nHasta luego"));
        process.exit(0);
      }
      throw error;
    }
  });
