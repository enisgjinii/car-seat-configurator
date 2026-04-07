"use client"

import { Add as AddIcon, Search as SearchIcon } from "@mui/icons-material"
import {
  Box,
  Button,
  Card,
  Divider,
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
  Toolbar,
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
      <Stack spacing={1.25}>
        {paginatedData.map((row) => (
          <Card
            key={row.id}
            variant="outlined"
            sx={{
              borderRadius: 3,
              boxShadow: "none",
            }}
          >
            <Stack spacing={1.1} divider={<Divider flexItem />} sx={{ p: 1.5 }}>
              {columns.map((column) => {
                return (
                  <Box key={column.id}>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{
                        display: "block",
                        mb: 0.4,
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                      }}
                    >
                      {column.label}
                    </Typography>
                    <Box sx={{ fontSize: 14 }}>{renderCompactValue(row, column)}</Box>
                  </Box>
                )
              })}
            </Stack>
          </Card>
        ))}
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
      <Toolbar
        sx={{
          px: { xs: 2, sm: 2.5 },
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          alignItems: { xs: "stretch", md: "center" },
          gap: 1.5,
          py: 1.5,
        }}
      >
        <Typography
          sx={{ flex: "1 1 100%", display: { xs: "block", md: "block" } }}
          variant="h6"
          id="tableTitle"
          component="div"
          fontWeight="bold"
        >
          {title}
        </Typography>

        <Box
          sx={{
            display: "flex",
            alignItems: { xs: "stretch", sm: "center" },
            flexDirection: { xs: "column", sm: "row" },
            gap: 1.25,
            flex: "1 1 auto",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          {/* Search Input */}
          <TextField
            variant="outlined"
            size="small"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setPage(0) // Reset to first page on search
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            }}
            sx={{ flexGrow: 1, maxWidth: { xs: "100%", sm: 360 }, bgcolor: "background.paper" }}
          />

          {onAdd && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={onAdd}
              sx={{
                whiteSpace: "nowrap",
                width: { xs: "100%", sm: "auto" },
              }}
            >
              Add {title.slice(0, -1)} {/* Crude singularization */}
            </Button>
          )}
        </Box>
      </Toolbar>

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
