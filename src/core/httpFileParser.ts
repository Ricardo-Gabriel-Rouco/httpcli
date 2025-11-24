import fs from "fs";

export interface ParsedRequest {
  method: string;
  url: string;
  headers: Record<string, string>;
  body?: string | undefined;
  raw: string; // Por si querés mostrarlo completo
}

export function parseHttpFile(path: string): ParsedRequest[] | null {
  const content = fs.readFileSync(path, "utf8");

  // Dividir requests por ###
  const blocks = content
    .split(/^###.*$/gm) // líneas que empiezan con ###
    .map((b) => b.trim())
    .filter((b) => b.length > 0);

  const requests: ParsedRequest[] = [];

  for (const block of blocks) {
    const lines = block.split("\n").map((l) => l.trim());

    // Primera línea: METHOD URL
    const firstLine = lines.shift();
    if (!firstLine) continue;

    const [method, url] = firstLine.split(" ");

    if (!method || !url) return null;

    const headers: Record<string, string> = {};
    let bodyLines: string[] = [];

    let readingBody = false;

    for (const line of lines) {
      if (line === "") {
        readingBody = true;
        continue;
      }

      if (!readingBody) {
        // header
        const split = line.split(":");
        const key = split.shift();
        const value = split.join(":");
        if (key && value) {
          headers[key.trim()] = value.trim();
        }
      } else {
        // body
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

  return requests;
}
