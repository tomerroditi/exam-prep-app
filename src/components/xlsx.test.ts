import { describe, expect, it } from "vitest";
import { buildXlsx, columnName, crc32, safeFileName } from "./xlsx";

const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

describe("xlsx", () => {
  it("names columns like Excel", () => {
    expect([0, 25, 26, 51, 52, 701, 702].map(columnName)).toEqual(["A", "Z", "AA", "AZ", "BA", "ZZ", "AAA"]);
  });

  it("computes the zip checksum", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
  });

  it("keeps file names safe", () => {
    expect(safeFileName('התקדמות – ד׳ 2/3: "x"')).toBe("התקדמות – ד׳ 2-3- -x-.xlsx");
    expect(safeFileName("")).toBe("export.xlsx");
  });

  it("writes a zip with every part, escaped text and a right-to-left sheet", () => {
    const bytes = buildXlsx([{ name: "סיכום", rows: [["שם", "ממוצע"], ["דנה <&>", 85], ["יואב", null]], rtl: true }]);
    expect([...bytes.slice(0, 4)]).toEqual([0x50, 0x4b, 0x03, 0x04]);
    const all = text(bytes);
    for (const part of ["[Content_Types].xml", "xl/workbook.xml", "xl/styles.xml", "xl/worksheets/sheet1.xml"]) expect(all).toContain(part);
    expect(all).toContain('rightToLeft="1"');
    expect(all).toContain("דנה &lt;&amp;&gt;");
    expect(all).toContain('<c r="B2"><v>85</v></c>');
    expect(all).toContain('<sheet name="סיכום"');
  });

  it("gives every tab a distinct valid name", () => {
    const all = text(buildXlsx([{ name: "a/b", rows: [] }, { name: "ab", rows: [] }]));
    expect(all).toContain('<sheet name="ab" sheetId="1"');
    expect(all).toContain('<sheet name="ab(2)" sheetId="2"');
  });
});
