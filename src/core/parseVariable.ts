// Extrae @var = valor
export function parseVariables(text: string) {
  const vars: Record<string, string> = {};
  const regex = /^@([a-zA-Z0-9_-]+)\s*=\s*(.*)$/gm;

  let match;
  while ((match = regex.exec(text))) {
    const [, name, value] = match;
    vars[name] = value.trim();
  }

  return vars;
}

// Reemplaza {{var}} en todo el texto
export function replaceVariables(
  text: string,
  variables: Record<string, string>,
) {
  return text.replace(/{{\s*([a-zA-Z0-9_-]+)\s*}}/g, (_, varName) => {
    return variables[varName] ?? `{{${varName}}}`;
  });
}
