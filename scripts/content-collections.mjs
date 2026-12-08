// Writes actions/.content-collections/generated without a Next build, so
// typecheck and unit tests can import "content-collections".
import { fileURLToPath } from "node:url"

import { createBuilder } from "@content-collections/core"

const config = fileURLToPath(
  new URL("../actions/content-collections.ts", import.meta.url)
)
const builder = await createBuilder(config)
await builder.build()
