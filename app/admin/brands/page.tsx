'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  LinearProgress,
  Tooltip
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Refresh as RefreshIcon } from '@mui/icons-material';
import { toast } from 'sonner';

interface Brand {
  id: string;
  name: string;
  slug: string;
  image_url?: string;
}

export default function BrandsPage() {
  const { data: session } = useSession();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentBrand, setCurrentBrand] = useState<Partial<Brand>>({});
  const [isEditing, setIsEditing] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  const fetchBrands = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/brands');
      const data = await res.json();
      if (res.ok) {
        setBrands(data);
      } else {
        toast.error('Failed to fetch brands');
      }
    } catch (error) {
      toast.error('Error fetching brands');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleOpenDialog = (brand?: Brand) => {
    if (brand) {
      setCurrentBrand(brand);
      setIsEditing(true);
    } else {
      setCurrentBrand({ name: '', slug: '', image_url: '' });
      setIsEditing(false);
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setCurrentBrand({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const url = isEditing ? `/api/brands/${currentBrand.id}` : '/api/brands';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentBrand),
      });

      if (!res.ok) throw new Error('Failed to save brand');

      toast.success(`Brand ${isEditing ? 'updated' : 'created'} successfully`);
      fetchBrands();
      handleCloseDialog();
    } catch (error) {
      toast.error('Error saving brand');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this brand?')) return;

    try {
      const res = await fetch(`/api/brands/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      
      toast.success('Brand deleted');
      fetchBrands();
    } catch (error) {
      toast.error('Error deleting brand');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" fontWeight="bold">
          Brands
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />} 
          onClick={() => handleOpenDialog()}
        >
          Add Brand
        </Button>
      </Box>

      {loading ? (
        <LinearProgress />
      ) : (
        <TableContainer component={Paper} elevation={2}>
          <Table sx={{ minWidth: 650 }} aria-label="brands table">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Slug</TableCell>
                <TableCell>Image URL</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {brands.length === 0 ? (
                 <TableRow>
                  <TableCell colSpan={4} align="center">
                    No brands found. Click "Add Brand" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                brands.map((brand) => (
                  <TableRow
                    key={brand.id}
                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                  >
                    <TableCell component="th" scope="row" sx={{ fontWeight: 'medium' }}>
                      {brand.name}
                    </TableCell>
                    <TableCell>{brand.slug}</TableCell>
                    <TableCell>
                      {brand.image_url ? (
                        <Box 
                            component="img" 
                            src={brand.image_url} 
                            alt={brand.name}
                            sx={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 1 }}
                        />
                      ) : '-'}
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit">
                        <IconButton onClick={() => handleOpenDialog(brand)} color="primary">
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton onClick={() => handleDelete(brand.id)} color="error">
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={isDialogOpen} onClose={handleCloseDialog} fullWidth maxWidth="sm">
        <DialogTitle>{isEditing ? 'Edit Brand' : 'Add New Brand'}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              <TextField
                autoFocus
                label="Name"
                type="text"
                fullWidth
                required
                value={currentBrand.name || ''}
                onChange={(e) => setCurrentBrand({ ...currentBrand, name: e.target.value })}
              />
              <TextField
                label="Slug"
                type="text"
                fullWidth
                required
                value={currentBrand.slug || ''}
                onChange={(e) => setCurrentBrand({ ...currentBrand, slug: e.target.value })}
                helperText="Unique identifier for URL (e.g. bmw, mercedes-benz)"
              />
              <TextField
                label="Image URL"
                type="url"
                fullWidth
                value={currentBrand.image_url || ''}
                onChange={(e) => setCurrentBrand({ ...currentBrand, image_url: e.target.value })}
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
