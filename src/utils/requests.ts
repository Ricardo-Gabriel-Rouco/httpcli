import axios from "axios";
import type { AxiosRequestConfig } from "axios";
import chalk from "chalk";

export type MakeRequestOptions = AxiosRequestConfig & {
  // permitimos pasar el body como string en caso de venir directo del archivo .http
  data?: any;
};

export async function makeRequest<T = any>(
  method: string,
  url: string,
  options: MakeRequestOptions = {},
): Promise<T> {
  const m = method.toUpperCase();
  console.log(chalk.cyan(`→ ${m} ${url}`));

  // si el body viene como string, intentamos parsearlo a JSON; si falla lo dejamos como texto
  if (typeof options.data === "string") {
    const raw = options.data.trim();
    if (raw.length) {
      try {
        options.data = JSON.parse(raw);
      } catch {
        // no es JSON, lo dejamos como string
        options.data = raw;
      }
    } else {
      delete options.data;
    }
  }

  try {
    const res = await axios({
      method: m as any,
      url,
      ...options,
      validateStatus: () => true, // no lanzar excepción automática por status >= 400
    });

    console.log(chalk.green(`✓ Status: ${res.status} ${res.statusText || ""}`));

    // Mostrar headers resumidos (opcional)
    // console.log(chalk.magenta("Headers:"), res.headers);

    // Intentamos mostrar body formateado en consola — devolvemos data al caller
    if (res.headers["content-type"]?.includes("application/json")) {
      try {
        console.log(JSON.stringify(res.data, null, 2));
      } catch {
        console.log(res.data);
      }
    } else {
      // texto / html / etc
      if (typeof res.data === "string") {
        console.log(res.data.slice(0, 1000)); // mostrar hasta 1000 chars
      } else {
        console.log(res.data);
      }
    }

    return res.data as T;
  } catch (err: any) {
    console.error(chalk.red("✗ Request failed:"), err.message);
    if (err.response) {
      console.error(chalk.red("✗ Response status:"), err.response.status);
      console.error(err.response.data);
    }
    throw err;
  }
}
