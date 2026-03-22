"use client"

import {
  ContentCopy as ContentCopyIcon,
  OpenInNew as OpenInNewIcon,
  PlayArrow as PlayArrowIcon,
  Search as SearchIcon,
} from "@mui/icons-material"
import {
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
import { alpha } from "@mui/material/styles"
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

export default function RestApiPage() {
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

  const visibleEndpoints = useMemo(() => {
    return ADMIN_API_ENDPOINTS.filter((endpoint) => {
      if (selectedCategory !== "ALL" && endpoint.category !== selectedCategory) {
        return false
      }

      const haystack = [
        endpoint.title,
        endpoint.path,
        endpoint.description,
        endpoint.category,
        endpoint.tags.join(" "),
        endpoint.methods.map((method) => `${method.method} ${method.summary}`).join(" "),
      ]
        .join(" ")
        .toLowerCase()

      return haystack.includes(search.trim().toLowerCase())
    })
  }, [search, selectedCategory])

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
    if (!selectedEndpoint || !selectedMethod) {
      return
    }

    setLoading(true)
    setResponseError("")

    try {
      let payload: unknown

      if (selectedMethod.method !== "GET" && requestBody.trim()) {
        payload = JSON.parse(requestBody)
      }

      const startedAt = performance.now()
      const response = await fetch(requestUrl, {
        method: selectedMethod.method,
        credentials: "include",
        headers:
          selectedMethod.method === "GET"
            ? undefined
            : {
                "Content-Type": "application/json",
              },
        body:
          selectedMethod.method === "GET" || payload === undefined
            ? undefined
            : JSON.stringify(payload),
      })
      const endedAt = performance.now()
      const rawText = await response.text()

      setResponseStatus(response.status)
      setResponseTime(Math.round(endedAt - startedAt))

      if (!rawText) {
        setResponseBody("No response body returned.")
        return
      }

      try {
        setResponseBody(formatJson(JSON.parse(rawText)))
      } catch {
        setResponseBody(rawText)
      }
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
      <Card
        sx={{
          border: "1px solid",
          borderColor: "divider",
          boxShadow: "none",
          position: "sticky",
          top: { xs: 8, lg: 16 },
          zIndex: 2,
        }}
      >
        <CardContent sx={{ p: 1.25, "&:last-child": { pb: 1.25 } }}>
          <Stack spacing={1.25}>
            <Tabs
              value={selectedCategory}
              onChange={(_, value) => setSelectedCategory(value)}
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
              {CATEGORY_TABS.map((category) => (
                <Tab
                  key={category}
                  value={category}
                  label={category === "ALL" ? "All" : category}
                />
              ))}
            </Tabs>

            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={1}
              alignItems={{ xs: "stretch", md: "center" }}
              justifyContent="space-between"
            >
              <TextField
                size="small"
                fullWidth
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search endpoints"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ maxWidth: { md: 360 } }}
              />

              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                <Chip size="small" label={`${visibleEndpoints.length} endpoints`} />
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<ContentCopyIcon />}
                  onClick={() => void copyText(baseUrl, "Base URL")}
                >
                  Base URL
                </Button>
              </Stack>
            </Stack>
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
        <Card
          sx={{
            border: "1px solid",
            borderColor: "divider",
            boxShadow: "none",
            overflow: "hidden",
          }}
        >
          <CardContent sx={{ p: 0, "&:last-child": { pb: 0 } }}>
            <Box sx={{ px: 2, py: 1.5, borderBottom: "1px solid", borderColor: "divider" }}>
              <Typography variant="subtitle1" fontWeight={800}>
                Endpoints
              </Typography>
            </Box>
            <Stack
              divider={<Divider flexItem />}
              sx={{ maxHeight: { xl: "calc(100vh - 240px)" }, overflowY: "auto" }}
            >
              {visibleEndpoints.map((endpoint) => {
                const isActive = endpoint.id === selectedEndpoint?.id

                return (
                  <Box
                    key={endpoint.id}
                    onClick={() => setSelectedEndpointId(endpoint.id)}
                    sx={{
                      px: 2,
                      py: 1.5,
                      cursor: "pointer",
                      bgcolor: isActive ? alpha("#1976d2", 0.06) : "transparent",
                      borderLeft: "3px solid",
                      borderLeftColor: isActive ? "primary.main" : "transparent",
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
                        mt: 0.35,
                        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                      }}
                    >
                      {endpoint.path}
                    </Typography>
                    <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap" sx={{ mt: 1 }}>
                      {endpoint.methods.map((method) => (
                        <Chip
                          key={`${endpoint.id}-${method.method}`}
                          size="small"
                          color={getMethodTone(method.method)}
                          label={method.method}
                          variant={isActive ? "filled" : "outlined"}
                        />
                      ))}
                    </Stack>
                  </Box>
                )
              })}
            </Stack>
          </CardContent>
        </Card>

        <Stack spacing={2}>
          <Card sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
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

          <Card sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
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
