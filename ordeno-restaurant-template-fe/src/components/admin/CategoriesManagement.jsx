import { useState, useEffect, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Paper,
  Typography,
  Chip,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Switch,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Avatar,
  CircularProgress,
  Snackbar,
  Alert,
  FormControlLabel,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Plus,
  Edit2,
  Trash2,
  FolderKanban,
  UtensilsCrossed,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import {
  createCategorySchema,
  updateCategorySchema,
  defaultCategoryValues,
} from '../../schemas';
import {
  getAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  toggleAdminCategory,
  deleteAdminCategory,
} from '../../services/categoryService';

export default function CategoriesManagement({ onShowToast }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  // Local Toast notification
  const [localToast, setLocalToast] = useState({ open: false, message: '', severity: 'success' });
  const showToastMsg = (msg, sev = 'success') => {
    if (onShowToast) onShowToast(msg, sev);
    else setLocalToast({ open: true, message: msg, severity: sev });
  };

  // React Hook Form with Zod Resolver separated by schema
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: (values, context, options) => {
      const activeSchema = context?.isEdit ? updateCategorySchema : createCategorySchema;
      return zodResolver(activeSchema)(values, context, options);
    },
    context: { isEdit: Boolean(editingCategory) },
    defaultValues: defaultCategoryValues,
  });

  const previewImageUrl = watch('image_url');

  // Load category list from Admin API
  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAdminCategories();
      if (Array.isArray(data)) {
        setCategories(data);
      }
    } catch {
      showToastMsg('Nie udało się załadować kategorii z serwera', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Open Add Dialog
  const handleOpenAdd = () => {
    setEditingCategory(null);
    reset({
      ...defaultCategoryValues,
      display_order: categories.length + 1,
    });
    setModalOpen(true);
  };

  // Open Edit Dialog
  const handleOpenEdit = (category) => {
    setEditingCategory(category);
    reset({
      name: category.name,
      display_order: category.display_order !== undefined ? category.display_order : 0,
      image_url: category.image_url || '',
      description: category.description || '',
      is_active: Boolean(category.is_active),
    });
    setModalOpen(true);
  };

  // Handle Form Submit (Add or Edit) via React Hook Form & Zod
  const onSubmitCategory = async (values) => {
    try {
      const payload = {
        name: values.name.trim(),
        display_order: Number(values.display_order) || 0,
        image_url: values.image_url?.trim() || null,
        description: values.description?.trim() || null,
        is_active: Boolean(values.is_active),
      };

      if (editingCategory) {
        await updateAdminCategory(editingCategory.id, payload);
        showToastMsg(`Kategoria „${payload.name}” została zaktualizowana!`, 'success');
      } else {
        await createAdminCategory(payload);
        showToastMsg(`Kategoria „${payload.name}” została utworzona!`, 'success');
      }

      setModalOpen(false);
      fetchCategories();
    } catch (err) {
      const msg =
        typeof err === 'string'
          ? err
          : err?.response?.data?.message || err?.message || 'Wystąpił błąd podczas zapisywania kategorii';
      showToastMsg(msg, 'error');
    }
  };

  // Toggle Category Active / Inactive status
  const handleToggleActive = async (id) => {
    try {
      await toggleAdminCategory(id);
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, is_active: !c.is_active } : c))
      );
      showToastMsg('Status kategorii został zaktualizowany', 'success');
    } catch (err) {
      showToastMsg('Błąd podczas zmiany statusu kategorii', 'error');
    }
  };

  // Delete Category (Soft-delete)
  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return;
    try {
      await deleteAdminCategory(categoryToDelete.id);
      showToastMsg(`Kategoria „${categoryToDelete.name}” została usunięta!`, 'success');
      setDeleteDialogOpen(false);
      setCategoryToDelete(null);
      fetchCategories();
    } catch (err) {
      const msg =
        typeof err === 'string'
          ? err
          : err?.response?.data?.message || err?.message || 'Nie udało się usunąć kategorii';
      showToastMsg(msg, 'error');
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      {/* Header & Actions */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 900, color: '#1F2226' }}>
            Zarządzanie kategoriami
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Zarządzaj kategoriami menu, kolejnością wyświetlania i ścieżkami katalogu.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' }, justifyContent: { xs: 'flex-end', sm: 'flex-start' } }}>
          <IconButton
            onClick={fetchCategories}
            disabled={loading}
            sx={{
              bgcolor: '#FFF',
              border: '1px solid #E5E7EB',
              '&:hover': { bgcolor: '#F9FAFB' },
            }}
            title="Odśwież kategorie"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </IconButton>
          <Button
            variant="contained"
            startIcon={<Plus size={18} />}
            onClick={handleOpenAdd}
            sx={{
              bgcolor: '#EE4D2D',
              fontWeight: 800,
              px: 2.5,
              py: 1,
              '&:hover': { bgcolor: '#D73211' },
            }}
          >
            Dodaj kategorię
          </Button>
        </Box>
      </Box>

      {/* Loading Indicator */}
      {loading ? (
        <Paper
          elevation={0}
          sx={{
            p: 8,
            borderRadius: 3,
            border: '1px solid #ECEEF1',
            bgcolor: '#FFF',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
          }}
        >
          <CircularProgress size={36} sx={{ color: '#EE4D2D' }} />
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
            Ładowanie kategorii...
          </Typography>
        </Paper>
      ) : categories.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 8,
            borderRadius: 3,
            border: '1px solid #ECEEF1',
            bgcolor: '#FFF',
            textAlign: 'center',
          }}
        >
          <FolderKanban size={48} color="#9CA3AF" style={{ margin: '0 auto 12px' }} />
          <Typography variant="h6" sx={{ fontWeight: 800, color: '#374151' }}>
            Nie znaleziono kategorii
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 2 }}>
            Kliknij „Dodaj kategorię”, aby utworzyć pierwszą grupę menu.
          </Typography>
          <Button variant="contained" onClick={handleOpenAdd} sx={{ bgcolor: '#EE4D2D', fontWeight: 800 }}>
            Utwórz pierwszą kategorię
          </Button>
        </Paper>
      ) : (
        /* Categories Table */
        <Paper
          elevation={0}
          sx={{
            borderRadius: 3,
            border: '1px solid #ECEEF1',
            bgcolor: '#FFF',
            overflow: 'hidden',
          }}
        >
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table sx={{ minWidth: 720 }}>
              <TableHead sx={{ bgcolor: '#F9FAFB' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800, color: '#6C757D', py: 1.8 }}>Kolejność</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Nazwa kategorii</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Ścieżka (Slug)</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Dania</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Status</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800, color: '#6C757D' }}>
                    Akcje
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {categories.map((cat) => (
                  <TableRow key={cat.id} hover>
                    <TableCell sx={{ py: 2 }}>
                      <Chip
                        label={`#${cat.display_order || 1}`}
                        size="small"
                        sx={{ bgcolor: '#F3F4F6', fontWeight: 800, fontSize: '0.72rem' }}
                      />
                    </TableCell>

                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        {cat.image_url ? (
                          <Avatar
                            src={cat.image_url}
                            alt={cat.name}
                            variant="rounded"
                            sx={{ width: 44, height: 44, borderRadius: 2 }}
                          />
                        ) : (
                          <Box
                            sx={{
                              width: 44,
                              height: 44,
                              borderRadius: 2,
                              bgcolor: '#F3F4F6',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <FolderKanban size={20} color="#9CA3AF" />
                          </Box>
                        )}
                        <Box>
                          <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 800, color: '#1F2226' }}
                          >
                            {cat.name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            {cat.description || 'Brak opisu'}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{ fontFamily: 'monospace', color: '#64748B', fontSize: '0.85rem' }}
                      >
                        /thuc-don?category={cat.slug}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        icon={<UtensilsCrossed size={13} color="#EE4D2D" />}
                        label={`${cat.product_count || 0} dań`}
                        size="small"
                        sx={{ bgcolor: '#FFF5F2', color: '#EE4D2D', fontWeight: 700 }}
                      />
                    </TableCell>

                    <TableCell>
                      <Switch
                        checked={Boolean(cat.is_active)}
                        onChange={() => handleToggleActive(cat.id)}
                        color="success"
                        size="small"
                      />
                      <Typography
                        variant="caption"
                        sx={{
                          display: 'block',
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          color: cat.is_active ? '#00B14F' : '#9CA3AF',
                        }}
                      >
                        {cat.is_active ? 'Aktywna' : 'Nieaktywna'}
                      </Typography>
                    </TableCell>

                    <TableCell align="right">
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                        <IconButton
                          size="small"
                          onClick={() => handleOpenEdit(cat)}
                          sx={{ color: '#4A5568' }}
                          title="Edytuj kategorię"
                        >
                          <Edit2 size={16} />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => {
                            setCategoryToDelete(cat);
                            setDeleteDialogOpen(true);
                          }}
                          sx={{ color: '#EF4444' }}
                          title="Usuń kategorię"
                        >
                          <Trash2 size={16} />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* Add / Edit Category Dialog (React Hook Form + Zod Resolver) */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="xs" fullWidth fullScreen={isMobile}>
        <Box component="form" onSubmit={handleSubmit(onSubmitCategory)}>
          <DialogTitle sx={{ fontWeight: 800 }}>
            {editingCategory ? 'Edytuj kategorię' : 'Utwórz nową kategorię'}
          </DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {/* Category Name */}
            <TextField
              required
              fullWidth
              size="small"
              label="Nazwa kategorii"
              {...register('name')}
              error={Boolean(errors.name)}
              helperText={errors.name?.message}
            />

            {/* Display Order */}
            <TextField
              fullWidth
              size="small"
              label="Kolejność wyświetlania"
              type="number"
              {...register('display_order')}
              error={Boolean(errors.display_order)}
              helperText={errors.display_order?.message}
            />

            {/* Image URL */}
            <TextField
              fullWidth
              size="small"
              label="URL zdjęcia"
              {...register('image_url')}
              error={Boolean(errors.image_url)}
              helperText={errors.image_url?.message}
            />

            {previewImageUrl && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  p: 1.5,
                  bgcolor: '#F8FAFC',
                  borderRadius: 2,
                  border: '1px solid #E2E8F0',
                }}
              >
                <Avatar
                  src={previewImageUrl}
                  variant="rounded"
                  sx={{ width: 48, height: 48, flexShrink: 0 }}
                />
                <Typography variant="caption" sx={{ color: 'text.secondary', minWidth: 0 }} noWrap>
                  Podgląd zdjęcia kategorii
                </Typography>
              </Box>
            )}

            {/* Description */}
            <TextField
              fullWidth
              multiline
              rows={2.5}
              size="small"
              label="Opis"
              {...register('description')}
              error={Boolean(errors.description)}
              helperText={errors.description?.message}
            />

            {/* Switch Active */}
            <Controller
              name="is_active"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch
                      checked={Boolean(field.value)}
                      onChange={(e) => field.onChange(e.target.checked)}
                      color="success"
                    />
                  }
                  label={
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      Aktywna / Widoczna
                    </Typography>
                  }
                />
              )}
            />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={() => setModalOpen(false)}
              sx={{ color: '#6C757D', fontWeight: 700 }}
              disabled={isSubmitting}
            >
              Anuluj
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting}
              sx={{
                bgcolor: '#EE4D2D',
                fontWeight: 800,
                '&:hover': { bgcolor: '#D73211' },
              }}
            >
              {isSubmitting ? (
                <CircularProgress size={20} color="inherit" />
              ) : editingCategory ? (
                'Zapisz zmiany'
              ) : (
                'Utwórz kategorię'
              )}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
          <AlertTriangle size={22} color="#DC2626" />
          Potwierdź usunięcie kategorii
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
            Czy na pewno chcesz usunąć kategorię <strong>{categoryToDelete?.name}</strong>?
          </Typography>
          {categoryToDelete?.product_count > 0 && (
            <Alert severity="warning" sx={{ mt: 1, fontSize: '0.82rem', fontWeight: 600 }}>
              Ta kategoria ma obecnie <strong>{categoryToDelete.product_count} powiązanych dań</strong>.
              Dania te zostaną oznaczone jako bez kategorii.
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            sx={{ color: '#6C757D', fontWeight: 700 }}
          >
            Anuluj
          </Button>
          <Button
            onClick={handleConfirmDelete}
            variant="contained"
            color="error"
            sx={{ fontWeight: 800 }}
          >
            Usuń
          </Button>
        </DialogActions>
      </Dialog>

      {/* Local Toast notification */}
      <Snackbar
        open={localToast.open}
        autoHideDuration={4000}
        onClose={() => setLocalToast({ ...localToast, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setLocalToast({ ...localToast, open: false })}
          severity={localToast.severity}
          sx={{ width: '100%', fontWeight: 700 }}
        >
          {localToast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
