import { expect, test } from "bun:test"
import { platformConfig } from "../lib/platformConfig"

test("autorouterMap.createAutorouter accepts calling with one argument when opts is omitted", async () => {
  const receivedCalls: Array<[unknown, unknown]> = []
  const parsed = platformConfig.parse({
    autorouterMap: {
      custom: {
        createAutorouter: (srj: unknown, opts?: Record<string, unknown>) => {
          receivedCalls.push([srj, opts])
          return {
            run: async () => {},
            getOutputSimpleRouteJson: async () => srj,
          }
        },
      },
    },
  })

  const srj = { traces: [] }
  const customAutorouter = parsed.autorouterMap?.custom
  if (!customAutorouter) throw new Error("Expected custom autorouter")

  const oneArgInstance = await customAutorouter.createAutorouter(srj)
  expect(await oneArgInstance.getOutputSimpleRouteJson?.()).toEqual(srj)

  const opts = { effort: "2x" }
  const twoArgInstance = await customAutorouter.createAutorouter(srj, opts)
  expect(await twoArgInstance.getOutputSimpleRouteJson?.()).toEqual(srj)

  expect(receivedCalls).toEqual([
    [srj, undefined],
    [srj, opts],
  ])
})

test("platformConfig preserves staticFileLoaderMap and nodeModulesResolver", () => {
  const loader = async () => ({
    __esModule: true as const,
    default: "data:image/png;base64,abc",
  })
  const resolver = async (modulePath: string) => `/node_modules/${modulePath}`

  const parsed = platformConfig.parse({
    staticFileLoaderMap: { png: loader },
    nodeModulesResolver: resolver,
  })

  expect(parsed.staticFileLoaderMap?.png).toBe(loader)
  expect(parsed.nodeModulesResolver).toBe(resolver)
})
