export function csvCell(value: string | number): string {
  let text = String(value);

  if (/^\s*[=+\-@]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replaceAll('"', '""')}"`;
}

export function csvMoney(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",");
}

export function createCsv(rows: (string | number)[][]): string {
  return `\uFEFF${rows.map((row) => row.map(csvCell).join(";")).join("\r\n")}\r\n`;
}
