'use client';

import * as React from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  InputAdornment,
  Paper,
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
  Tooltip,
  useTheme,
  alpha
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterListIcon
} from '@mui/icons-material';

interface Column<T> {
  id: string;
  label: string;
  minWidth?: number;
  align?: 'right' | 'left' | 'center';
  render?: (row: T) => React.ReactNode;
}

interface EnhancedTableProps<T> {
  title: string;
  data: T[];
  columns: Column<T>[];
  onAdd?: () => void;
  searchKeys: (keyof T)[];
  isLoading?: boolean;
}

export default function EnhancedTable<T extends { id: string | number }>({
  title,
  data,
  columns,
  onAdd,
  searchKeys,
  isLoading = false
}: EnhancedTableProps<T>) {
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [searchTerm, setSearchTerm] = React.useState('');

  const theme = useTheme();

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  // Filter data based on search term
  const filteredData = React.useMemo(() => {
    if (!searchTerm) return data;
    return data.filter((row) =>
      searchKeys.some((key) => {
        const value = row[key];
        return String(value).toLowerCase().includes(searchTerm.toLowerCase());
      })
    );
  }, [data, searchTerm, searchKeys]);

  // Paginate filtered data
  const paginatedData = React.useMemo(() => {
    return filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [filteredData, page, rowsPerPage]);

  return (
    <Card sx={{ width: '100%', mb: 2, boxShadow: theme.shadows[2] }}>
      {/* Toolbar */}
      <Toolbar
        sx={{
          pl: { sm: 2 },
          pr: { xs: 1, sm: 1 },
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
          py: 1.5
        }}
      >
        <Typography
          sx={{ flex: '1 1 100%', display: { xs: 'none', md: 'block' } }}
          variant="h6"
          id="tableTitle"
          component="div"
          fontWeight="bold"
        >
          {title}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: '1 1 auto', justifyContent: 'space-between', width: { xs: '100%', md: 'auto' } }}>
           {/* Search Input */}
          <TextField
            variant="outlined"
            size="small"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(0); // Reset to first page on search
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            }}
            sx={{ flexGrow: 1, maxWidth: 300, bgcolor: 'background.paper' }}
          />
          
          {onAdd && (
            <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={onAdd}
                sx={{ whiteSpace: 'nowrap' }}
            >
                Add {title.slice(0, -1)} {/* Crude singularization */}
            </Button>
          )}
        </Box>
      </Toolbar>

      {/* Table */}
      <TableContainer sx={{ maxHeight: 600 }}>
        <Table stickyHeader aria-label="enhanced table">
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  key={column.id}
                  align={column.align}
                  style={{ minWidth: column.minWidth, fontWeight: 'bold', backgroundColor: theme.palette.mode === 'light' ? '#f5f5f5' : '#333' }}
                >
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
                <TableRow>
                    <TableCell colSpan={columns.length} align="center" sx={{ py: 3 }}>
                        Loading...
                    </TableCell>
                </TableRow>
            ) : paginatedData.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={columns.length} align="center" sx={{ py: 3 }}>
                         <Typography color="textSecondary">
                            {data.length === 0 ? "No data available" : "No results match your search"}
                         </Typography>
                    </TableCell>
                </TableRow>
            ) : (
                paginatedData.map((row) => (
                    <TableRow hover role="checkbox" tabIndex={-1} key={row.id}>
                        {columns.map((column) => {
                            const value = (row as any)[column.id];
                            return (
                                <TableCell key={column.id} align={column.align}>
                                    {column.render ? column.render(row) : value}
                                </TableCell>
                            );
                        })}
                    </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={filteredData.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Card>
  );
}
