import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import ts from "typescript"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export function extractInterfaces(content: string): string[] {
  const interfaces: string[] = []
  const source = ts.createSourceFile(
    "props.ts",
    content,
    ts.ScriptTarget.Latest,
  )
  const declarations = source.statements.filter(ts.isVariableStatement)
  const lines = content.split("\n")
  let currentInterface = ""
  let isCapturing = false
  let captureComments = ""
  let bracketCount = 0

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const line = lines[lineIndex]!
    if (
      line.startsWith("export type ") &&
      captureComments.includes("@public")
    ) {
      const alias = source.statements.find(
        (statement) =>
          ts.isTypeAliasDeclaration(statement) &&
          source.getLineAndCharacterOfPosition(statement.getStart(source))
            .line === lineIndex,
      )
      if (alias) {
        interfaces.push(`${captureComments}${alias.getText(source)}\n`)
        captureComments = ""
        lineIndex = source.getLineAndCharacterOfPosition(alias.end).line
        continue
      }
    }
    const typedExport = /export\s+(?:const|let|var)\s+(\w+)\s*:/.exec(line)
    if (typedExport && !line.includes("Input") && !line.includes("Inferred")) {
      const statement = declarations.find((statement) =>
        statement.declarationList.declarations.some(
          (declaration) => declaration.name.getText(source) === typedExport[1],
        ),
      )
      if (statement) {
        interfaces.push(`${captureComments}${statement.getText(source)}\n`)
        captureComments = ""
        currentInterface = ""
        isCapturing = false
        bracketCount = 0
        lineIndex = source.getLineAndCharacterOfPosition(statement.end).line
        continue
      }
    }
    // Capture JSDoc comments
    if (line.trim().startsWith("/**")) {
      captureComments = `${line}\n`
      continue
    }
    if (captureComments && line.trim().startsWith("*")) {
      captureComments += `${line}\n`
      if (line.trim() === "*/") {
        continue
      }
      continue
    }

    // Capture all exports except Input/Inferred types
    if (
      (line.includes("export interface") ||
        line.includes("export type") ||
        line.match(/export\s+(const|let|var)\s+\w+\s*=/) ||
        line.includes(".extend(")) && // Capture extended properties
      !line.includes("@deprecated") &&
      !line.includes("Input") &&
      !line.includes("Inferred")
    ) {
      isCapturing = true
      currentInterface = `${captureComments}${line}\n`
      captureComments = ""
      bracketCount += (line.match(/{/g) || []).length
      bracketCount -= (line.match(/}/g) || []).length
    } else if (isCapturing) {
      currentInterface += `${line}\n`
      bracketCount += (line.match(/{/g) || []).length
      bracketCount -= (line.match(/}/g) || []).length

      // End capture based on context
      if (
        (bracketCount === 0 && line.includes("}")) || // Interface/type end
        line.trim().endsWith(";") || // Simple type end
        (line.includes(" as const") && line.includes("]")) // Const array end
      ) {
        interfaces.push(`${currentInterface.trim()}\n`)
        isCapturing = false
        currentInterface = ""
        bracketCount = 0
      }
    }
  }

  // Preserve the legacy selection of documented declarations, but use the
  // parser's statement boundaries to complete truncated validator expressions.
  return interfaces.map((definition, index) => {
    const match = /^export (?:const|let|var) (\w+)\s*=/m.exec(definition)
    if (!match) return definition
    const statement = declarations.find((statement) =>
      statement.declarationList.declarations.some(
        (declaration) => declaration.name.getText(source) === match[1],
      ),
    )
    const declaration = definition.slice(match.index).trimEnd()
    // Extended props are already emitted as a separate legacy block.
    if (interfaces[index + 1]?.trimStart().startsWith(".extend(")) {
      return definition
    }
    return statement?.getText(source).startsWith(declaration)
      ? `${definition.slice(0, match.index)}${statement.getText(source)}\n`
      : definition
  })
}

function generateComponentTypesDoc() {
  const libDir = path.join(__dirname, "../lib")
  const commonDir = path.join(libDir, "common")
  const componentDirs = ["components", "simulation"].map((dir) =>
    path.join(libDir, dir),
  )

  // Get common types first
  const commonFiles = fs
    .readdirSync(commonDir)
    .sort()
    .filter((file) => file.endsWith(".ts"))
    .map((file) => path.join(commonDir, file))

  // Then get component types
  const componentFiles = componentDirs.flatMap((dir) =>
    fs
      .readdirSync(dir)
      .sort()
      .filter((file) => file.endsWith(".ts") && file !== "index.ts")
      .map((file) => path.join(dir, file)),
  )

  let markdown = `# TSCircuit Component Types

## Common Types

`
  // Add common types
  for (const file of commonFiles) {
    const content = fs.readFileSync(file, "utf8")
    const interfaces = extractInterfaces(content)

    if (interfaces.length > 0) {
      const typeName = path.basename(file, ".ts")
      markdown += `### ${typeName}\n\n`
      markdown += "```typescript\n"
      markdown += interfaces.join("")
      markdown += "```\n\n"
    }
  }

  markdown += "## Available Component Types\n\n"

  // Process component files
  for (const file of componentFiles) {
    const content = fs.readFileSync(file, "utf8")
    const interfaces = extractInterfaces(content)

    if (interfaces.length > 0) {
      const componentName = path.basename(file, ".ts")
      markdown += `### ${componentName}\n\n`
      markdown += "```typescript\n"
      markdown += interfaces.join("")
      markdown += "```\n\n"
    }
  }

  // Create generated directory if it doesn't exist
  const generatedDir = path.join(__dirname, "../generated")
  if (!fs.existsSync(generatedDir)) {
    fs.mkdirSync(generatedDir)
  }

  const formattedMarkdown = markdown.replace(
    /\)\s*\n\s*\.extend\(/g,
    ")\n  .extend(",
  )
  fs.writeFileSync(
    path.join(generatedDir, "COMPONENT_TYPES.md"),
    formattedMarkdown,
  )
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  generateComponentTypesDoc()
}
