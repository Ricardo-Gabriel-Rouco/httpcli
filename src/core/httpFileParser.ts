import fs from "fs";
import { parseVariables, replaceVariables } from "./parseVariable.ts";
import type { ParsedRequest, ParsedHttpFile } from "../types.ts";

export function parseHttpFile(path: string): ParsedHttpFile | null {
  const content = fs.readFileSync(path, "utf8");

  const variables = parseVariables(content);
  const replacedContent = replaceVariables(content, variables);

  // Eliminar líneas de variables (@var = valor)
  const cleanedContent = replacedContent
    .split("\n")
    .filter((line) => !line.trim().startsWith("@"))
    .join("\n");

  const blocks = cleanedContent
    .split(/^###.*$/gm)
    .map((b) => b.trim())
    .filter((b) => b.length > 0);

  const requests: ParsedRequest[] = [];

  for (const block of blocks) {
    const lines = block.split("\n").map((l) => l.trim());

    const firstLine = lines.shift();
    if (!firstLine) continue;

    const [method, url] = firstLine.split(" ");

    if (!method || !url) return null;

    const headers: Record<string, string> = {};
    const bodyLines: string[] = [];

    let readingBody = false;

    for (const line of lines) {
      if (line === "") {
        readingBody = true;
        continue;
      }

      if (!readingBody) {
        const headerSplit = line.split(":");
        const key = headerSplit.shift();
        const value = headerSplit.join(":");

        if (key && value) {
          headers[key.trim()] = value.trim();
        }
      } else {
        bodyLines.push(line);
      }
    }

    requests.push({
      method,
      url,
      headers,
      body: bodyLines.length ? bodyLines.join("\n") : undefined,
      raw: block,
    });
  }

  return {
    variables,
    requests,
  };
}
