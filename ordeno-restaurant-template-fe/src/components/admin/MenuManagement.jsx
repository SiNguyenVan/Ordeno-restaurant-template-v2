import { useState, useEffect, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  createProductSchema,
  updateProductSchema,
  defaultProductValues,
} from '../../schemas';
import {
  Box,
  Paper,
  Typography,
  Chip,
  Button,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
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
  FormControlLabel,
  Avatar,
  Grid,
  ToggleButtonGroup,
  ToggleButton,
  Pagination,
  CircularProgress,
  Snackbar,
  Alert,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Star,
  LayoutGrid,
  List as ListIcon,
  X,
  Clock,
  RefreshCw,
  UtensilsCrossed,
} from 'lucide-react';
const formatVND = (amount) =>
  new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2 }).format(Number(amount || 0)) + ' PLN';
import {
  getAdminProducts,
  createAdminProduct,
  updateAdminProduct,
  toggleAdminProductField,
  deleteAdminProduct,
  getCategories,
} from '../../services/productService';

export default function MenuManagement({ onShowToast }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // View mode
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'grid'

  // Filter & Pagination States
  const [products, setProducts] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [availabilityFilter, setAvailabilityFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  // Local Toast feedback
  const [localToast, setLocalToast] = useState({ open: false, message: '', severity: 'success' });
  const showToastMsg = (msg, sev = 'success') => {
    if (onShowToast) onShowToast(msg, sev);
    else setLocalToast({ open: true, message: msg, severity: sev });
  };

  // React Hook Form with Zod Resolver per schema
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: (values, context, options) => {
      const activeSchema = context?.isEdit ? updateProductSchema : createProductSchema;
      return zodResolver(activeSchema)(values, context, options);
    },
    context: { isEdit: Boolean(editingProduct) },
    defaultValues: defaultProductValues,
  });

  const previewImageUrl = watch('image_url');

  // 1. Fetch food categories
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const cats = await getCategories();
        if (Array.isArray(cats)) {
          setCategoriesList(cats);
        }
      } catch {
        // handled silently
      }
    };
    fetchCats();
  }, []);

  // 2. Fetch paginated products from Admin API
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit,
        sort_by: sortBy,
      };

      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      if (selectedCategory !== 'ALL') {
        params.category_id = selectedCategory;
      }

      if (availabilityFilter === 'AVAILABLE') {
        params.is_available = '1';
      } else if (availabilityFilter === 'OUT_OF_STOCK') {
        params.is_available = '0';
      }

      const res = await getAdminProducts(params);
      if (res) {
        setProducts(res.items || []);
        if (res.pagination) {
          setPagination(res.pagination);
        }
      }
    } catch {
      showToastMsg('Nie udało się załadować produktów z serwera', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, limit, sortBy, searchQuery, selectedCategory, availabilityFilter]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Handle search or filter change -> reset page to 1
  const handleSearchChange = (val) => {
    setSearchQuery(val);
    setPage(1);
  };

  const handleCategoryFilterChange = (val) => {
    setSelectedCategory(val);
    setPage(1);
  };

  const handleAvailabilityFilterChange = (val) => {
    setAvailabilityFilter(val);
    setPage(1);
  };

  // Open Add Dialog
  const handleOpenAdd = () => {
    setEditingProduct(null);
    reset({
      ...defaultProductValues,
      category_id: categoriesList[0]?.id || 1,
    });
    setModalOpen(true);
  };

  // Open Edit Dialog
  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    reset({
      name: product.name,
      category_id: product.category_id,
      price: product.price,
      original_price: product.original_price || '',
      prep_time_minutes: product.prep_time_minutes !== undefined ? product.prep_time_minutes : 0,
      image_url: product.image_url || '',
      description: product.description || '',
      is_featured: Boolean(product.is_featured),
      is_combo: Boolean(product.is_combo),
      is_available: Boolean(product.is_available),
    });
    setModalOpen(true);
  };

  // Handle Form Submit (Add or Edit) via React Hook Form & Zod
  const onSubmitProduct = async (values) => {
    try {
      const payload = {
        name: values.name.trim(),
        category_id: Number(values.category_id),
        price: Number(values.price),
        original_price: values.original_price ? Number(values.original_price) : null,
        prep_time_minutes: Number(values.prep_time_minutes) || 15,
        image_url: values.image_url ? values.image_url.trim() : null,
        description: values.description ? values.description.trim() : null,
        is_featured: Boolean(values.is_featured),
        is_combo: Boolean(values.is_combo),
        is_available: Boolean(values.is_available),
      };

      if (editingProduct) {
        await updateAdminProduct(editingProduct.id, payload);
        showToastMsg(`Danie „${payload.name}” zostało zaktualizowane!`, 'success');
      } else {
        await createAdminProduct(payload);
        showToastMsg(`Nowe danie „${payload.name}” zostało dodane do menu!`, 'success');
      }

      setModalOpen(false);
      fetchProducts();
    } catch (err) {
      const msg =
        typeof err === 'string'
          ? err
          : err?.response?.data?.message || err?.message || 'Wystąpił błąd podczas zapisywania dania';
      showToastMsg(msg, 'error');
    }
  };

  // Handle Delete Dish
  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    try {
      await deleteAdminProduct(productToDelete.id);
      showToastMsg(`Danie „${productToDelete.name}” zostało usunięte!`, 'success');
      setDeleteDialogOpen(false);
      setProductToDelete(null);
      fetchProducts();
    } catch (err) {
      const msg = typeof err === 'string' ? err : err?.message || 'Nie udało się usunąć dania';
      showToastMsg(msg, 'error');
    }
  };

  // Toggle Available / Out of stock status
  const handleToggleAvailability = async (id) => {
    try {
      await toggleAdminProductField(id, 'is_available');
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, is_available: !p.is_available } : p))
      );
      showToastMsg('Status dostępności został zaktualizowany', 'success');
    } catch (err) {
      showToastMsg('Błąd podczas zmiany dostępności dania', 'error');
    }
  };

  // Toggle Featured status
  const handleToggleFeatured = async (id) => {
    try {
      await toggleAdminProductField(id, 'is_featured');
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, is_featured: !p.is_featured } : p))
      );
      showToastMsg('Status polecanego dania został zaktualizowany', 'success');
    } catch (err) {
      showToastMsg('Błąd podczas zmiany statusu polecanego dania', 'error');
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      {/* Title & Top Action Bar */}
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
            Zarządzanie menu i daniami
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Łatwo zarządzaj daniami, zestawami, cenami i dostępnością.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' }, justifyContent: { xs: 'flex-end', sm: 'flex-start' } }}>
          <IconButton
            onClick={fetchProducts}
            disabled={loading}
            sx={{
              bgcolor: '#FFF',
              border: '1px solid #E5E7EB',
              '&:hover': { bgcolor: '#F9FAFB' },
            }}
            title="Odśwież listę"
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
            Dodaj nowe danie
          </Button>
        </Box>
      </Box>

      {/* Filter Strip */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          borderRadius: 3,
          border: '1px solid #ECEEF1',
          bgcolor: '#FFF',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 2,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            gap: 1.5,
            flexWrap: 'wrap',
            flexGrow: 1,
            alignItems: 'center',
          }}
        >
          <TextField
            size="small"
            placeholder="Szukaj po nazwie lub opisie dania..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            sx={{ minWidth: { xs: '100%', sm: 240 }, flexGrow: { xs: 1, md: 0 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} color="#9CA3AF" />
                </InputAdornment>
              ),
              endAdornment: searchQuery ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => handleSearchChange('')}>
                    <X size={15} />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />

          <Select
            size="small"
            value={selectedCategory}
            onChange={(e) => handleCategoryFilterChange(e.target.value)}
            sx={{ minWidth: { xs: 0, sm: 180 }, flex: { xs: '1 1 140px', sm: '0 0 auto' }, bgcolor: '#F9FAFB', fontWeight: 600, fontSize: '0.85rem' }}
          >
            <MenuItem value="ALL">Wszystkie kategorie ({categoriesList.length})</MenuItem>
            {categoriesList.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.name}
              </MenuItem>
            ))}
          </Select>

          <Select
            size="small"
            value={availabilityFilter}
            onChange={(e) => handleAvailabilityFilterChange(e.target.value)}
            sx={{ minWidth: { xs: 0, sm: 160 }, flex: { xs: '1 1 140px', sm: '0 0 auto' }, bgcolor: '#F9FAFB', fontWeight: 600, fontSize: '0.85rem' }}
          >
            <MenuItem value="ALL">Wszystkie statusy</MenuItem>
            <MenuItem value="AVAILABLE">Dostępne</MenuItem>
            <MenuItem value="OUT_OF_STOCK">Wyprzedane</MenuItem>
          </Select>

          <Select
            size="small"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            sx={{ minWidth: { xs: 0, sm: 150 }, flex: { xs: '1 1 140px', sm: '0 0 auto' }, bgcolor: '#F9FAFB', fontWeight: 600, fontSize: '0.85rem' }}
          >
            <MenuItem value="newest">Najnowsze</MenuItem>
            <MenuItem value="price-asc">Cena: od najniższej</MenuItem>
            <MenuItem value="price-desc">Cena: od najwyższej</MenuItem>
            <MenuItem value="name-asc">Nazwa: A–Z</MenuItem>
            <MenuItem value="featured">Najpierw polecane</MenuItem>
          </Select>
        </Box>

        {/* View Mode Switcher */}
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={(_, val) => val && setViewMode(val)}
          size="small"
          sx={{ bgcolor: '#F9FAFB' }}
        >
          <ToggleButton value="table" sx={{ px: 1.5 }}>
            <ListIcon size={18} />
          </ToggleButton>
          <ToggleButton value="grid" sx={{ px: 1.5 }}>
            <LayoutGrid size={18} />
          </ToggleButton>
        </ToggleButtonGroup>
      </Paper>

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
            Ładowanie danych menu z serwera...
          </Typography>
        </Paper>
      ) : products.length === 0 ? (
        /* Empty State */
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
          <UtensilsCrossed size={48} color="#9CA3AF" style={{ margin: '0 auto 12px' }} />
          <Typography variant="h6" sx={{ fontWeight: 800, color: '#374151' }}>
            Nie znaleziono dań
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 2 }}>
            Spróbuj zmienić wyszukiwane słowa lub filtry kategorii.
          </Typography>
          <Button
            variant="outlined"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('ALL');
              setAvailabilityFilter('ALL');
              setPage(1);
            }}
            sx={{ fontWeight: 700 }}
          >
            Wyczyść filtry
          </Button>
        </Paper>
      ) : viewMode === 'table' ? (
        /* Content: Table View */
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
            <Table sx={{ minWidth: 820 }}>
              <TableHead sx={{ bgcolor: '#F9FAFB' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800, color: '#6C757D', py: 1.8 }}>Danie</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Kategoria</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Cena</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Czas przyg.</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Polecane</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Dostępność</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800, color: '#6C757D' }}>
                    Akcje
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {products.map((p) => {
                  return (
                    <TableRow key={p.id} hover>
                      <TableCell sx={{ py: 1.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar
                            src={p.image_url}
                            alt={p.name}
                            variant="rounded"
                            sx={{ width: 52, height: 52, borderRadius: 2 }}
                          />
                          <Box sx={{ maxWidth: 280 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography
                                variant="subtitle2"
                                sx={{ fontWeight: 800, color: '#1F2226' }}
                              >
                                {p.name}
                              </Typography>
                              {p.is_combo && (
                                <Chip
                                  label="Zestaw"
                                  size="small"
                                  sx={{
                                    height: 18,
                                    fontSize: '0.68rem',
                                    bgcolor: '#FEF3C7',
                                    color: '#D97706',
                                    fontWeight: 800,
                                  }}
                                />
                              )}
                            </Box>
                            <Typography
                              variant="caption"
                              sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}
                              noWrap
                            >
                              {p.description || 'Brak opisu'}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={p.category_name || 'Inne'}
                          size="small"
                          sx={{
                            fontWeight: 700,
                            fontSize: '0.74rem',
                            bgcolor: '#F1F5F9',
                            color: '#334155',
                          }}
                        />
                      </TableCell>

                      <TableCell>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#EE4D2D' }}>
                          {formatVND(p.price)}
                        </Typography>
                        {p.original_price && p.original_price > p.price && (
                          <Typography
                            variant="caption"
                            sx={{ color: '#9CA3AF', textDecoration: 'line-through' }}
                          >
                            {formatVND(p.original_price)}
                          </Typography>
                        )}
                      </TableCell>

                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Clock size={14} color="#6C757D" />
                          <Typography variant="body2" sx={{ fontWeight: 600, color: '#4A5568' }}>
                            {p.prep_time_minutes ? `${p.prep_time_minutes} min` : ''}
                          </Typography>
                        </Box>
                      </TableCell>

                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => handleToggleFeatured(p.id)}
                          sx={{ color: p.is_featured ? '#FFB800' : '#D1D5DB' }}
                          title={p.is_featured ? 'Usuń z polecanych' : 'Oznacz jako polecane'}
                        >
                          <Star size={18} fill={p.is_featured ? '#FFB800' : 'none'} />
                        </IconButton>
                      </TableCell>

                      <TableCell>
                        <Switch
                          checked={Boolean(p.is_available)}
                          onChange={() => handleToggleAvailability(p.id)}
                          color="success"
                          size="small"
                        />
                        <Typography
                          variant="caption"
                          sx={{
                            display: 'block',
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            color: p.is_available ? '#00B14F' : '#DC2626',
                          }}
                        >
                          {p.is_available ? 'Dostępne' : 'Wyprzedane'}
                        </Typography>
                      </TableCell>

                      <TableCell align="right">
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                          <IconButton
                            size="small"
                            onClick={() => handleOpenEdit(p)}
                            sx={{ color: '#4A5568' }}
                            title="Edytuj danie"
                          >
                            <Edit2 size={16} />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => {
                              setProductToDelete(p);
                              setDeleteDialogOpen(true);
                            }}
                            sx={{ color: '#EF4444' }}
                            title="Usuń danie"
                          >
                            <Trash2 size={16} />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      ) : (
        /* Content: Grid View */
        <Grid container spacing={2.5}>
          {products.map((p) => {
            return (
              <Grid size={{ xs: 12, sm: 6, md: 4, xl: 3 }} key={p.id}>
                <Paper
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    border: '1px solid #ECEEF1',
                    bgcolor: '#FFF',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    opacity: p.is_available ? 1 : 0.65,
                  }}
                >
                  <Box sx={{ position: 'relative', pt: '60%', bgcolor: '#F3F4F6' }}>
                    <Box
                      component="img"
                      src={p.image_url || ''}
                      alt={p.name}
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                    {p.is_combo && (
                      <Chip
                        label="Zestaw"
                        size="small"
                        sx={{
                          position: 'absolute',
                          top: 10,
                          left: 10,
                          bgcolor: '#D97706',
                          color: '#FFF',
                          fontWeight: 800,
                          fontSize: '0.7rem',
                        }}
                      />
                    )}
                    <IconButton
                      size="small"
                      onClick={() => handleToggleFeatured(p.id)}
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        bgcolor: 'rgba(255,255,255,0.9)',
                        color: p.is_featured ? '#FFB800' : '#9CA3AF',
                        '&:hover': { bgcolor: '#FFF' },
                      }}
                    >
                      <Star size={16} fill={p.is_featured ? '#FFB800' : 'none'} />
                    </IconButton>
                  </Box>

                  <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        mb: 0.5,
                      }}
                    >
                      <Chip
                        label={p.category_name || 'Inne'}
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: '0.68rem',
                          bgcolor: '#F1F5F9',
                          color: '#475569',
                          fontWeight: 700,
                        }}
                      />
                      <Typography
                        variant="caption"
                        sx={{ color: 'text.secondary', fontWeight: 600 }}
                      >
                        {p.prep_time_minutes ? `${p.prep_time_minutes} min` : ''}
                      </Typography>
                    </Box>

                    <Typography
                      variant="subtitle2"
                      sx={{ fontWeight: 800, color: '#1F2226', mb: 0.5 }}
                    >
                      {p.name}
                    </Typography>

                    <Typography
                      variant="caption"
                      sx={{
                        color: 'text.secondary',
                        mb: 1.5,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        flexGrow: 1,
                      }}
                    >
                      {p.description || 'Brak opisu'}
                    </Typography>

                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        pt: 1,
                        borderTop: '1px solid #F1F5F9',
                      }}
                    >
                      <Box>
                        <Typography
                          variant="subtitle1"
                          sx={{ fontWeight: 900, color: '#EE4D2D' }}
                        >
                          {formatVND(p.price)}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <IconButton size="small" onClick={() => handleOpenEdit(p)}>
                          <Edit2 size={16} />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => {
                            setProductToDelete(p);
                            setDeleteDialogOpen(true);
                          }}
                          sx={{ color: '#EF4444' }}
                        >
                          <Trash2 size={16} />
                        </IconButton>
                        <Switch
                          checked={Boolean(p.is_available)}
                          onChange={() => handleToggleAvailability(p.id)}
                          size="small"
                          color="success"
                        />
                      </Box>
                    </Box>
                  </Box>
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Pagination Bar */}
      {pagination.total > 0 && (
        <Paper
          elevation={0}
          sx={{
            p: 2,
            borderRadius: 3,
            border: '1px solid #ECEEF1',
            bgcolor: '#FFF',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
            Wyświetlanie{' '}
            <strong style={{ color: '#1F2226' }}>
              {(page - 1) * limit + 1} - {Math.min(page * limit, pagination.total)}
            </strong>{' '}
            z <strong style={{ color: '#1F2226' }}>{pagination.total}</strong> dań
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Select
              size="small"
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              sx={{ height: 36, fontSize: '0.82rem', fontWeight: 600 }}
            >
              <MenuItem value={5}>5 dań / strona</MenuItem>
              <MenuItem value={10}>10 dań / strona</MenuItem>
              <MenuItem value={20}>20 dań / strona</MenuItem>
            </Select>

            <Pagination
              count={pagination.totalPages}
              page={page}
              onChange={(_, p) => setPage(p)}
              color="primary"
              shape="rounded"
              size={isMobile ? 'small' : 'medium'}
              siblingCount={isMobile ? 0 : 1}
              showFirstButton={!isMobile}
              showLastButton={!isMobile}
            />
          </Box>
        </Paper>
      )}

      {/* Add / Edit Dish Modal (React Hook Form + Zod Resolver) */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="sm" fullWidth fullScreen={isMobile}>
        <Box component="form" onSubmit={handleSubmit(onSubmitProduct)}>
          <DialogTitle sx={{ fontWeight: 800 }}>
            {editingProduct ? 'Edytuj danie i cenę' : 'Dodaj nowe danie do menu'}
          </DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {/* Dish name */}
            <TextField
              required
              fullWidth
              size="small"
              label="Nazwa dania / zestawu"
              {...register('name')}
              error={Boolean(errors.name)}
              helperText={errors.name?.message}
            />

            {/* Category & Prep Time */}
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Kategoria"
                defaultValue={categoriesList[0]?.id || 1}
                {...register('category_id')}
                error={Boolean(errors.category_id)}
                helperText={errors.category_id?.message}
              >
                {categoriesList.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                fullWidth
                size="small"
                label="Czas przygotowania (minuty)"
                type="number"
                {...register('prep_time_minutes')}
                error={Boolean(errors.prep_time_minutes)}
                helperText={errors.prep_time_minutes?.message}
              />
            </Box>

            {/* Price & Original Price */}
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Cena sprzedaży (PLN)"
                type="number"
                {...register('price')}
                error={Boolean(errors.price)}
                helperText={errors.price?.message}
              />
              <TextField
                fullWidth
                size="small"
                label="Cena regularna / przed promocją (PLN)"
                type="number"
                {...register('original_price')}
                error={Boolean(errors.original_price)}
                helperText={errors.original_price?.message}
              />
            </Box>

            {/* Image URL */}
            <TextField
              fullWidth
              size="small"
              label="URL zdjęcia"
              {...register('image_url')}
              error={Boolean(errors.image_url)}
              helperText={errors.image_url?.message || 'Podaj bezpośredni link do zdjęcia (http:// lub https://)'}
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
                  sx={{ width: 56, height: 56, flexShrink: 0 }}
                />
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#334155' }}>
                    Podgląd zdjęcia
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: 'text.secondary', display: 'block' }}
                    noWrap
                  >
                    {previewImageUrl}
                  </Typography>
                </Box>
              </Box>
            )}

            {/* Description */}
            <TextField
              fullWidth
              multiline
              rows={3}
              size="small"
              label="Szczegółowy opis i składniki"
              {...register('description')}
              error={Boolean(errors.description)}
              helperText={errors.description?.message}
            />

            {/* Switches Options */}
            <Box sx={{ display: 'flex', gap: { xs: 1, sm: 3 }, pt: 1, flexWrap: 'wrap' }}>
              <Controller
                name="is_combo"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Switch
                        checked={Boolean(field.value)}
                        onChange={(e) => field.onChange(e.target.checked)}
                        color="primary"
                      />
                    }
                    label={
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        Zestaw (Combo)
                      </Typography>
                    }
                  />
                )}
              />

              <Controller
                name="is_featured"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Switch
                        checked={Boolean(field.value)}
                        onChange={(e) => field.onChange(e.target.checked)}
                        color="warning"
                      />
                    }
                    label={
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        Polecane / Bestseller
                      </Typography>
                    }
                  />
                )}
              />

              <Controller
                name="is_available"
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
                        Dostępne do zamówienia
                      </Typography>
                    }
                  />
                )}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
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
                <CircularProgress size={22} color="inherit" />
              ) : editingProduct ? (
                'Zapisz zmiany'
              ) : (
                'Dodaj danie'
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
        <DialogTitle sx={{ fontWeight: 800 }}>Potwierdź usunięcie dania</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Czy na pewno chcesz usunąć <strong>{productToDelete?.name}</strong> z menu?
            Danie zostanie przeniesione do archiwum.
          </Typography>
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
            Usuń danie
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
