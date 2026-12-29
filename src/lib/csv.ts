/** Quotes every cell and defuses spreadsheet formulas. */
export const toCsv = (rows: (string | number)[][]) =>
  rows
    .map((r) =>
      r
        .map(
          (c) =>
            `"${String(c)
              .replace(/^[=+\-@\t\r]/, "'$&")
              .replace(/"/g, '""')}"`,
        )
        .join(","),
    )
    .join("\r\n");
