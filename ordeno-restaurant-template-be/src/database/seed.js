const crypto = require('crypto');
const db = require('../config/db');
const { USER_ROLE, VOUCHER_DISCOUNT_TYPE, ACTIVE_STATUS } = require('../constants/enums');

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function seedDatabase() {
  const execute = db.transaction(() => {
    // Xóa dữ liệu cũ theo thứ tự quan hệ khóa ngoại
    db.prepare('DELETE FROM order_items').run();
    db.prepare('DELETE FROM orders').run();
    db.prepare('DELETE FROM combo_items').run();
    db.prepare('DELETE FROM product_modifier_groups').run();
    db.prepare('DELETE FROM modifier_options').run();
    db.prepare('DELETE FROM modifier_groups').run();
    db.prepare('DELETE FROM products').run();
    db.prepare('DELETE FROM categories').run();
    db.prepare('DELETE FROM vouchers').run();
    db.prepare('DELETE FROM stores').run();
    db.prepare('DELETE FROM accounts').run();

    // Reset sqlite sequence
    db.prepare("DELETE FROM sqlite_sequence WHERE name IN ('categories', 'products', 'modifier_groups', 'modifier_options', 'combo_items', 'stores', 'vouchers', 'orders', 'order_items', 'accounts')").run();

    // 1. Seed Categories
    const insertCategory = db.prepare(`
      INSERT INTO categories (id, name, slug, description, image_url, display_order, is_deleted)
      VALUES (?, ?, ?, ?, ?, ?, 0)
    `);

    const categories = [
      {
        id: 1,
        name: 'Combo Ưu Đãi',
        slug: 'combo-uu-dai',
        description: 'Tiết kiệm lên đến 30% với các combo gà giòn, burger, mì Ý và nước ngọt',
        image_url: 'https://images.unsplash.com/photo-1513639776629-7b61b0ac49cb?w=600&auto=format&fit=crop&q=80',
        display_order: 1
      },
      {
        id: 2,
        name: 'Gà Rán Giòn Rụm',
        slug: 'ga-ran-gion-rum',
        description: 'Từng miếng gà tươi chiên vàng giòn rụm bên ngoài, mọng nước bên trong',
        image_url: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop&q=80',
        display_order: 2
      },
      {
        id: 3,
        name: 'Burger & Cơm Gà',
        slug: 'burger-com-ga',
        description: 'Burger tôm, burger bò phô mai và các món cơm gà sốt đậm vị chuẩn bữa ăn no',
        image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
        display_order: 3
      },
      {
        id: 4,
        name: 'Mì Ý & Món Ăn Kèm',
        slug: 'mi-y-mon-an-kem',
        description: 'Mì Ý sốt bò bằm cà chua kiểu Jollibee, khoai tây lắc phô mai, nugget gà',
        image_url: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281699?w=600&auto=format&fit=crop&q=80',
        display_order: 4
      },
      {
        id: 5,
        name: 'Nước Ngọt & Tráng Miệng',
        slug: 'nuoc-ngot-trang-mieng',
        description: 'Pepsi mát lạnh, trà đào thanh mát, milo sảng khoái và kem sundae, bánh pie táo',
        image_url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&auto=format&fit=crop&q=80',
        display_order: 5
      }
    ];

    for (const c of categories) {
      insertCategory.run(c.id, c.name, c.slug, c.description, c.image_url, c.display_order);
    }

    // 2. Seed Modifier Groups
    const insertGroup = db.prepare(`
      INSERT INTO modifier_groups (id, name, description, min_selection, max_selection, is_required, is_deleted)
      VALUES (?, ?, ?, ?, ?, ?, 0)
    `);

    const modifierGroups = [
      { id: 1, name: 'Chọn vị gà rán', description: 'Chọn độ cay hoặc lớp sốt phủ', min_selection: 1, max_selection: 1, is_required: 1 },
      { id: 2, name: 'Chọn nước giải khát', description: 'Đổi sang nước ngọt hoặc trà yêu thích', min_selection: 1, max_selection: 1, is_required: 1 },
      { id: 3, name: 'Nâng cấp khoai tây chiên', description: 'Up-size hoặc đổi khoai tây lắc phô mai', min_selection: 0, max_selection: 1, is_required: 0 },
      { id: 4, name: 'Thêm sốt chấm đặc biệt', description: 'Sốt chấm ăn kèm món gà và khoai', min_selection: 0, max_selection: 3, is_required: 0 }
    ];

    for (const g of modifierGroups) {
      insertGroup.run(g.id, g.name, g.description, g.min_selection, g.max_selection, g.is_required);
    }

    // 3. Seed Modifier Options
    const insertOption = db.prepare(`
      INSERT INTO modifier_options (id, group_id, name, price_modifier, is_default, is_available, is_deleted)
      VALUES (?, ?, ?, ?, ?, ?, 0)
    `);

    const modifierOptions = [
      // Nhóm 1: Vị gà rán
      { id: 1, group_id: 1, name: 'Gà Giòn Cay (Hot & Crispy)', price_modifier: 0, is_default: 1, is_available: 1 },
      { id: 2, group_id: 1, name: 'Gà Giòn Không Cay (Original)', price_modifier: 0, is_default: 0, is_available: 1 },
      { id: 3, group_id: 1, name: 'Phủ Sốt Cay Ngọt Hàn Quốc (+10.000đ)', price_modifier: 4, is_default: 0, is_available: 1 },
      { id: 4, group_id: 1, name: 'Lắc Bột Phô Mai Tuyết (+12.000đ)', price_modifier: 4, is_default: 0, is_available: 1 },

      // Nhóm 2: Nước uống
      { id: 5, group_id: 2, name: 'Pepsi Vừa', price_modifier: 0, is_default: 1, is_available: 1 },
      { id: 6, group_id: 2, name: '7Up Vừa', price_modifier: 0, is_default: 0, is_available: 1 },
      { id: 7, group_id: 2, name: 'Mirinda Kem Soda Vừa', price_modifier: 0, is_default: 0, is_available: 1 },
      { id: 8, group_id: 2, name: 'Up-size Pepsi Lớn (+6.000đ)', price_modifier: 2, is_default: 0, is_available: 1 },
      { id: 9, group_id: 2, name: 'Đổi sang Trà Đào Hạt Chia (+12.000đ)', price_modifier: 4, is_default: 0, is_available: 1 },
      { id: 10, group_id: 2, name: 'Đổi sang Milo Mầm Đá (+12.000đ)', price_modifier: 4, is_default: 0, is_available: 1 },

      // Nhóm 3: Nâng cấp khoai tây
      { id: 11, group_id: 3, name: 'Khoai tây chiên Vừa (Mặc định)', price_modifier: 0, is_default: 1, is_available: 1 },
      { id: 12, group_id: 3, name: 'Nâng cấp Khoai tây chiên Lớn (+10.000đ)', price_modifier: 4, is_default: 0, is_available: 1 },
      { id: 13, group_id: 3, name: 'Đổi Khoai Lắc Phô Mai Béo (+15.000đ)', price_modifier: 5, is_default: 0, is_available: 1 },
      { id: 14, group_id: 3, name: 'Đổi Khoai Lắc Rong Biển Giòn (+15.000đ)', price_modifier: 5, is_default: 0, is_available: 1 },

      // Nhóm 4: Sốt chấm
      { id: 15, group_id: 4, name: 'Thêm Tương Ớt Đặc Biệt (Miễn phí)', price_modifier: 0, is_default: 0, is_available: 1 },
      { id: 16, group_id: 4, name: 'Thêm Tương Cà Chua (Miễn phí)', price_modifier: 0, is_default: 0, is_available: 1 },
      { id: 17, group_id: 4, name: 'Chén Xốt Phô Mai Nóng Chảy (+9.000đ)', price_modifier: 3, is_default: 0, is_available: 1 },
      { id: 18, group_id: 4, name: 'Chén Xốt Mù Tạt Mật Ong (+9.000đ)', price_modifier: 3, is_default: 0, is_available: 1 }
    ];

    for (const opt of modifierOptions) {
      insertOption.run(opt.id, opt.group_id, opt.name, opt.price_modifier, opt.is_default, opt.is_available);
    }

    // 4. Seed Products (loại bỏ spicy_level, thêm is_deleted = 0)
    const insertProduct = db.prepare(`
      INSERT INTO products (
        id, category_id, name, slug, description, price, original_price,
        image_url, is_combo, is_featured, is_available, is_deleted, prep_time_minutes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const products = [
      // 1. Combo Ưu Đãi
      {
        id: 1,
        category_id: 1,
        name: 'Combo Gà Giòn 1 Người',
        slug: 'combo-ga-gion-1-nguoi',
        description: '1 Miếng Gà Giòn Cay hoặc Không Cay + 1 Khoai tây chiên vừa + 1 Ly Pepsi mát lạnh',
        price: 28,
        original_price: 34,
        image_url: 'https://images.unsplash.com/photo-1513639776629-7b61b0ac49cb?w=600&auto=format&fit=crop&q=80',
        is_combo: 1,
        is_featured: 1,
        is_available: 1,
        prep_time_minutes: 15
      },
      {
        id: 2,
        category_id: 1,
        name: 'Combo Cặp Đôi Hẹn Hò',
        slug: 'combo-cap-doi-hen-ho',
        description: '2 Miếng Gà Giòn Rụm + 1 Burger Tôm Giòn + 1 Mì Ý Sốt Bò Bằm + 2 Ly Pepsi',
        price: 57,
        original_price: 70,
        image_url: 'https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=600&auto=format&fit=crop&q=80',
        is_combo: 1,
        is_featured: 1,
        is_available: 1,
        prep_time_minutes: 18
      },
      {
        id: 3,
        category_id: 1,
        name: 'Combo Tiệc Gà Nhóm 3-4 Người',
        slug: 'combo-tiec-ga-nhom-3-4-nguoi',
        description: '4 Miếng Gà Giòn + 1 Hộp Gà Popcorn lắc phô mai + 1 Khoai tây lớn + 3 Ly Pepsi',
        price: 89,
        original_price: 111,
        image_url: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?w=600&auto=format&fit=crop&q=80',
        is_combo: 1,
        is_featured: 1,
        is_available: 1,
        prep_time_minutes: 20
      },
      {
        id: 4,
        category_id: 1,
        name: 'Combo Đại Tiệc Gia Đình',
        slug: 'combo-dai-tiec-gia-dinh',
        description: '6 Miếng Gà Giòn Tươi + 2 Mì Ý Bò Bằm + 1 Burger Gà + 6 Nugget + 4 Ly Pepsi',
        price: 139,
        original_price: 171,
        image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&auto=format&fit=crop&q=80',
        is_combo: 1,
        is_featured: 1,
        is_available: 1,
        prep_time_minutes: 25
      },

      // 2. Gà Rán Giòn Rụm
      {
        id: 5,
        category_id: 2,
        name: '1 Miếng Gà Giòn Cay',
        slug: '1-mieng-ga-gion-cay',
        description: 'Miếng gà tươi ướp gia vị cay nồng đặc trưng, chiên giòn tan vàng ươm',
        price: 13,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 1,
        is_available: 1,
        prep_time_minutes: 10
      },
      {
        id: 6,
        category_id: 2,
        name: '1 Miếng Gà Giòn Không Cay',
        slug: '1-mieng-ga-gion-khong-cay',
        description: 'Hương vị truyền thống thơm béo, vỏ ngoài giòn rụm, thịt bên trong mềm ngọt',
        price: 13,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 0,
        is_available: 1,
        prep_time_minutes: 10
      },
      {
        id: 7,
        category_id: 2,
        name: 'Phần 2 Miếng Gà Giòn',
        slug: 'phan-2-mieng-ga-gion',
        description: 'Tùy chọn kết hợp vị cay và không cay theo sở thích của bạn',
        price: 25,
        original_price: 26,
        image_url: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 1,
        is_available: 1,
        prep_time_minutes: 12
      },
      {
        id: 8,
        category_id: 2,
        name: 'Gà Rán Sốt Cay Ngọt Seoul (2 Miếng)',
        slug: 'ga-ran-sot-cay-ngot-seoul-2-mieng',
        description: 'Gà rán đẫm nước sốt cay ngọt Hàn Quốc óng ánh, phủ mè rang thơm lừng',
        price: 28,
        original_price: 32,
        image_url: 'https://images.unsplash.com/photo-1569058242567-93de6f36f8e6?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 1,
        is_available: 1,
        prep_time_minutes: 15
      },
      {
        id: 9,
        category_id: 2,
        name: 'Gà Rán Lắc Phô Mai Tuyết (2 Miếng)',
        slug: 'ga-ran-lac-pho-mai-tuyet-2-mieng',
        description: 'Lớp bột phô mai béo mặn thơm ngát phủ đầy trên từng miếng gà nóng giòn',
        price: 28,
        original_price: 32,
        image_url: 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 1,
        is_available: 1,
        prep_time_minutes: 15
      },
      {
        id: 10,
        category_id: 2,
        name: 'Gà Popcorn Chiên Giòn Cỡ Lớn',
        slug: 'ga-popcorn-chien-gion-co-lon',
        description: 'Thịt phi lê gà viên cắn vừa miệng, giòn rụm bên ngoài mọng nước bên trong',
        price: 18,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 0,
        is_available: 1,
        prep_time_minutes: 10
      },

      // 3. Burger & Cơm Gà
      {
        id: 11,
        category_id: 3,
        name: 'Burger Gà Giòn Cay',
        slug: 'burger-ga-gion-cay',
        description: 'Phi lê gà chiên cay giòn kẹp rau xà lách tươi, cà chua và xốt mayonnaise béo ngậy',
        price: 18,
        original_price: 20,
        image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 1,
        is_available: 1,
        prep_time_minutes: 12
      },
      {
        id: 12,
        category_id: 3,
        name: 'Burger Tôm Giòn Sốt Tartar',
        slug: 'burger-tom-gion-sot-tartar',
        description: 'Miếng chả tôm ngọt thịt chiên xù rụm kết hợp sốt Tartar chua thanh lạ miệng',
        price: 20,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 1,
        is_available: 1,
        prep_time_minutes: 12
      },
      {
        id: 13,
        category_id: 3,
        name: 'Cơm Gà Giòn Xốt Cay Ngọt',
        slug: 'com-ga-gion-xot-cay-ngot',
        description: '1 Miếng gà giòn ngập sốt ăn kèm cơm trắng thơm dẻo, xà lách và canh súp',
        price: 18,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 1,
        is_available: 1,
        prep_time_minutes: 15
      },
      {
        id: 14,
        category_id: 3,
        name: 'Cơm Gà Giòn Xốt Tiêu Đen',
        slug: 'com-ga-gion-xot-tieu-den',
        description: 'Gà rán phủ xốt tiêu đen cay ấm nồng, hòa quyện tuyệt vời cùng cơm nóng',
        price: 18,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 0,
        is_available: 1,
        prep_time_minutes: 15
      },

      // 4. Mì Ý & Món Ăn Kèm
      {
        id: 15,
        category_id: 4,
        name: 'Mì Ý Sốt Bò Bằm Phô Mai (Chuẩn Vị Jollibee)',
        slug: 'mi-y-sot-bo-bam-pho-mai',
        description: 'Mì Ý dai mềm ngập sốt cà chua thịt bò bằm ngọt dịu kèm xúc xích và phô mai bào',
        price: 16,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281699?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 1,
        is_available: 1,
        prep_time_minutes: 12
      },
      {
        id: 16,
        category_id: 4,
        name: 'Khoai Tây Chiên (Cỡ Vừa)',
        slug: 'khoai-tay-chien-co-vua',
        description: 'Khoai tây cọng vàng ươm, rắc chút muối tinh giòn rụm',
        price: 9,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 0,
        is_available: 1,
        prep_time_minutes: 8
      },
      {
        id: 17,
        category_id: 4,
        name: 'Khoai Tây Lắc Phô Mai Béo Ngậy',
        slug: 'khoai-tay-lac-pho-mai-beo-ngay',
        description: 'Khoai tây vàng giòn lắc đều với bột phô mai thơm nức mũi',
        price: 13,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1576107232684-1279f3908594?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 1,
        is_available: 1,
        prep_time_minutes: 8
      },
      {
        id: 18,
        category_id: 4,
        name: 'Gà Nugget Chiên Giòn (6 Miếng)',
        slug: 'ga-nugget-chien-gion-6-mieng',
        description: 'Thịt gà tươi xay tẩm bột giòn tan, chấm kèm sốt tương cà hoặc tương ớt',
        price: 14,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 0,
        is_available: 1,
        prep_time_minutes: 8
      },
      {
        id: 19,
        category_id: 4,
        name: 'Bắp Cải Trộn Coleslaw',
        slug: 'bap-cai-tron-coleslaw',
        description: 'Bắp cải tươi giòn ngọt trộn sốt mayonnaise thanh mát giải ngấy cực đỉnh',
        price: 7,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 0,
        is_available: 1,
        prep_time_minutes: 5
      },

      // 5. Thức Uống & Tráng Miệng
      {
        id: 20,
        category_id: 5,
        name: 'Pepsi Mát Lạnh (Ly Vừa)',
        slug: 'pepsi-mat-lanh-ly-vua',
        description: 'Giải khát sảng khoái cực đã cùng vị ngọt có ga đặc trưng của Pepsi',
        price: 6,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 0,
        is_available: 1,
        prep_time_minutes: 2
      },
      {
        id: 21,
        category_id: 5,
        name: 'Trà Đào Hạt Chia',
        slug: 'tra-dao-hat-chia',
        description: 'Trà thanh mát quyện vị đào thơm ngọt cùng topping hạt chia bổ dưỡng',
        price: 10,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 1,
        is_available: 1,
        prep_time_minutes: 5
      },
      {
        id: 22,
        category_id: 5,
        name: 'Milo Mầm Đá Khổng Lồ',
        slug: 'milo-mam-da-khong-lo',
        description: 'Sữa lúa mạch Milo đậm đặc thơm béo, phủ lớp bột Milo giòn rụm bên trên',
        price: 10,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 1,
        is_available: 1,
        prep_time_minutes: 5
      },
      {
        id: 23,
        category_id: 5,
        name: 'Kem Sundae Sốt Dâu',
        slug: 'kem-sundae-sot-dau',
        description: 'Kem tươi vani mịn màng rưới sốt dâu tây chua chua ngọt ngọt thơm ngon',
        price: 8,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 0,
        is_available: 1,
        prep_time_minutes: 3
      },
      {
        id: 24,
        category_id: 5,
        name: 'Bánh Pie Táo Nướng Giòn',
        slug: 'banh-pie-tao-nuong-gion',
        description: 'Vỏ bánh nướng nhiều lớp giòn xốp bên ngoài, nhân táo quế thơm lừng ngọt dịu',
        price: 9,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1535920527002-b35e96722eb9?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 1,
        is_available: 1,
        prep_time_minutes: 5
      }
    ];

    for (const p of products) {
      insertProduct.run(
        p.id, p.category_id, p.name, p.slug, p.description, p.price,
        p.original_price, p.image_url, p.is_combo,
        p.is_featured, p.is_available, 0, p.prep_time_minutes
      );
    }

    // 5. Gán Modifier Groups cho Products (Product Modifier Groups)
    const insertProductModifier = db.prepare(`
      INSERT INTO product_modifier_groups (product_id, group_id)
      VALUES (?, ?)
    `);

    // Gán tùy chọn vị gà (group 1) & sốt chấm (group 4) cho các món gà rán
    const friedChickenProductIds = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    for (const pid of friedChickenProductIds) {
      insertProductModifier.run(pid, 1); // Chọn vị gà
      insertProductModifier.run(pid, 4); // Sốt chấm thêm
    }

    // Gán chọn nước giải khát (group 2) & nâng cấp khoai (group 3) cho các Combo
    const comboProductIds = [1, 2, 3, 4];
    for (const cid of comboProductIds) {
      insertProductModifier.run(cid, 2); // Chọn nước ngọt
      insertProductModifier.run(cid, 3); // Nâng cấp khoai tây
    }

    // 6. Seed Combo Items chi tiết
    const insertComboItem = db.prepare(`
      INSERT INTO combo_items (combo_product_id, item_name, quantity)
      VALUES (?, ?, ?)
    `);

    const comboDetails = [
      { combo_id: 1, item: '1 Miếng Gà Giòn Cay / Không Cay', qty: 1 },
      { combo_id: 1, item: '1 Phần Khoai Tây Chiên Vừa', qty: 1 },
      { combo_id: 1, item: '1 Ly Pepsi Vừa', qty: 1 },

      { combo_id: 2, item: '2 Miếng Gà Giòn', qty: 2 },
      { combo_id: 2, item: '1 Burger Tôm Giòn', qty: 1 },
      { combo_id: 2, item: '1 Đĩa Mì Ý Bò Bằm Phô Mai', qty: 1 },
      { combo_id: 2, item: '2 Ly Pepsi Vừa', qty: 2 },

      { combo_id: 3, item: '4 Miếng Gà Giòn Rụm', qty: 4 },
      { combo_id: 3, item: '1 Hộp Gà Popcorn Lắc Phô Mai', qty: 1 },
      { combo_id: 3, item: '1 Hộp Khoai Tây Chiên Lớn', qty: 1 },
      { combo_id: 3, item: '3 Ly Pepsi Vừa', qty: 3 },

      { combo_id: 4, item: '6 Miếng Gà Giòn Tươi', qty: 6 },
      { combo_id: 4, item: '2 Phần Mì Ý Sốt Bò Bằm', qty: 2 },
      { combo_id: 4, item: '1 Burger Gà Giòn Cay', qty: 1 },
      { combo_id: 4, item: '1 Phần Nugget Gà (6 Miếng)', qty: 1 },
      { combo_id: 4, item: '4 Ly Pepsi Vừa', qty: 4 }
    ];

    for (const cd of comboDetails) {
      insertComboItem.run(cd.combo_id, cd.item, cd.qty);
    }

    // 7. Seed Stores (Chi nhánh nhà hàng)
    const insertStore = db.prepare(`
      INSERT INTO stores (id, name, phone, address, ward, district, city, opening_time, closing_time, is_deleted)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
    `);

    const stores = [
      {
        id: 1,
        name: 'Chi Nhánh Nguyễn Huệ - Quận 1',
        phone: '19001234',
        address: '68 Nguyễn Huệ',
        ward: 'Phường Bến Nghé',
        district: 'Quận 1',
        city: 'TP. Hồ Chí Minh',
        opening_time: '08:30',
        closing_time: '22:30'
      },
      {
        id: 2,
        name: 'Chi Nhánh Cộng Hòa - Tân Bình',
        phone: '19001235',
        address: '18 Cộng Hòa',
        ward: 'Phường 4',
        district: 'Quận Tân Bình',
        city: 'TP. Hồ Chí Minh',
        opening_time: '09:00',
        closing_time: '22:00'
      },
      {
        id: 3,
        name: 'Chi Nhánh Võ Văn Ngân - Thủ Đức',
        phone: '19001236',
        address: '150 Võ Văn Ngân',
        ward: 'Phường Linh Chiểu',
        district: 'TP. Thủ Đức',
        city: 'TP. Hồ Chí Minh',
        opening_time: '09:00',
        closing_time: '22:00'
      },
      {
        id: 4,
        name: 'Chi Nhánh Xuân Thủy - Cầu Giấy',
        phone: '19001237',
        address: '165 Xuân Thủy',
        ward: 'Phường Dịch Vọng Hậu',
        district: 'Quận Cầu Giấy',
        city: 'Hà Nội',
        opening_time: '09:00',
        closing_time: '22:00'
      }
    ];

    for (const s of stores) {
      insertStore.run(s.id, s.name, s.phone, s.address, s.ward, s.district, s.city, s.opening_time, s.closing_time);
    }

    // 8. Seed Vouchers (Mã giảm giá cho website ship)
    const insertVoucher = db.prepare(`
      INSERT INTO vouchers (
        id, code, title, description, discount_type, discount_value,
        min_order_amount, max_discount_amount, usage_limit, used_count, is_active, is_deleted
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
    `);

    const vouchers = [
      {
        id: 1,
        code: 'FREESHIP',
        title: 'Miễn Phí Giao Hàng',
        description: 'Freeship tối đa 25.000đ cho đơn hàng từ 120.000đ',
        discount_type: VOUCHER_DISCOUNT_TYPE.FIXED,
        discount_value: 9,
        min_order_amount: 43,
        max_discount_amount: 9,
        usage_limit: 1000,
        used_count: 34,
        is_active: ACTIVE_STATUS.ACTIVE
      },
      {
        id: 2,
        code: 'GAHOT30',
        title: 'Giảm 30.000đ Món Gà',
        description: 'Giảm ngay 30.000đ cho đơn hàng tiệc gà từ 180.000đ',
        discount_type: VOUCHER_DISCOUNT_TYPE.FIXED,
        discount_value: 11,
        min_order_amount: 64,
        max_discount_amount: 11,
        usage_limit: 500,
        used_count: 58,
        is_active: ACTIVE_STATUS.ACTIVE
      },
      {
        id: 3,
        code: 'WELCOME15',
        title: 'Khách Hàng Mới -15%',
        description: 'Giảm 15% tối đa 40.000đ cho đơn hàng đầu tiên',
        discount_type: VOUCHER_DISCOUNT_TYPE.PERCENT,
        discount_value: 15,
        min_order_amount: 29,
        max_discount_amount: 14,
        usage_limit: 2000,
        used_count: 120,
        is_active: ACTIVE_STATUS.ACTIVE
      }
    ];

    for (const v of vouchers) {
      insertVoucher.run(
        v.id, v.code, v.title, v.description, v.discount_type,
        v.discount_value, v.min_order_amount, v.max_discount_amount,
        v.usage_limit, v.used_count, v.is_active
      );
    }

    // 11. Seed Accounts (Quản trị viên)
    const insertAccount = db.prepare(`
      INSERT INTO accounts (id, username, email, password_hash, full_name, phone, role, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `);

    insertAccount.run(
      1,
      'admin',
      'admin@ordenofood.com',
      hashPassword('admin123'),
      'Ordeno Administrator',
      '0912 345 678',
      USER_ROLE.ADMIN
    );

    insertAccount.run(
      2,
      'superadmin',
      'superadmin@ordenofood.com',
      hashPassword('superadmin123'),
      'Ordeno Super Admin',
      '0987 654 321',
      USER_ROLE.SUPER_ADMIN
    );

    // 12. Seed Settings (Cấu hình hệ thống dạng Key-Value)
    const insertSetting = db.prepare(`
      INSERT OR IGNORE INTO settings (key, value, group_name, description)
      VALUES (?, ?, ?, ?)
    `);

    const defaultSettings = [
      { key: 'restaurant_name', value: 'ORDENO FOOD', group: 'general', desc: 'Tên thương hiệu nhà hàng' },
      { key: 'slogan', value: 'Order Fast - Delivered to Your Doorstep in 20 Minutes', group: 'general', desc: 'Khẩu hiệu hiển thị' },
      { key: 'hotline', value: '1900 6868', group: 'general', desc: 'Hotline liên hệ đặt món' },
      { key: 'email', value: 'contact@ordenofood.com', group: 'general', desc: 'Email hỗ trợ khách hàng' },
      { key: 'address', value: 'Marszalkowska 142, 00-061 Warszawa, Poland', group: 'general', desc: 'Địa chỉ trụ sở chính' },
      { key: 'restaurant_address', value: JSON.stringify({ lat: 52.237049, long: 21.017532 }), group: 'general', desc: 'Tọa độ nhà hàng (JSON lat, long)' },
      { key: 'default_delivery_fee', value: '5', group: 'delivery', desc: 'Phí giao hàng tiêu chuẩn (VND)' },
      { key: 'free_ship_threshold', value: '54', group: 'delivery', desc: 'Ngưỡng miễn phí vận chuyển (VND)' },
      { key: 'estimated_time', value: '20 - 30 mins', group: 'delivery', desc: 'Thời gian giao hàng dự kiến' },
      { key: 'opening_time', value: '07:00', group: 'operational', desc: 'Giờ mở cửa' },
      { key: 'closing_time', value: '23:30', group: 'operational', desc: 'Giờ đóng cửa' },
      { key: 'operating_hours', value: '07:00 AM - 11:30 PM (Open Daily)', group: 'operational', desc: 'Chuỗi giờ hoạt động' },
      { key: 'is_open', value: 'true', group: 'operational', desc: 'Trạng thái đang mở cửa nhận đơn' },
      { key: 'auto_accept_orders', value: 'true', group: 'operational', desc: 'Tự động nhận đơn vào bếp' },
      { key: 'kitchen_rush_mode', value: 'false', group: 'operational', desc: 'Chế độ giờ cao điểm' },
      { key: 'sound_notifications', value: 'true', group: 'operational', desc: 'Bật chuông báo đơn mới' },
    ];

    for (const s of defaultSettings) {
      insertSetting.run(s.key, s.value, s.group, s.desc);
    }
  });

  execute();
}

if (require.main === module) {
  seedDatabase();
  process.exit(0);
}

module.exports = seedDatabase;
