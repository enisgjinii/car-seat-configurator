"use client"

import {
  Api as ApiIcon,
  ContentCopy as ContentCopyIcon,
  OpenInNew as OpenInNewIcon,
  PlayArrow as PlayArrowIcon,
  Search as SearchIcon,
} from "@mui/icons-material"
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  InputAdornment,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material"
import { alpha, useTheme } from "@mui/material/styles"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

import {
  ADMIN_API_CATEGORIES,
  ADMIN_API_ENDPOINTS,
  type ApiEndpointDefinition,
  type ApiMethod,
  type ApiMethodDefinition,
} from "@/lib/admin-api-catalog"

const CATEGORY_TABS = ["ALL", ...ADMIN_API_CATEGORIES] as const

function getResolvedPath(endpoint: ApiEndpointDefinition) {
  return endpoint.examplePath ?? endpoint.path
}

function formatJson(value: unknown) {
  return JSON.stringify(value, null, 2)
}

function getMethodTone(method: ApiMethod) {
  const tones: Record<ApiMethod, "primary" | "success" | "warning" | "secondary" | "error"> = {
    GET: "primary",
    POST: "success",
    PUT: "warning",
    PATCH: "secondary",
    DELETE: "error",
  }

  return tones[method]
}

function buildCurlCommand(
  baseUrl: string,
  endpoint: ApiEndpointDefinition,
  method: ApiMethodDefinition
) {
  const lines = [`curl -X ${method.method} "${baseUrl}${getResolvedPath(endpoint)}"`]

  if (method.method !== "GET") {
    lines.push(`  -H "Content-Type: application/json"`)
  }

  if (method.requestBody) {
    lines.push(`  --data '${JSON.stringify(method.requestBody)}'`)
  }

  return lines.join(" \\\n")
}

async function copyText(value: string, label: string) {
  try {
    await navigator.clipboard.writeText(value)
    toast.success(`${label} copied`)
  } catch {
    toast.error(`Could not copy ${label.toLowerCase()}`)
  }
}

const PAGE_COLOR = "#3b82f6"

const METHOD_HEX: Record<ApiMethod, string> = {
  GET: "#3b82f6",
  POST: "#10b981",
  PUT: "#f59e0b",
  PATCH: "#8b5cf6",
  DELETE: "#ef4444",
}

function parseResponseBody(rawText: string): string {
  if (!rawText) return "No response body returned."
  try {
    return formatJson(JSON.parse(rawText) as unknown)
  } catch {
    return rawText
  }
}

function buildFetchInit(method: string, payload: unknown): RequestInit {
  return {
    method,
    credentials: "include",
    headers: method === "GET" ? undefined : { "Content-Type": "application/json" },
    body: method === "GET" || payload === undefined ? undefined : JSON.stringify(payload),
  }
}

function filterEndpoints(
  category: (typeof CATEGORY_TABS)[number],
  search: string
): typeof ADMIN_API_ENDPOINTS {
  const q = search.trim().toLowerCase()
  return ADMIN_API_ENDPOINTS.filter((endpoint) => {
    if (category !== "ALL" && endpoint.category !== category) return false
    const haystack = [
      endpoint.title,
      endpoint.path,
      endpoint.description,
      endpoint.category,
      endpoint.tags.join(" "),
      endpoint.methods.map((m) => `${m.method} ${m.summary}`).join(" "),
    ]
      .join(" ")
      .toLowerCase()
    return haystack.includes(q)
  })
}

