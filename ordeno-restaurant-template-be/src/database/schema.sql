-- Bật Foreign Keys
PRAGMA foreign_keys = ON;

-- 1. Bảng Danh Mục Món Ăn (Categories)
CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    image_url TEXT,
    display_order INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    is_deleted INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Bảng Món Ăn & Thức Uống (Products)
CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    price INTEGER NOT NULL,
    original_price INTEGER,
    image_url TEXT,
    is_combo INTEGER DEFAULT 0,    -- 1: Là combo phần ăn
    is_featured INTEGER DEFAULT 0, -- 1: Món bán chạy / Món nổi bật
    is_available INTEGER DEFAULT 1,
    is_deleted INTEGER DEFAULT 0,  -- 0: Đang hoạt động, 1: Đã xóa mềm (Soft delete)
    prep_time_minutes INTEGER DEFAULT 15,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- 3. Bảng Nhóm Tùy Chọn (Modifier Groups: Vị gà, Size nước, Topping, Sốt...)
CREATE TABLE IF NOT EXISTS modifier_groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    min_selection INTEGER DEFAULT 0,
    max_selection INTEGER DEFAULT 1,
    is_required INTEGER DEFAULT 0,
    is_deleted INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 4. Bảng Các Lựa Chọn Chi Tiết Trong Nhóm (Modifier Options)
CREATE TABLE IF NOT EXISTS modifier_options (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    price_modifier INTEGER DEFAULT 0, -- Giá cộng thêm (VD: +10.000đ khi đổi size lớn)
    is_default INTEGER DEFAULT 0,
    is_available INTEGER DEFAULT 1,
    is_deleted INTEGER DEFAULT 0,
    FOREIGN KEY (group_id) REFERENCES modifier_groups(id)
);

-- 5. Bảng Liên Kết Sản Phẩm - Nhóm Tùy Chọn (Product Modifier Groups)
CREATE TABLE IF NOT EXISTS product_modifier_groups (
    product_id INTEGER NOT NULL,
    group_id INTEGER NOT NULL,
    PRIMARY KEY (product_id, group_id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (group_id) REFERENCES modifier_groups(id)
);

-- 6. Bảng Thành Phần Trong Combo (Combo Items)
CREATE TABLE IF NOT EXISTS combo_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    combo_product_id INTEGER NOT NULL,
    item_name TEXT NOT NULL,
    quantity INTEGER DEFAULT 1,
    FOREIGN KEY (combo_product_id) REFERENCES products(id)
);

-- 7. Bảng Chi Nhánh Cửa Hàng (Stores - phục vụ ship & bán kính giao hàng)
CREATE TABLE IF NOT EXISTS stores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    ward TEXT,
    district TEXT NOT NULL,
    city TEXT NOT NULL,
    opening_time TEXT DEFAULT '09:00',
    closing_time TEXT DEFAULT '22:00',
    is_active INTEGER DEFAULT 1,
    is_deleted INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 8. Bảng Mã Giảm Giá / Khuyến Mãi (Vouchers)
CREATE TABLE IF NOT EXISTS vouchers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    discount_type TEXT CHECK (discount_type IN ('PERCENT', 'FIXED')) NOT NULL,
    discount_value INTEGER NOT NULL,
    min_order_amount INTEGER DEFAULT 0,
    max_discount_amount INTEGER,
    start_date DATETIME,
    end_date DATETIME,
    usage_limit INTEGER DEFAULT 1000,
    used_count INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    is_deleted INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 9. Bảng Đơn Hàng Giao Tận Nơi (Orders)
CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_code TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    delivery_method TEXT DEFAULT 'delivery', -- 'delivery', 'pickup'
    transport_type TEXT DEFAULT 'bike', -- 'bike', 'motorbike', 'cargobike', 'car'
    delivery_address TEXT,
    delivery_lat REAL,
    delivery_long REAL,
    note TEXT,
    payment_method TEXT DEFAULT 'PAYU', -- 'PAYU'
    payment_status TEXT DEFAULT 'PENDING', -- 'PENDING', 'PAID', 'FAILED'
    order_status TEXT DEFAULT 'PENDING', -- 'PENDING', 'FAILED', 'CONFIRM', 'COMPLETED'
    subtotal INTEGER NOT NULL,
    shipping_fee INTEGER DEFAULT 0,
    discount_amount INTEGER DEFAULT 0,
    total_amount INTEGER NOT NULL,
    voucher_code TEXT,
    payu_order_id TEXT,
    stuart_job_id TEXT,
    stuart_delivery_id TEXT,
    stuart_status TEXT,
    stuart_tracking_url TEXT,
    courier_name TEXT,
    courier_phone TEXT,
    is_deleted INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 10. Bảng Chi Tiết Món Trong Đơn Hàng (Order Items)
CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER,
    product_name TEXT NOT NULL,
    unit_price INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    total_price INTEGER NOT NULL,
    selected_modifiers_text TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
);

-- 11. Bảng Tài Khoản Người Dùng / Quản Trị Viên (Accounts)
CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT,
    avatar_url TEXT,
    role TEXT CHECK (role IN ('ADMIN', 'SUPER_ADMIN')) DEFAULT 'ADMIN',
    is_active INTEGER DEFAULT 1,
    last_login DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 12. Bảng Cấu Hình Hệ Thống (Settings dạng Key-Value)
CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT UNIQUE NOT NULL,
    value TEXT,
    group_name TEXT DEFAULT 'general',
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes tối ưu truy vấn
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_featured ON products(is_featured);
CREATE INDEX IF NOT EXISTS idx_products_is_deleted ON products(is_deleted);
CREATE INDEX IF NOT EXISTS idx_categories_is_deleted ON categories(is_deleted);
CREATE INDEX IF NOT EXISTS idx_orders_code ON orders(order_code);
CREATE INDEX IF NOT EXISTS idx_orders_payu_order_id ON orders(payu_order_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(order_status);
CREATE INDEX IF NOT EXISTS idx_orders_customer_phone ON orders(customer_phone);
CREATE INDEX IF NOT EXISTS idx_accounts_username ON accounts(username);
CREATE INDEX IF NOT EXISTS idx_accounts_email ON accounts(email);
CREATE UNIQUE INDEX IF NOT EXISTS idx_settings_key ON settings(key);
CREATE INDEX IF NOT EXISTS idx_settings_group ON settings(group_name);
