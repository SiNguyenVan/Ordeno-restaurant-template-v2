import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { getVouchers } from '../services/productService';
import { calculateCartApi } from '../services/cartService';
import { createDeliveryOrderApi } from '../services/orderService';
import { useSettings } from './SettingsContext';

const CartContext = createContext();

/**
 * Tạo unique key cho từng dòng món trong giỏ hàng (Line Item Identity)
 * Giúp phân biệt 2 phần cùng món ăn nhưng khác tùy chọn modifiers hoặc khác ghi chú
 */
export const generateCartItemKey = (productId, options = {}, note = '', modifierOptionIds = []) => {
  const sortedOptionPairs = Object.entries(options || {})
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v}`)
    .join('|');
  const modIds = Array.isArray(modifierOptionIds)
    ? [...modifierOptionIds].map(Number).sort((a, b) => a - b).join(',')
    : '';
  const cleanNote = (note || '').trim().toLowerCase();
  return `${productId}_[${sortedOptionPairs}]_[${modIds}]_${cleanNote}`;
};

export function CartProvider({ children }) {
  const { settings } = useSettings();

  // Load saved cart from localStorage if exists (mỗi item gồm 3 trường: id, quantity, options)
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('ordeno_cart');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed.map((item) => {
        const itemOptions = item.options || {};
        const modIds = itemOptions.modifier_option_ids || itemOptions.modifierOptionIds || [];
        const itemNote = itemOptions.note || item.note || '';
        const cartItemId = item.cartItemId || generateCartItemKey(item.id, itemOptions, itemNote, modIds);
        return {
          id: item.id,
          name: item.name || itemOptions.product_name,
          price: item.price !== undefined ? item.price : (itemOptions.unit_price || 0),
          image_url: item.image_url || itemOptions.image_url,
          quantity: item.quantity,
          options: itemOptions,
          note: itemNote,
          modifierOptionIds: modIds,
          cartItemId,
        };
      });
    } catch {
      return [];
    }
  });

  const [deliveryAddress, setDeliveryAddress] = useState(() => {
    try {
      return localStorage.getItem('ordeno_address') || '';
    } catch {
      return '';
    }
  });

  const [deliveryMode, setDeliveryMode] = useState('delivery'); // 'delivery' or 'pickup'
  const [activeVoucher, setActiveVoucher] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [availableVouchers, setAvailableVouchers] = useState([]);

  // Live calculation from Backend
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationResult, setCalculationResult] = useState(null);
  const [cartWarnings, setCartWarnings] = useState([]);
  const [stuartShippingFee, setStuartShippingFee] = useState(null);
  const [deliveryCoords, setDeliveryCoords] = useState(null);

  // Load live vouchers from Backend
  const refreshVouchers = useCallback(async () => {
    try {
      const data = await getVouchers();
      if (Array.isArray(data)) {
        const normalized = data.map((v) => ({
          ...v,
          code: v.code,
          title: v.title,
          description: v.description,
          discountType: (v.discount_type || v.discountType || 'FIXED').toLowerCase(),
          discountValue: v.discount_value !== undefined ? v.discount_value : v.discountValue,
          discountPercent: v.discount_value !== undefined ? v.discount_value : v.discountPercent,
          minOrder: v.min_order_amount !== undefined ? v.min_order_amount : (v.minOrder || 0),
          maxDiscount: v.max_discount_amount !== undefined ? v.max_discount_amount : v.maxDiscount,
          badge: v.discount_type === 'PERCENT'
            ? `-${v.discount_value}%`
            : `-${Math.round((v.discount_value || 0) / 1000)}K`,
          expiry: v.end_date ? `Ważny do: ${v.end_date}` : 'Ważny: Odświeżany codziennie',
        }));
        setAvailableVouchers(normalized);
      }
    } catch (err) {
      console.warn('Could not fetch active vouchers from backend:', err);
    }
  }, []);

  // Orders history
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('ordeno_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Sync cart to localStorage: Lưu 3 thông tin gồm id sản phẩm, số lượng, các options của sản phẩm đó
  useEffect(() => {
    const minimalCart = cart.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      options: {
        ...item.options,
        product_name: item.name,
        unit_price: item.price,
        image_url: item.image_url,
      },
    }));
    localStorage.setItem('ordeno_cart', JSON.stringify(minimalCart));
  }, [cart]);

  // Sync address
  useEffect(() => {
    localStorage.setItem('ordeno_address', deliveryAddress);
  }, [deliveryAddress]);

  // Sync orders
  useEffect(() => {
    localStorage.setItem('ordeno_orders', JSON.stringify(orders));
  }, [orders]);

  const addToCart = (product, quantity = 1, options = {}, note = '', modifierOptionIds = []) => {
    const itemModifierIds = modifierOptionIds.length > 0
      ? modifierOptionIds
      : (product.modifierOptionIds || options.modifier_option_ids || options.modifierOptionIds || []);

    const combinedOptions = {
      ...options,
      ...(itemModifierIds.length > 0 ? { modifier_option_ids: itemModifierIds } : {}),
      ...(note ? { note } : {}),
    };

    const cartItemId = generateCartItemKey(product.id, combinedOptions, note, itemModifierIds);

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) => (item.cartItemId || item.id) === cartItemId
      );

      if (existingIndex > -1) {
        const newCart = [...prevCart];
        newCart[existingIndex] = {
          ...newCart[existingIndex],
          quantity: newCart[existingIndex].quantity + quantity,
          name: product.name ?? newCart[existingIndex].name,
          price: product.price ?? newCart[existingIndex].price,
          image_url: product.image_url || product.image || newCart[existingIndex].image_url,
          options: combinedOptions,
          modifierOptionIds: itemModifierIds,
          note: note || newCart[existingIndex].note || '',
        };
        return newCart;
      }

      return [
        ...prevCart,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image_url: product.image_url || product.image,
          cartItemId,
          quantity,
          options: combinedOptions,
          modifierOptionIds: itemModifierIds,
          note,
        },
      ];
    });
  };

  const cartCount = useMemo(() => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  }, [cart]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  }, [cart]);

  // Hiện tại chưa cần apply setting fee vào tính toán tiền của cart
  const effectiveDeliveryFee = 0;
  const effectiveFreeShipThreshold = 0;
  const initialDeliveryFee = 0;
  const isFreeShipByThreshold = true;

  const { deliveryFee, discountAmount } = useMemo(() => {
    const fee = deliveryMode === 'delivery' && stuartShippingFee !== null
      ? Math.max(0, Number(stuartShippingFee) || 0)
      : 0;
    let discount = 0;

    if (activeVoucher) {
      if (activeVoucher.code === 'FREESHIP') {
        discount += 0;
      } else if (activeVoucher.discountType === 'fixed') {
        discount += activeVoucher.discountValue || 0;
      } else if (activeVoucher.discountType === 'percent') {
        const pctDiscount = (cartSubtotal * activeVoucher.discountPercent) / 100;
        discount += Math.min(pctDiscount, activeVoucher.maxDiscount || Infinity);
      }
    }

    return { deliveryFee: fee, discountAmount: discount };
  }, [cartSubtotal, activeVoucher, deliveryMode, stuartShippingFee]);

  const cartTotal = Math.max(0, cartSubtotal + deliveryFee - discountAmount);

  // Recalculate Cart API function
  const recalculateCart = useCallback(async (customCart = null, customVoucher = undefined, customMode = null) => {
    const currentCart = customCart !== null ? customCart : cart;
    const currentVoucher = customVoucher !== undefined ? customVoucher : activeVoucher;
    const currentMode = customMode !== null ? customMode : deliveryMode;

    if (!currentCart || currentCart.length === 0) {
      setCalculationResult(null);
      setCartWarnings([]);
      return null;
    }

    try {
      setIsCalculating(true);
      const payload = {
        items: currentCart.map((item) => ({
          id: item.id,
          cart_item_id: item.cartItemId || String(item.id),
          quantity: item.quantity,
          modifier_option_ids: item.modifierOptionIds || item.options?.modifier_option_ids || [],
          options: item.options || {},
          note: item.note || item.options?.note || '',
        })),
        voucher_code: currentVoucher?.code || null,
        delivery_mode: currentMode,
      };

      const result = await calculateCartApi(payload);
      if (result) {
        setCalculationResult(result);
        setCartWarnings(Array.isArray(result.warnings) ? result.warnings : []);

        // Nếu mã voucher không còn hợp lệ ở Backend (ví dụ sau khi remove sản phẩm, tổng tiền không đủ minOrder)
        if (!result.applied_voucher && currentVoucher) {
          setActiveVoucher(null);
        }

        // Cập nhật lại thông tin & đơn giá thật từ BE vào cart state nếu có thay đổi
        if (Array.isArray(result.items)) {
          setCart((prevCart) =>
            prevCart.map((cItem) => {
              const matched = result.items.find(
                (rItem) => (rItem.cart_item_id && rItem.cart_item_id === cItem.cartItemId) || rItem.id === cItem.id
              );
              if (matched) {
                return {
                  ...cItem,
                  name: matched.product_name || cItem.name,
                  image_url: matched.image_url || cItem.image_url,
                  price: matched.unit_price,
                  original_price: matched.original_price,
                  is_available: matched.is_available,
                  is_invalid: Boolean(matched.is_invalid || matched.is_available === false),
                  applied_modifiers: matched.applied_modifiers,
                };
              }
              return cItem;
            })
          );
        }
      }
      return result;
    } catch (err) {
      console.warn('Could not recalculate cart from backend:', err);
    } finally {
      setIsCalculating(false);
    }
  }, [cart, activeVoucher, deliveryMode]);

  // Remove sản phẩm khỏi cart (chỉ tính lại tại server nếu đang áp dụng voucher)
  const removeFromCart = (targetKey) => {
    setCart((prevCart) => {
      const nextCart = prevCart.filter((item) => (item.cartItemId || item.id) !== targetKey);
      if (nextCart.length === 0) {
        setCalculationResult(null);
        setCartWarnings([]);
        setActiveVoucher(null);
      } else if (activeVoucher) {
        recalculateCart(nextCart, activeVoucher, deliveryMode);
      }
      return nextCart;
    });
  };

  // Cập nhật số lượng (chỉ tính lại tại server nếu đang áp dụng voucher)
  const updateQuantity = (targetKey, delta) => {
    setCart((prevCart) => {
      const nextCart = prevCart
        .map((item) => {
          const itemKey = item.cartItemId || item.id;
          if (itemKey === targetKey) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean);

      if (nextCart.length === 0) {
        setCalculationResult(null);
        setCartWarnings([]);
        setActiveVoucher(null);
      } else if (activeVoucher) {
        recalculateCart(nextCart, activeVoucher, deliveryMode);
      }
      return nextCart;
    });
  };

  const clearCart = () => {
    setCart([]);
    setActiveVoucher(null);
    setCalculationResult(null);
    setCartWarnings([]);
    setStuartShippingFee(null);
    setDeliveryCoords(null);
  };

  const displaySubtotal = calculationResult?.cart_subtotal !== undefined
    ? calculationResult.cart_subtotal
    : cartSubtotal;

  const displayDeliveryFee = deliveryMode === 'delivery' && stuartShippingFee !== null
    ? deliveryFee
    : (calculationResult?.delivery_fee !== undefined ? calculationResult.delivery_fee : deliveryFee);

  const displayDiscountAmount = calculationResult?.discount_amount !== undefined
    ? calculationResult.discount_amount
    : discountAmount;

  const displayTotal = Math.max(0, displaySubtotal + displayDeliveryFee - displayDiscountAmount);

  const displayFreeShipThreshold = calculationResult?.free_ship_threshold !== undefined
    ? calculationResult.free_ship_threshold
    : effectiveFreeShipThreshold;

  const applyVoucher = async (voucherOrCode) => {
    const rawCode = typeof voucherOrCode === 'string' ? voucherOrCode : voucherOrCode?.code;
    const code = (rawCode || '').trim().toUpperCase();
    if (!code) {
      return { success: false, message: 'Wpisz kod kuponu.' };
    }

    const localFound = availableVouchers.find((v) => v.code.toUpperCase() === code);
    const voucherPayload = localFound || { code };

    // Chỉ khi nhập promo code mới gọi API tính toán lại dữ liệu trong giỏ
    const result = await recalculateCart(cart, voucherPayload, deliveryMode);

    if (!result) {
      return { success: false, message: 'Nie można połączyć się z serwerem, aby przeliczyć koszyk.' };
    }

    // Kiểm tra xem Backend có trả về cảnh báo đối với mã voucher này không
    const voucherWarning = result.warnings?.find(
      (w) => w.toLowerCase().includes('voucher') || w.toUpperCase().includes(code)
    );

    if (voucherWarning) {
      setActiveVoucher(null);
      setCartWarnings((prev) => prev.filter((w) => w !== voucherWarning));
      return { success: false, message: voucherWarning };
    }

    if (result.applied_voucher) {
      const activeObj = {
        ...(localFound || {}),
        code: result.applied_voucher.code,
        title: result.applied_voucher.title || localFound?.title || code,
        discountAmount: result.applied_voucher.discount_amount,
        discountType: (result.applied_voucher.discount_type || 'FIXED').toLowerCase(),
      };
      setActiveVoucher(activeObj);
      return {
        success: true,
        message: `Zastosowano kupon ${result.applied_voucher.code}! Oszczędzasz ${new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2 }).format(Number(result.applied_voucher.discount_amount || 0))} PLN`,
      };
    }

    setActiveVoucher(null);
    return { success: false, message: 'Nieprawidłowy kod kuponu lub zamówienie nie spełnia warunków promocji.' };
  };

  const removeVoucher = () => {
    setActiveVoucher(null);
    setCalculationResult(null);
    setCartWarnings([]);
  };

  const placeOrder = async (customerData) => {
    // Khi order mới check sản phẩm available hoặc is_deleted thông qua API Backend
    const isPickup = deliveryMode === 'pickup';
    const orderPayload = {
      customer_name: customerData.customer_name || customerData.fullname || customerData.name,
      fullname: customerData.customer_name || customerData.fullname || customerData.name,
      customer_phone: customerData.customer_phone || customerData.phone_number || customerData.phoneNumber || customerData.phone,
      phone: customerData.customer_phone || customerData.phone_number || customerData.phoneNumber || customerData.phone,
      delivery_method: deliveryMode || 'delivery',
      delivery_mode: deliveryMode || 'delivery',
      ...(isPickup
        ? {}
        : {
            delivery_address: customerData.address || deliveryAddress,
            delivery_lat: customerData.delivery_lat ?? deliveryCoords?.lat ?? null,
            delivery_long: customerData.delivery_long ?? deliveryCoords?.long ?? null,
          }),
      note: customerData.driverNote || '',
      payment_method: customerData.paymentMethodCode || 'PAYU',
      items: cart.map((item) => ({
        id: item.id,
        product_id: item.id,
        product_name: item.name,
        unit_price: Number(item.price) || 0,
        quantity: item.quantity,
        modifier_option_ids: item.modifierOptionIds || item.options?.modifier_option_ids || [],
        options: item.options || {},
        selected_modifiers_text: Array.isArray(item.options?.selectedOptionNames)
          ? item.options.selectedOptionNames.join(', ')
          : '',
      })),
      voucher_code: activeVoucher ? activeVoucher.code : null,
    };

    const res = await createDeliveryOrderApi(orderPayload);
    const createdData = res?.data ?? res;

    if (!createdData || (!createdData.order_code && !createdData.order_id)) {
      throw new Error('Nie udało się utworzyć zamówienia. Nieprawidłowa odpowiedź serwera.');
    }

    const redirectUri = createdData.redirect_uri;

    const newOrder = {
      id: createdData.order_code,
      order_id: createdData.order_id,
      order_code: createdData.order_code,
      redirect_uri: redirectUri,
      payu_order_id: createdData.payu_order_id,
      createdAt: createdData.created_at,
      items: createdData.items,
      subtotal: createdData.subtotal,
      deliveryFee: createdData.shipping_fee,
      discountAmount: createdData.discount_amount,
      total: createdData.total_amount,
      voucher: createdData.voucher_code,
      deliveryMode: createdData.delivery_method,
      deliveryAddress: createdData.delivery_address,
      customer: customerData,
    };

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    return newOrder;
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartSubtotal: displaySubtotal,
        deliveryFee: displayDeliveryFee,
        discountAmount: displayDiscountAmount,
        cartTotal: displayTotal,
        effectiveDeliveryFee,
        effectiveFreeShipThreshold: displayFreeShipThreshold,
        activeVoucher,
        availableVouchers,
        refreshVouchers,
        applyVoucher,
        removeVoucher,
        deliveryAddress,
        setDeliveryAddress,
        deliveryCoords,
        setDeliveryCoords,
        setStuartShippingFee,
        deliveryMode,
        setDeliveryMode,
        isCartOpen,
        setIsCartOpen,
        isAddressModalOpen,
        setIsAddressModalOpen,
        orders,
        placeOrder,
        isCalculating,
        calculationResult,
        cartWarnings,
        recalculateCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
