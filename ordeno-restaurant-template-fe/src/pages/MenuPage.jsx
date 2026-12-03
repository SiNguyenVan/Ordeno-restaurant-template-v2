import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Grid,
  TextField,
  InputAdornment,
  IconButton,
  MenuItem,
  Chip,
  Paper,
  Button,
  Pagination,
  Skeleton,
} from '@mui/material';
import { Search, SlidersHorizontal, Utensils, X } from 'lucide-react';
import { getProducts, getCategories } from '../services/productService';
import FoodCard from '../components/FoodCard';
import CategoryIcon from '../components/CategoryIcon';

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category') || 'all';
  const searchParam = searchParams.get('search') || '';

  const [selectedCategory, setSelectedCategory] = useState(categoryParam);

  // searchInput: giá trị người dùng đang gõ trong ô tìm kiếm
  const [searchInput, setSearchInput] = useState(searchParam);
  // appliedSearch: từ khóa chỉ được cập nhật KHI click icon tìm kiếm hoặc nhấn Enter
  const [appliedSearch, setAppliedSearch] = useState(searchParam);

  const [sortBy, setSortBy] = useState('popular'); // 'popular', 'price-asc', 'price-desc'

  // Phân trang: mặc định trang 1, 12 sản phẩm mỗi trang
  const [page, setPage] = useState(1);
  const pageSize = 12;

  // Dữ liệu từ Backend
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [categories, setCategories] = useState([
    { id: 'all', name: 'Wszystkie dania', iconName: 'Flame' },
  ]);
  const [loading, setLoading] = useState(true);

  // Tải danh mục món ăn từ Backend qua Axios Interceptor
  useEffect(() => {
    getCategories()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories([
            { id: 'all', name: 'Wszystkie dania', iconName: 'Flame' },
            ...data.map((c) => ({
              id: c.slug || String(c.id),
              name: c.name,
              iconName: c.slug?.includes('combo')
                ? 'Flame'
                : c.slug?.includes('ga')
                ? 'Utensils'
                : c.slug?.includes('burger') || c.slug?.includes('com')
                ? 'Sandwich'
                : c.slug?.includes('mi-y') || c.slug?.includes('kem')
                ? 'Soup'
                : 'CupSoda',
            })),
          ]);
        }
      })
      .catch(() => {});
  }, []);

  // Gọi API phân trang từ Backend: mỗi trang 12 sản phẩm
  const fetchMenuProducts = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: pageSize,
      };

      if (selectedCategory && selectedCategory !== 'all') {
        params.category_slug = selectedCategory;
      }

      // Chỉ gửi params search khi đã click icon tìm kiếm
      if (appliedSearch.trim()) {
        params.search = appliedSearch.trim();
      }

      if (sortBy) {
        params.sort_by = sortBy;
      }

      const res = await getProducts(params);
      setProducts(res.items);
      setPagination(res.pagination);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Chỉ gọi API khi page, selectedCategory, appliedSearch (đã click tìm kiếm), sortBy thay đổi
  useEffect(() => {
    fetchMenuProducts();
  }, [page, selectedCategory, appliedSearch, sortBy]);

  // Đồng bộ URL query params khi điều hướng từ trang Home hoặc Navbar
  useEffect(() => {
    setSelectedCategory(categoryParam);
    setPage(1);
  }, [categoryParam]);

  useEffect(() => {
    if (searchParam) {
      setSearchInput(searchParam);
      setAppliedSearch(searchParam);
      setPage(1);
    }
  }, [searchParam]);

  // Hàm xử lý KHI CLICK icon tìm kiếm hoặc nhấn phím Enter
  const handleExecuteSearch = () => {
    setAppliedSearch(searchInput.trim());
    setPage(1);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setAppliedSearch('');
    setPage(1);
  };

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    setPage(1);
    setSearchParams(catId === 'all' ? {} : { category: catId });
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setPage(1);
  };

  const handlePageChange = (event, newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 350, behavior: 'smooth' });
  };

  const categoryList = categories;

  return (
    <Box sx={{ bgcolor: '#F5F6F8', minHeight: '100vh', pb: 10 }}>
      {/* Header Banner */}
      <Box sx={{ bgcolor: '#EE4D2D', color: '#FFF', py: { xs: 3, sm: 4 }, textAlign: 'center' }}>
        <Container maxWidth="md">
          <Typography variant="h4" sx={{ fontWeight: 900, mb: 1, fontSize: { xs: '1.5rem', sm: '2.125rem' } }}>
            Menu dań i napojów z dostawą
          </Typography>
          <Typography variant="body1" sx={{ color: '#FFE0D6', fontSize: { xs: '0.85rem', sm: '0.95rem' } }}>
            Ponad 30 pozycji: chrupiący kurczak, grillowane burgery wołowe, spaghetti z sosem mięsnym i schłodzone herbaty boba z dostawą w 20 minut.
          </Typography>
        </Container>
      </Box>

      {/* Filter and Search Bar */}
      <Container maxWidth="lg" sx={{ mt: 3 }}>
        <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 3, mb: 3.5, bgcolor: '#FFFFFF', border: '1px solid #ECEEF1' }}>
          <Grid container spacing={2} alignItems="center">
            {/* Search Input với icon tìm kiếm rõ ràng và nút Tìm kiếm */}
            <Grid size={{ xs: 12, md: 7 }}>
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Szukaj dań, zestawów, napojów..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleExecuteSearch();
                    }
                  }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search size={18} color="#888888" />
                        </InputAdornment>
                      ),
                      endAdornment: searchInput ? (
                        <InputAdornment position="end">
                          <IconButton size="small" onClick={handleClearSearch} title="Wyczyść wyszukiwanie">
                            <X size={16} />
                          </IconButton>
                        </InputAdornment>
                      ) : null,
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search size={18} color="#888888" />
                      </InputAdornment>
                    ),
                    endAdornment: searchInput ? (
                      <InputAdornment position="end">
                        <IconButton size="small" onClick={handleClearSearch} title="Wyczyść wyszukiwanie">
                          <X size={16} />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  }}
                />
                <Button
                  variant="contained"
                  onClick={handleExecuteSearch}
                  startIcon={<Search size={18} />}
                  sx={{
                    bgcolor: '#EE4D2D',
                    color: '#FFFFFF',
                    px: { xs: 2, sm: 3 },
                    py: { xs: 1, sm: 0.75 },
                    width: { xs: '100%', sm: 'auto' },
                    whiteSpace: 'nowrap',
                    fontWeight: 600,
                    borderRadius: 1.5,
                    boxShadow: 'none',
                    '&:hover': { bgcolor: '#D73211', boxShadow: 'none' },
                  }}
                >
                  Szukaj
                </Button>
              </Box>
            </Grid>

            {/* Sort Select */}
            <Grid size={{ xs: 12, md: 5 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Sortuj według"
                value={sortBy}
                onChange={handleSortChange}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SlidersHorizontal size={16} color="#6C757D" />
                      </InputAdornment>
                    ),
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SlidersHorizontal size={16} color="#6C757D" />
                    </InputAdornment>
                  ),
                }}
              >
                <MenuItem value="popular">Najpopularniejsze (domyślnie)</MenuItem>
                <MenuItem value="price-asc">Cena: od najniższej</MenuItem>
                <MenuItem value="price-desc">Cena: od najwyższej</MenuItem>
              </TextField>
            </Grid>
          </Grid>

          {/* Category Chips Horizontal List with Lucide Icons */}
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2, pt: 2, borderTop: '1px solid #ECEEF1', maxWidth: '100%' }}>
            {categoryList.map((cat) => (
              <Chip
                key={cat.id}
                icon={<CategoryIcon name={cat.iconName} size={16} />}
                label={cat.name}
                clickable
                onClick={() => handleCategoryChange(cat.id)}
                color={selectedCategory === cat.id ? 'primary' : 'default'}
                variant={selectedCategory === cat.id ? 'filled' : 'outlined'}
                sx={{
                  fontWeight: selectedCategory === cat.id ? 800 : 600,
                  fontSize: { xs: '0.78rem', sm: '0.82rem' },
                  py: { xs: 1.4, sm: 1.8 },
                  px: 0.5,
                  maxWidth: '100%',
                }}
              />
            ))}
          </Box>
        </Paper>

        {/* Results Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1F2226' }}>
            Znaleziono {pagination.total} pozycji (Strona {pagination.page} / {pagination.totalPages})
            {appliedSearch && (
              <span style={{ color: '#EE4D2D', marginLeft: 8 }}>
                dla „{appliedSearch}”
              </span>
            )}
          </Typography>
        </Box>

        {/* Products Grid */}
        {loading ? (
          <Grid container spacing={2.5}>
            {Array.from({ length: pageSize }).map((_, index) => (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={index}>
                <Box sx={{ p: 2, bgcolor: '#FFFFFF', borderRadius: 3, border: '1px solid #ECEEF1' }}>
                  <Skeleton variant="rectangular" height={180} sx={{ borderRadius: 2, mb: 1.5 }} />
                  <Skeleton variant="text" height={26} width="85%" sx={{ mb: 0.5 }} />
                  <Skeleton variant="text" height={18} width="45%" sx={{ mb: 1 }} />
                  <Skeleton variant="text" height={22} width="60%" />
                </Box>
              </Grid>
            ))}
          </Grid>
        ) : products.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Utensils size={48} color="#EE4D2D" style={{ margin: '0 auto 16px' }} />
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              Nie znaleziono dań pasujących do „{appliedSearch}”
            </Typography>
            <Button
              variant="text"
              onClick={() => {
                handleClearSearch();
                setSelectedCategory('all');
              }}
            >
              Resetuj wyszukiwanie i pokaż wszystkie dania
            </Button>
          </Box>
        ) : (
          <>
            <Grid container spacing={2.5}>
              {products.map((food) => (
                <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={food.id}>
                  <FoodCard food={food} />
                </Grid>
              ))}
            </Grid>

            {/* Pagination Controls */}
            {pagination.totalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
                <Pagination
                  count={pagination.totalPages}
                  page={pagination.page}
                  onChange={handlePageChange}
                  color="primary"
                  size="medium"
                  showFirstButton
                  showLastButton
                  sx={{
                    '& .MuiPagination-ul': {
                      flexWrap: 'wrap',
                      justifyContent: 'center',
                    },
                    '& .MuiPaginationItem-root': {
                      fontWeight: 700,
                    },
                  }}
                />
              </Box>
            )}
          </>
        )}
      </Container>
    </Box>
  );
}
