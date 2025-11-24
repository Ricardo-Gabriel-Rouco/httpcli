import { Command } from "commander";
import inquirer from "inquirer";
import { parseHttpFile } from "../core/httpFileParser.ts";
import { makeRequest } from "../utils/requests.ts";

export const runHttpCommand = new Command()
  .name("run")
  .description("Ejecuta peticiones definidas en un archivo .http")
  .argument("<file>", "Archivo HTTP a procesar")
  .action(async (file) => {
    const requests = parseHttpFile(file);
    if (!requests) {
      throw new Error("Error al parsear el archivo HTTP.");
    }

    if (requests.length === 0) {
      console.log("No se encontraron peticiones.");
      return;
    }

    const choices = requests.map((r, i) => ({
      name: `${i + 1}. ${r.method} ${r.url}`,
      value: i,
    }));

    const { index } = await inquirer.prompt([
      {
        type: "list",
        name: "index",
        message: "Selecciona la petición a ejecutar:",
        choices,
      },
    ]);

    const selected = requests[index];

    console.log(`Ejecutando: ${selected.method} ${selected.url}`);

    const result = await makeRequest(selected.method, selected.url, {
      headers: selected.headers,
      data: selected.body ? JSON.parse(selected.body) : undefined,
    });

    console.log("Respuesta:");
    console.log(JSON.stringify(result, null, 2));
  });
