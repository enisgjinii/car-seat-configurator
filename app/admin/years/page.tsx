'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Tooltip
} from '@mui/material';
import { Delete as DeleteIcon } from '@mui/icons-material';
import { toast } from 'sonner';
import EnhancedTable from '@/components/ui/EnhancedTable';

interface Year {
  id: string;
  year: number;
}

export default function YearsPage() {
  const [years, setYears] = useState<Year[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newYear, setNewYear] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchYears();
  }, []);

  const fetchYears = async () => {
    try {
      const res = await fetch('/api/years');
      const data = await res.json();
      if (res.ok) {
        setYears(data);
      }
    } catch (error) {
      toast.error('Failed to load years');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = () => {
    setNewYear('');
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setNewYear('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const res = await fetch('/api/years', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ year: parseInt(newYear) }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to add year');
      }

      toast.success('Year added successfully');
      fetchYears();
      handleCloseDialog();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this year?')) return;

    try {
      const res = await fetch(`/api/years/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      
      toast.success('Year deleted');
      fetchYears();
    } catch (error) {
      toast.error('Error deleting year');
    }
  };

  const columns = [
    { id: 'year', label: 'Year', align: 'left' as const },
    {
        id: 'actions',
        label: 'Actions',
        align: 'right' as const,
        render: (row: Year) => (
            <Tooltip title="Delete">
                <IconButton onClick={() => handleDelete(row.id)} color="error">
                    <DeleteIcon />
                </IconButton>
            </Tooltip>
        )
    }
  ];

  return (
    <Box>
      <EnhancedTable
        title="Years"
        data={years}
        columns={columns}
        onAdd={handleOpenDialog}
        searchKeys={['year' as keyof Year]} // EnhancedTable handles converting toString for search logic
        isLoading={loading}
      />

      <Dialog open={isDialogOpen} onClose={handleCloseDialog} fullWidth maxWidth="xs">
        <DialogTitle>Add New Year</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Box sx={{ pt: 1 }}>
              <TextField
                autoFocus
                label="Year"
                type="number"
                fullWidth
                required
                value={newYear}
                onChange={(e) => setNewYear(e.target.value)}
                placeholder="2024"
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={handleCloseDialog} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" disabled={formLoading}>
              {formLoading ? 'Saving...' : 'Save'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
