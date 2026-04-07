"use client"

import { Add as AddIcon, Search as SearchIcon } from "@mui/icons-material"
import {
  Box,
  Button,
  Card,
  InputAdornment,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import * as React from "react"

interface Column<T> {
  id: string
  label: string
  minWidth?: number
  align?: "right" | "left" | "center"
  format?: (value: number) => string
  render?: (row: T) => React.ReactNode
}

interface EnhancedTableProps<T> {
  title: string
  data: T[]
  columns: Column<T>[]
  onAdd?: () => void
  searchKeys: (keyof T)[]
  isLoading?: boolean
}

export default function EnhancedTable<T extends { id: string | number }>({
  title,
  data,
  columns,
  onAdd,
  searchKeys,
  isLoading = false,
}: EnhancedTableProps<T>) {
  const [page, setPage] = React.useState(0)
  const [rowsPerPage, setRowsPerPage] = React.useState(10)
  const [searchTerm, setSearchTerm] = React.useState("")

  const theme = useTheme()
  const isCompactTable = useMediaQuery(theme.breakpoints.down("md"))

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value)
    setPage(0)
  }

  // Filter data based on search term
  const filteredData = React.useMemo(() => {
    if (!searchTerm) return data
    return data.filter((row) =>
      searchKeys.some((key) => {
        const value = row[key]
        return String(value).toLowerCase().includes(searchTerm.toLowerCase())
      })
    )
  }, [data, searchTerm, searchKeys])

  // Paginate filtered data
  const paginatedData = React.useMemo(() => {
    return filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
  }, [filteredData, page, rowsPerPage])

  const mobileEmptyMessage =
    data.length === 0 ? "No data available" : "No results match your search"
  const renderCompactValue = (row: T, column: Column<T>) => {
    const value = (row as Record<string, unknown>)[column.id]
    const displayValue = column.format && typeof value === "number" ? column.format(value) : value

    if (column.render) {
      return column.render(row)
    }

    return <>{displayValue as React.ReactNode}</>
  }
  let compactTableContent: React.ReactNode
  if (isLoading) {
    compactTableContent = (
      <Stack spacing={1.25}>
        {[1, 2, 3].map((i) => (
          <Card key={i} variant="outlined" sx={{ borderRadius: 3, boxShadow: "none" }}>
            <Stack spacing={1.1} sx={{ p: 1.5 }}>
              <Skeleton variant="text" width="40%" height={20} />
              <Skeleton variant="text" width="70%" height={24} />
              <Skeleton variant="text" width="55%" height={20} />
              <Skeleton variant="text" width="60%" height={24} />
            </Stack>
          </Card>
        ))}
      </Stack>
    )
  } else if (paginatedData.length === 0) {
    compactTableContent = (
      <Box sx={{ py: 4, textAlign: "center" }}>
        <Typography color="text.secondary">{mobileEmptyMessage}</Typography>
      </Box>
    )
  } else {
    compactTableContent = (
      <Stack spacing={1}>
        {paginatedData.map((row) => {
          const [primaryCol, ...restCols] = columns
          return (
            <Card
              key={row.id}
              variant="outlined"
              sx={{
                borderRadius: 2.5,
                boxShadow: "none",
                overflow: "hidden",
              }}
            >
              {/* Primary column as card header */}
              <Box
                sx={{
                  px: 1.75,
                  py: 1.25,
                  bgcolor: "action.hover",
                  borderBottom: "1px solid",
                  borderColor: "divider",
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ textTransform: "uppercase", letterSpacing: "0.05em", fontSize: "0.6rem" }}
                >
                  {primaryCol.label}
                </Typography>
                <Box sx={{ fontWeight: 700, fontSize: 14, mt: 0.25 }}>
                  {renderCompactValue(row, primaryCol)}
                </Box>
              </Box>
              {/* Rest of columns */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 0,
                }}
              >
                {restCols.map((column, idx) => (
                  <Box
                    key={column.id}
                    sx={{
                      px: 1.5,
                      py: 1,
                      borderRight: idx % 2 === 0 ? "1px solid" : "none",
                      borderBottom: idx < restCols.length - 2 ? "1px solid" : "none",
                      borderColor: "divider",
                    }}
                  >
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{
                        display: "block",
                        mb: 0.3,
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        fontSize: "0.58rem",
                      }}
                    >
                      {column.label}
                    </Typography>
                    <Box sx={{ fontSize: 13 }}>{renderCompactValue(row, column)}</Box>
                  </Box>
                ))}
              </Box>
            </Card>
          )
        })}
      </Stack>
    )
  }

  /* Table Content Logic */
  let tableContent
  if (isLoading) {
    tableContent = [1, 2, 3, 4, 5].map((i) => (
      <TableRow key={i}>
        {columns.map((col) => (
          <TableCell key={col.id}>
            <Skeleton variant="text" width="80%" height={24} />
          </TableCell>
        ))}
      </TableRow>
    ))
  } else if (paginatedData.length === 0) {
    tableContent = (
      <TableRow>
        <TableCell colSpan={columns.length} align="center" sx={{ py: 3 }}>
          <Typography color="textSecondary">
            {data.length === 0 ? "No data available" : "No results match your search"}
          </Typography>
        </TableCell>
      </TableRow>
    )
  } else {
    tableContent = paginatedData.map((row) => (
      <TableRow hover role="checkbox" tabIndex={-1} key={row.id}>
        {columns.map((column) => {
          const value = (row as any)[column.id]
          const displayValue =
            column.format && typeof value === "number" ? column.format(value) : value

          return (
            <TableCell key={column.id} align={column.align}>
              {column.render ? column.render(row) : displayValue}
            </TableCell>
          )
        })}
      </TableRow>
    ))
  }

  return (
    <Card
      sx={{
        width: "100%",
        mb: 2,
        boxShadow: theme.shadows[2],
        overflow: "hidden",
      }}
    >
      {/* Toolbar */}
      <Box
        sx={{
          px: { xs: 1.5, sm: 2.5 },
          pt: { xs: 1.5, sm: 2 },
          pb: { xs: 1.25, sm: 1.5 },
          display: "flex",
          flexDirection: "column",
          gap: 1.25,
        }}
      >
        <Box
          sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}
        >
          <Typography variant="h6" component="div" fontWeight="bold" id="tableTitle">
            {title}
          </Typography>
          {onAdd && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={onAdd}
              size="small"
              sx={{ whiteSpace: "nowrap", flexShrink: 0 }}
            >
              Add
            </Button>
          )}
        </Box>

        {/* Search Input */}
        <TextField
          variant="outlined"
          size="small"
          placeholder={`Search ${title.toLowerCase()}…`}
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value)
            setPage(0)
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" fontSize="small" />
              </InputAdornment>
            ),
          }}
          sx={{ width: "100%", maxWidth: { sm: 400 }, bgcolor: "background.paper" }}
        />
      </Box>

      {isCompactTable ? (
        <Box sx={{ px: { xs: 1.5, sm: 2 }, pb: 1.5 }}>{compactTableContent}</Box>
      ) : (
        <TableContainer sx={{ maxHeight: 600, overflowX: "auto" }}>
          <Table stickyHeader aria-label="enhanced table">
            <TableHead>
              <TableRow>
                {columns.map((column) => (
                  <TableCell
                    key={column.id}
                    align={column.align}
                    style={{
                      minWidth: column.minWidth,
                      fontWeight: "bold",
                      backgroundColor: theme.palette.mode === "light" ? "#f5f5f5" : "#333",
                    }}
                  >
                    {column.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>{tableContent}</TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Pagination */}
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={filteredData.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        sx={{
          "& .MuiTablePagination-toolbar": {
            px: { xs: 1.5, sm: 2 },
            flexWrap: "wrap",
            gap: 1,
          },
          "& .MuiTablePagination-spacer": {
            display: { xs: "none", sm: "block" },
          },
          "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": {
            m: 0,
          },
        }}
      />
    </Card>
  )
}
