import { z } from "zod"
import { nonEmptyString, named } from "./common"

export const datasheetTableProps = named
  .extend({
    caption: nonEmptyString.optional(),
    showTableNumber: z.boolean().optional(),
    testConditions: nonEmptyString.optional(),
    columns: z.array(nonEmptyString).min(1),
    rows: z.array(z.array(z.union([z.string(), z.number().finite()]))).min(1),
    /** Relative widths, one weight per column. */
    widths: z.array(z.number().finite().positive()).optional(),
    /** Minimum printed row height in PDF points. */
    minRowHeight: z.number().finite().positive().optional(),
    mergeColumns: z.array(nonEmptyString).optional(),
    groups: z
      .array(z.object({ title: z.string(), span: z.number().int().positive() }))
      .optional(),
    rowGroups: z
      .array(
        z.object({
          start: z.number().int().nonnegative(),
          title: nonEmptyString,
        }),
      )
      .optional(),
    notes: z.array(nonEmptyString).optional(),
  })
  .superRefine((table, ctx) => {
    const issue = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: "custom", path, message })
    table.rows.forEach((row, i) => {
      if (row.length !== table.columns.length)
        issue(["rows", i], "Supply one cell per column")
    })
    if (table.widths && table.widths.length !== table.columns.length)
      issue(["widths"], "Supply one weight per column")
    if (
      table.groups &&
      table.groups.reduce((sum, group) => sum + group.span, 0) !==
        table.columns.length
    )
      issue(["groups"], "Header spans must cover the columns")
    table.rowGroups?.forEach(({ start }, i, groups) => {
      if (
        start >= table.rows.length ||
        (i > 0 && groups[i - 1]!.start >= start)
      )
        issue(
          ["rowGroups", i],
          "Row groups must start at increasing row indices inside the table",
        )
    })
    table.mergeColumns?.forEach((name, i, names) => {
      if (
        table.columns.filter((column) => column === name).length !== 1 ||
        names.indexOf(name) !== i
      )
        issue(["mergeColumns", i], "Identify a unique column heading once")
    })
  })
