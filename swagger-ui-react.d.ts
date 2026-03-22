declare module "swagger-ui-react" {
  import type { ComponentType } from "react"

  export type SwaggerUIProps = {
    spec?: unknown
    docExpansion?: "list" | "full" | "none"
    defaultModelsExpandDepth?: number
    displayOperationId?: boolean
    displayRequestDuration?: boolean
    deepLinking?: boolean
    tryItOutEnabled?: boolean
    filter?: boolean
  }

  const SwaggerUI: ComponentType<SwaggerUIProps>
  export default SwaggerUI
}