// eslint-disable-next-line sonarjs/cognitive-complexity
export default function RestApiPage() {
  const theme = useTheme()
  const isDark = theme.palette.mode === "dark"
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORY_TABS)[number]>("ALL")
  const [search, setSearch] = useState("")
  const [selectedEndpointId, setSelectedEndpointId] = useState<string>("")
  const [selectedMethodIndex, setSelectedMethodIndex] = useState(0)
  const [requestUrl, setRequestUrl] = useState("")
  const [requestBody, setRequestBody] = useState("")
  const [responseBody, setResponseBody] = useState("")
  const [responseStatus, setResponseStatus] = useState<number | null>(null)
  const [responseTime, setResponseTime] = useState<number | null>(null)
  const [responseError, setResponseError] = useState("")
  const [loading, setLoading] = useState(false)

  const baseUrl =
    globalThis.window === undefined ? "http://localhost:3000" : globalThis.location.origin

  const visibleEndpoints = useMemo(
    () => filterEndpoints(selectedCategory, search),
    [selectedCategory, search]
  )

  const selectedEndpoint =
    visibleEndpoints.find((endpoint) => endpoint.id === selectedEndpointId) ??
    visibleEndpoints[0] ??
    null
  const selectedMethod = selectedEndpoint?.methods[selectedMethodIndex] ?? null

  useEffect(() => {
    if (visibleEndpoints.length === 0) {
      setSelectedEndpointId("")
      return
    }

    if (!visibleEndpoints.some((endpoint) => endpoint.id === selectedEndpointId)) {
      setSelectedEndpointId(visibleEndpoints[0].id)
    }
  }, [selectedEndpointId, visibleEndpoints])

  useEffect(() => {
    setSelectedMethodIndex(0)
  }, [selectedEndpoint?.id])

  useEffect(() => {
    if (!selectedEndpoint || !selectedMethod) {
      setRequestUrl("")
      setRequestBody("")
      setResponseBody("")
      setResponseStatus(null)
      setResponseTime(null)
      setResponseError("")
      return
    }

    setRequestUrl(`${baseUrl}${getResolvedPath(selectedEndpoint)}`)
    setRequestBody(selectedMethod.requestBody ? formatJson(selectedMethod.requestBody) : "")
    setResponseBody("")
    setResponseStatus(null)
    setResponseTime(null)
    setResponseError("")
  }, [baseUrl, selectedEndpoint, selectedMethod])

  const handleSendRequest = async () => {
    if (!selectedEndpoint || !selectedMethod) return

    setLoading(true)
    setResponseError("")

    try {
      const payload =
        selectedMethod.method !== "GET" && requestBody.trim()
          ? (JSON.parse(requestBody) as unknown)
          : undefined

      const startedAt = performance.now()
      const response = await fetch(requestUrl, buildFetchInit(selectedMethod.method, payload))
      const endedAt = performance.now()
      const rawText = await response.text()

      setResponseStatus(response.status)
      setResponseTime(Math.round(endedAt - startedAt))
      setResponseBody(parseResponseBody(rawText))
    } catch (error) {
      setResponseStatus(null)
      setResponseTime(null)
      setResponseBody("")
      setResponseError(error instanceof Error ? error.message : "Request failed.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Stack spacing={2}>
      {/* Hero header */}
      <Card
        sx={{
          boxShadow: "none",
          overflow: "hidden",
          position: "relative",
          bgcolor: "background.paper",
        }}
      >
        <CardContent
          sx={{
            p: { xs: 1.75, sm: 2.25 },
            "&:last-child": { pb: { xs: 1.75, sm: 2.25 } },
            position: "relative",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: { xs: "flex-start", sm: "center" },
              justifyContent: "space-between",
              flexDirection: { xs: "column", sm: "row" },
              gap: 1.5,
              mb: 1.75,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Avatar
                sx={{ width: 44, height: 44, bgcolor: alpha(PAGE_COLOR, isDark ? 0.2 : 0.12) }}
              >
                <ApiIcon sx={{ color: PAGE_COLOR, fontSize: 22 }} />
              </Avatar>
              <Box>
                <Typography variant="h5" fontWeight={800} sx={{ lineHeight: 1.1 }}>
                  REST API
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
                  Browse, test, and copy live API endpoints for this deployment.
                </Typography>
              </Box>
            </Box>
            <Stack direction="row" spacing={1} flexShrink={0}>
              <Chip
                size="small"
                label={`${visibleEndpoints.length} endpoints`}
                sx={{
                  bgcolor: alpha(PAGE_COLOR, isDark ? 0.15 : 0.1),
                  color: PAGE_COLOR,
                  fontWeight: 700,
                  border: "none",
                }}
              />
              <Button
                size="small"
                variant="outlined"
                startIcon={<ContentCopyIcon />}
                onClick={() => void copyText(baseUrl, "Base URL")}
              >
                Base URL
              </Button>
            </Stack>
          </Box>

          {/* Category + search bar */}
          <Stack spacing={1}>
            <Tabs
              value={selectedCategory}
              onChange={(_, value) => setSelectedCategory(value)}
              variant="scrollable"
              allowScrollButtonsMobile
              TabIndicatorProps={{ style: { backgroundColor: PAGE_COLOR } }}
              sx={{
                minHeight: 40,
                "& .MuiTab-root": {
                  minHeight: 40,
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: 13,
                  "&.Mui-selected": { color: PAGE_COLOR },
                },
              }}
            >
              {CATEGORY_TABS.map((category) => (
                <Tab
                  key={category}
                  value={category}
                  label={category === "ALL" ? "All" : category}
                />
              ))}
            </Tabs>
            <TextField
              size="small"
              fullWidth
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search endpoints, paths, methods…"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" fontSize="small" />
                  </InputAdornment>
                ),
              }}
              sx={{ maxWidth: { sm: 440 } }}
            />
          </Stack>
        </CardContent>
      </Card>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", xl: "340px minmax(0, 1fr)" },
          gap: 2,
          alignItems: "start",
        }}
      >
        <Card sx={{ boxShadow: "none", overflow: "hidden", bgcolor: "background.paper" }}>
          <CardContent sx={{ p: 0, "&:last-child": { pb: 0 } }}>
            <Box
              sx={{
                px: 2,
                py: 1.25,
                borderBottom: "1px solid",
                borderColor: "divider",
                bgcolor: "background.paper",
              }}
            >
              <Typography variant="subtitle2" fontWeight={800} sx={{ color: PAGE_COLOR }}>
                Endpoints
              </Typography>
            </Box>
            <Stack
              divider={<Divider flexItem />}
              sx={{ maxHeight: { xl: "calc(100vh - 260px)" }, overflowY: "auto" }}
            >
              {visibleEndpoints.map((endpoint) => {
                const isActive = endpoint.id === selectedEndpoint?.id
                const primaryMethod = endpoint.methods[0]?.method
                const methodColor = primaryMethod ? METHOD_HEX[primaryMethod] : PAGE_COLOR
                const activeAlpha = isDark ? 0.1 : 0.06
                const hoverAlpha = isDark ? 0.12 : 0.08
                const activeBg = alpha(methodColor, activeAlpha)
                const hoverBg = isActive ? alpha(methodColor, hoverAlpha) : "action.hover"

                return (
                  <Box
                    key={endpoint.id}
                    onClick={() => setSelectedEndpointId(endpoint.id)}
                    sx={{
                      px: 2,
                      py: 1.25,
                      cursor: "pointer",
                      bgcolor: isActive ? activeBg : "transparent",
                      transition: "all 0.15s",
                      "&:hover": { bgcolor: hoverBg },
                    }}
                  >
                    <Typography variant="body2" fontWeight={800}>
                      {endpoint.title}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{
                        display: "block",
                        mt: 0.3,
                        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                        fontSize: "0.65rem",
                      }}
                    >
                      {endpoint.path}
                    </Typography>
                    <Stack direction="row" spacing={0.5} useFlexGap sx={{ mt: 0.75 }}>
                      {endpoint.methods.map((method) => (
                        <Box
                          key={`${endpoint.id}-${method.method}`}
                          sx={{
                            px: 0.75,
                            py: 0.15,
                            borderRadius: 1,
                            fontSize: "0.6rem",
                            fontWeight: 800,
                            bgcolor: alpha(
                              METHOD_HEX[method.method] ?? "#888",
                              isActive ? 0.2 : 0.12
                            ),
                            color: METHOD_HEX[method.method],
                          }}
                        >
                          {method.method}
                        </Box>
                      ))}
                    </Stack>
                  </Box>
                )
              })}
            </Stack>
          </CardContent>
        </Card>

        <Stack spacing={2}>
          <Card sx={{ boxShadow: "none", bgcolor: "background.paper" }}>
            <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 } }}>
              {selectedEndpoint && selectedMethod ? (
                <Stack spacing={2}>
                  <Box>
                    <Typography variant="h5" fontWeight={800}>
                      {selectedEndpoint.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {selectedEndpoint.description}
                    </Typography>
                  </Box>

                  <Tabs
                    value={selectedMethodIndex}
                    onChange={(_, value) => setSelectedMethodIndex(value)}
                    variant="scrollable"
                    allowScrollButtonsMobile
                    sx={{
                      minHeight: 42,
                      "& .MuiTab-root": {
                        minHeight: 42,
                        textTransform: "none",
                        fontWeight: 700,
                      },
                    }}
                  >
                    {selectedEndpoint.methods.map((method, index) => (
                      <Tab
                        key={`${selectedEndpoint.id}-${method.method}`}
                        value={index}
                        label={method.method}
                      />
                    ))}
                  </Tabs>

                  <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                    <Chip
                      color={getMethodTone(selectedMethod.method)}
                      label={selectedMethod.method}
                    />
                    <Chip variant="outlined" label={selectedMethod.auth.label} />
                    <Chip variant="outlined" label={selectedEndpoint.category} />
                  </Stack>

                  <TextField
                    label="Request URL"
                    size="small"
                    fullWidth
                    value={requestUrl}
                    onChange={(event) => setRequestUrl(event.target.value)}
                  />

                  {selectedMethod.method === "GET" ? null : (
                    <TextField
                      label="JSON Body"
                      fullWidth
                      multiline
                      minRows={10}
                      value={requestBody}
                      onChange={(event) => setRequestBody(event.target.value)}
                      sx={{
                        "& .MuiInputBase-input": {
                          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                        },
                      }}
                    />
                  )}

                  {selectedMethod.queryParams?.length ? (
                    <Card
                      variant="outlined"
                      sx={{
                        boxShadow: "none",
                        bgcolor: alpha("#000", 0.01),
                      }}
                    >
                      <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                        <Typography variant="body2" fontWeight={800} sx={{ mb: 1 }}>
                          Query Parameters
                        </Typography>
                        <Stack spacing={0.75}>
                          {selectedMethod.queryParams.map((parameter) => (
                            <Typography key={parameter.name} variant="body2" color="text.secondary">
                              <strong>{parameter.name}</strong>: {parameter.description}
                            </Typography>
                          ))}
                        </Stack>
                      </CardContent>
                    </Card>
                  ) : null}

                  <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                    <Button
                      variant="contained"
                      startIcon={<PlayArrowIcon />}
                      disabled={loading}
                      onClick={() => void handleSendRequest()}
                    >
                      {loading ? "Sending..." : "Send"}
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<ContentCopyIcon />}
                      onClick={() =>
                        void copyText(
                          buildCurlCommand(baseUrl, selectedEndpoint, selectedMethod),
                          "cURL"
                        )
                      }
                    >
                      cURL
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<OpenInNewIcon />}
                      disabled={selectedMethod.method !== "GET"}
                      onClick={() =>
                        globalThis.window.open(requestUrl, "_blank", "noopener,noreferrer")
                      }
                    >
                      Open
                    </Button>
                  </Stack>
                </Stack>
              ) : (
                <Typography color="text.secondary">
                  No endpoint matches the current filters.
                </Typography>
              )}
            </CardContent>
          </Card>

          <Card sx={{ boxShadow: "none", bgcolor: "background.paper" }}>
            <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 } }}>
              <Stack spacing={1.5}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 1,
                    flexWrap: "wrap",
                  }}
                >
                  <Typography variant="h6" fontWeight={800}>
                    Response
                  </Typography>
                  <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                    {responseStatus === null ? null : (
                      <Chip
                        size="small"
                        color={responseStatus >= 200 && responseStatus < 300 ? "success" : "error"}
                        label={`Status ${responseStatus}`}
                      />
                    )}
                    {responseTime === null ? null : (
                      <Chip size="small" variant="outlined" label={`${responseTime} ms`} />
                    )}
                  </Stack>
                </Box>

                {responseError ? (
                  <Typography variant="body2" color="error.main">
                    {responseError}
                  </Typography>
                ) : null}

                <Box
                  component="pre"
                  sx={{
                    m: 0,
                    minHeight: 220,
                    p: 1.5,
                    borderRadius: 2.5,
                    bgcolor: "#0f172a",
                    color: "#e2e8f0",
                    fontSize: 12.5,
                    lineHeight: 1.5,
                    overflowX: "auto",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                  }}
                >
                  {responseBody || "Send a request to inspect the live response here."}
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Box>
    </Stack>
  )
}
