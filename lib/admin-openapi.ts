import {
  ADMIN_API_ENDPOINTS,
  type ApiEndpointDefinition,
  type ApiMethodDefinition,
} from "@/lib/admin-api-catalog"

type OpenApiResponseContent = {
  description: string
  content?: {
    "application/json": {
      example: unknown
    }
  }
}

function convertPathToOpenApi(path: string) {
  return path
    .split("/")
    .map((segment) => {
      if (segment.startsWith("[") && segment.endsWith("]")) {
        return `{${segment.slice(1, -1)}}`
      }

      return segment
    })
    .join("/")
}

function buildOperationId(endpoint: ApiEndpointDefinition, method: ApiMethodDefinition) {
  return `${method.method.toLowerCase()}_${endpoint.id.replaceAll("-", "_")}`
}

function buildOperationTags(endpoint: ApiEndpointDefinition) {
  return [endpoint.category, ...endpoint.tags]
}

function buildParameterSchema(name: string) {
  if (name.toLowerCase().includes("id")) {
    return { type: "string" }
  }

  return { type: "string" }
}

function buildPathParameters(path: string) {
  return path
    .split("/")
    .filter((segment) => segment.startsWith("[") && segment.endsWith("]"))
    .map((segment) => {
      const parameterName = segment.slice(1, -1)

      return {
        name: parameterName,
        in: "path",
        required: true,
        schema: buildParameterSchema(parameterName),
      }
    })
}

function buildQueryParameters(method: ApiMethodDefinition) {
  return (method.queryParams ?? []).map((parameter) => ({
    name: parameter.name,
    in: "query",
    required: Boolean(parameter.required),
    description: parameter.description,
    schema: buildParameterSchema(parameter.name),
  }))
}

function buildRequestBody(method: ApiMethodDefinition) {
  if (!method.requestBody) {
    return
  }

  return {
    required: true,
    content: {
      "application/json": {
        schema: {
          type: "object",
          additionalProperties: true,
        },
        example: method.requestBody,
      },
    },
  }
}

function buildResponses(method: ApiMethodDefinition) {
  const okResponse: OpenApiResponseContent = {
    description: method.summary,
  }

  if (method.responseExample) {
    okResponse.content = {
      "application/json": {
        example: method.responseExample,
      },
    }
  }

  const responses: Record<string, OpenApiResponseContent> = {
    200: okResponse,
    400: {
      description: "Bad request",
      content: {
        "application/json": {
          example: {
            error: "Bad request",
          },
        },
      },
    },
  }

  if (method.auth.type !== "public") {
    responses["401"] = {
      description: "Authentication required",
      content: {
        "application/json": {
          example: {
            error: "Unauthorized",
          },
        },
      },
    }
    responses["403"] = {
      description: "Insufficient permissions",
      content: {
        "application/json": {
          example: {
            error: "Forbidden",
          },
        },
      },
    }
  }

  return responses
}

function buildSecurity(method: ApiMethodDefinition) {
  if (method.auth.type === "public") {
    return []
  }

  return [{ sessionAuth: [] }]
}

function buildOperation(endpoint: ApiEndpointDefinition, method: ApiMethodDefinition) {
  const pathParameters = buildPathParameters(endpoint.path)
  const queryParameters = buildQueryParameters(method)
  const allParameters = [...pathParameters, ...queryParameters]
  const notes = method.notes ?? []

  return {
    operationId: buildOperationId(endpoint, method),
    tags: buildOperationTags(endpoint),
    summary: method.summary,
    description: [endpoint.description, ...notes].join("\n\n"),
    parameters: allParameters.length > 0 ? allParameters : undefined,
    requestBody: buildRequestBody(method),
    responses: buildResponses(method),
    security: buildSecurity(method),
  }
}

export function buildAdminOpenApiSpec(
  baseUrl: string,
  endpoints: ApiEndpointDefinition[] = ADMIN_API_ENDPOINTS,
  title = "Configurator Admin API"
) {
  const paths: Record<string, Record<string, unknown>> = {}

  for (const endpoint of endpoints) {
    const openApiPath = convertPathToOpenApi(endpoint.path)
    const pathItem = paths[openApiPath] ?? {}

    for (const method of endpoint.methods) {
      pathItem[method.method.toLowerCase()] = buildOperation(endpoint, method)
    }

    paths[openApiPath] = pathItem
  }

  return {
    openapi: "3.0.3",
    info: {
      title,
      version: "1.0.0",
      description:
        "Swagger-style reference for the configurator admin and supporting storefront endpoints.",
    },
    servers: [
      {
        url: baseUrl,
      },
    ],
    tags: [
      { name: "Admin", description: "Admin-only data and management routes" },
      { name: "Catalog", description: "Vehicle and material catalog endpoints" },
      { name: "Auth", description: "Authentication and password reset flows" },
      { name: "Assets", description: "Asset generation and secure file routes" },
      { name: "Setup", description: "Provisioning and maintenance utilities" },
    ],
    components: {
      securitySchemes: {
        sessionAuth: {
          type: "apiKey",
          in: "cookie",
          name: "next-auth.session-token",
          description: "Session cookie created after signing into the admin panel.",
        },
      },
    },
    paths,
  }
}
