const crypto = require('crypto');
const db = require('../config/db');
const { USER_ROLE, VOUCHER_DISCOUNT_TYPE, ACTIVE_STATUS } = require('../constants/enums');

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function seedDatabase() {
  const execute = db.transaction(() => {
    // Usuń stare dane z zachowaniem kolejności kluczy obcych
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
    db.prepare('DELETE FROM settings').run();

    // Reset sqlite sequence
    db.prepare("DELETE FROM sqlite_sequence WHERE name IN ('categories', 'products', 'modifier_groups', 'modifier_options', 'combo_items', 'stores', 'vouchers', 'orders', 'order_items', 'accounts', 'settings')").run();

    // 1. Seed Categories (Kategorie)
    const insertCategory = db.prepare(`
      INSERT INTO categories (id, name, slug, description, image_url, display_order, is_deleted)
      VALUES (?, ?, ?, ?, ?, ?, 0)
    `);

    const categories = [
      {
        id: 1,
        name: 'Zestawy Promocyjne',
        slug: 'zestawy-promocyjne',
        description: 'Oszczędź do 30% z naszymi zestawami chrupiącego kurczaka, burgerów, makaronu i napojów',
        image_url: 'https://images.unsplash.com/photo-1513639776629-7b61b0ac49cb?w=600&auto=format&fit=crop&q=80',
        display_order: 1
      },
      {
        id: 2,
        name: 'Chrupiący Kurczak',
        slug: 'chrupiacy-kurczak',
        description: 'Świeże kawałki kurczaka smażone na złocisto — chrupiące na zewnątrz, soczyste w środku',
        image_url: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop&q=80',
        display_order: 2
      },
      {
        id: 3,
        name: 'Burgery i Dania z Ryżem',
        slug: 'burgery-i-dania-z-ryzem',
        description: 'Burgery z krewetkami, burgery z kurczakiem i sycące dania z ryżem w aromatycznych sosach',
        image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
        display_order: 3
      },
      {
        id: 4,
        name: 'Makarony i Dodatki',
        slug: 'makarony-i-dodatki',
        description: 'Spaghetti Bolognese z serem, frytki z posypką serową, nuggetsy z kurczaka i sałatka Coleslaw',
        image_url: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281699?w=600&auto=format&fit=crop&q=80',
        display_order: 4
      },
      {
        id: 5,
        name: 'Napoje i Desery',
        slug: 'napoje-i-desery',
        description: 'Schłodzona Pepsi, herbata brzoskwiniowa z chia, czekoladowe Milo, lody Sundae i szarlotka na ciepło',
        image_url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&auto=format&fit=crop&q=80',
        display_order: 5
      }
    ];

    for (const c of categories) {
      insertCategory.run(c.id, c.name, c.slug, c.description, c.image_url, c.display_order);
    }

    // 2. Seed Modifier Groups (Grupy dodatków)
    const insertGroup = db.prepare(`
      INSERT INTO modifier_groups (id, name, description, min_selection, max_selection, is_required, is_deleted)
      VALUES (?, ?, ?, ?, ?, ?, 0)
    `);

    const modifierGroups = [
      { id: 1, name: 'Wybierz smak kurczaka', description: 'Wybierz poziom ostrości lub glazurę', min_selection: 1, max_selection: 1, is_required: 1 },
      { id: 2, name: 'Wybierz napój', description: 'Wybierz ulubiony napój gazowany lub herbatę', min_selection: 1, max_selection: 1, is_required: 1 },
      { id: 3, name: 'Powiększ lub zmień frytki', description: 'Powiększ porcję lub wybierz frytki z posypką', min_selection: 0, max_selection: 1, is_required: 0 },
      { id: 4, name: 'Dodatkowe sosy', description: 'Sosy do maczania idealne do kurczaka i frytek', min_selection: 0, max_selection: 3, is_required: 0 }
    ];

    for (const g of modifierGroups) {
      insertGroup.run(g.id, g.name, g.description, g.min_selection, g.max_selection, g.is_required);
    }

    // 3. Seed Modifier Options (Opcje dodatków)
    const insertOption = db.prepare(`
      INSERT INTO modifier_options (id, group_id, name, price_modifier, is_default, is_available, is_deleted)
      VALUES (?, ?, ?, ?, ?, ?, 0)
    `);

    const modifierOptions = [
      // Grupa 1: Smak kurczaka
      { id: 1, group_id: 1, name: 'Chrupiący Pikantny (Hot & Crispy)', price_modifier: 0, is_default: 1, is_available: 1 },
      { id: 2, group_id: 1, name: 'Chrupiący Łagodny (Original)', price_modifier: 0, is_default: 0, is_available: 1 },
      { id: 3, group_id: 1, name: 'Koreańska Glazura Słodko-Ostra (+4 PLN)', price_modifier: 4, is_default: 0, is_available: 1 },
      { id: 4, group_id: 1, name: 'Posypka Śnieżny Ser (+4 PLN)', price_modifier: 4, is_default: 0, is_available: 1 },

      // Grupa 2: Napoje
      { id: 5, group_id: 2, name: 'Pepsi Średnia', price_modifier: 0, is_default: 1, is_available: 1 },
      { id: 6, group_id: 2, name: '7Up Średnia', price_modifier: 0, is_default: 0, is_available: 1 },
      { id: 7, group_id: 2, name: 'Mirinda Pomarańczowa Średnia', price_modifier: 0, is_default: 0, is_available: 1 },
      { id: 8, group_id: 2, name: 'Powiększ do Pepsi Dużej (+2 PLN)', price_modifier: 2, is_default: 0, is_available: 1 },
      { id: 9, group_id: 2, name: 'Zmień na Herbatę Brzoskwiniową z Chia (+4 PLN)', price_modifier: 4, is_default: 0, is_available: 1 },
      { id: 10, group_id: 2, name: 'Zmień na Mrożone Kakao Milo (+4 PLN)', price_modifier: 4, is_default: 0, is_available: 1 },

      // Grupa 3: Frytki
      { id: 11, group_id: 3, name: 'Frytki Średnie (Standard)', price_modifier: 0, is_default: 1, is_available: 1 },
      { id: 12, group_id: 3, name: 'Powiększ do Frytek Dużych (+4 PLN)', price_modifier: 4, is_default: 0, is_available: 1 },
      { id: 13, group_id: 3, name: 'Zmień na Frytki z Posypką Serową (+5 PLN)', price_modifier: 5, is_default: 0, is_available: 1 },
      { id: 14, group_id: 3, name: 'Zmień na Frytki z Chrupiącymi Algami (+5 PLN)', price_modifier: 5, is_default: 0, is_available: 1 },

      // Grupa 4: Sosy
      { id: 15, group_id: 4, name: 'Sos Chili Specjalny (Gratis)', price_modifier: 0, is_default: 0, is_available: 1 },
      { id: 16, group_id: 4, name: 'Ketchup Pomidorowy (Gratis)', price_modifier: 0, is_default: 0, is_available: 1 },
      { id: 17, group_id: 4, name: 'Ciepły Sos Serowy (+3 PLN)', price_modifier: 3, is_default: 0, is_available: 1 },
      { id: 18, group_id: 4, name: 'Sos Miodowo-Musztardowy (+3 PLN)', price_modifier: 3, is_default: 0, is_available: 1 }
    ];

    for (const opt of modifierOptions) {
      insertOption.run(opt.id, opt.group_id, opt.name, opt.price_modifier, opt.is_default, opt.is_available);
    }

    // 4. Seed Products (Produkty)
    const insertProduct = db.prepare(`
      INSERT INTO products (
        id, category_id, name, slug, description, price, original_price,
        image_url, is_combo, is_featured, is_available, is_deleted, prep_time_minutes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const products = [
      // 1. Zestawy Promocyjne
      {
        id: 1,
        category_id: 1,
        name: 'Zestaw Chrupiący Kurczak dla 1 Osoby',
        slug: 'zestaw-chrupiacy-kurczak-dla-1-osoby',
        description: '1 kawałek chrupiącego kurczaka (pikantny lub łagodny) + średnie frytki + schłodzona Pepsi',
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
        name: 'Zestaw dla Dwojga',
        slug: 'zestaw-dla-dwojga',
        description: '2 kawałki chrupiącego kurczaka + 1 Burger z Chrupiącą Krewetką + 1 Spaghetti Bolognese + 2x Pepsi',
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
        name: 'Zestaw Imprezowy dla 3-4 Osób',
        slug: 'zestaw-imprezowy-dla-3-4-osob',
        description: '4 kawałki chrupiącego kurczaka + 1 pudełko Popcorn Chicken z serem + duże frytki + 3x Pepsi',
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
        name: 'Wielka Uczta Rodzinna',
        slug: 'wielka-uczta-rodzinna',
        description: '6 kawałków chrupiącego kurczaka + 2x Spaghetti Bolognese + 1 Burger z Kurczakiem + 6 Nuggetsów + 4x Pepsi',
        price: 139,
        original_price: 171,
        image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&auto=format&fit=crop&q=80',
        is_combo: 1,
        is_featured: 1,
        is_available: 1,
        prep_time_minutes: 25
      },

      // 2. Chrupiący Kurczak
      {
        id: 5,
        category_id: 2,
        name: '1 Kawałek Kurczaka Pikantnego',
        slug: '1-kawalek-kurczaka-pikantnego',
        description: 'Świeży kurczak marynowany w wyrazistej mieszance pikantnych przypraw, smażony na złoty chrup',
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
        name: '1 Kawałek Kurczaka Łagodnego',
        slug: '1-kawalek-kurczaka-lagodnego',
        description: 'Klasyczny, aromatyczny smak — wyjątkowo chrupiąca panierka i soczyste mięso w środku',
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
        name: 'Porcja 2 Kawałki Chrupiącego Kurczaka',
        slug: 'porcja-2-kawalki-chrupiacego-kurczaka',
        description: 'Dowolna kompozycja kawałków pikantnych lub łagodnych według Twojego wyboru',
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
        name: 'Kurczak w Sosie Słodko-Ostrym Seoul (2 szt.)',
        slug: 'kurczak-w-sosie-slodko-ostrym-seoul-2-szt',
        description: 'Chrupiący kurczak obtoczony w lśniącej koreańskiej glazurze słodko-ostrej z prażonym sezamem',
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
        name: 'Kurczak w Posypce Śnieżny Ser (2 szt.)',
        slug: 'kurczak-w-posypce-sniezny-ser-2-szt',
        description: 'Gorące, chrupiące kawałki kurczaka obficie oprószone aromatyczną posypką serową',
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
        name: 'Chrupiący Popcorn Chicken (Duży)',
        slug: 'chrupiacy-popcorn-chicken-duzy',
        description: 'Soczyste kąski z fileta z kurczaka w chrupiącej panierce — idealne na jeden kęs',
        price: 18,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 0,
        is_available: 1,
        prep_time_minutes: 10
      },

      // 3. Burgery i Dania z Ryżem
      {
        id: 11,
        category_id: 3,
        name: 'Burger z Pikantnym Kurczakiem',
        slug: 'burger-z-pikantnym-kurczakiem',
        description: 'Chrupiący pikantny filet z kurczaka, świeża sałata, soczysty pomidor i kremowy majonez',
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
        name: 'Burger z Krewetką i Sosem Tatarskim',
        slug: 'burger-z-krewetka-i-sosem-tatarskim',
        description: 'Chrupiący kotlet krewetkowy w panierce panko połączony z orzeźwiającym sosem tatarskim',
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
        name: 'Kurczak z Ryżem w Sosie Słodko-Ostrym',
        slug: 'kurczak-z-ryzem-w-sosie-slodko-ostrym',
        description: 'Chrupiący kurczak w sosie słodko-ostrym podawany z aromatycznym białym ryżem i sałatką',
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
        name: 'Kurczak z Ryżem w Sosie Pieprzowym',
        slug: 'kurczak-z-ryzem-w-sosie-pieprzowym',
        description: 'Chrupiący kurczak polany rozgrzewającym sosem z czarnego pieprzu, serwowany z gorącym ryżem',
        price: 18,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 0,
        is_available: 1,
        prep_time_minutes: 15
      },

      // 4. Makarony i Dodatki
      {
        id: 15,
        category_id: 4,
        name: 'Spaghetti Bolognese z Serem',
        slug: 'spaghetti-bolognese-z-serem',
        description: 'Makaron spaghetti w bogatym sosie pomidorowo-wołowym z plasterkami kiełbaski i tartym serem',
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
        name: 'Frytki Złociste (Średnie)',
        slug: 'frytki-zlociste-srednie',
        description: 'Złociste, chrupiące frytki ziemniaczane oprószone szczyptą soli morskiej',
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
        name: 'Frytki z Posypką Serową',
        slug: 'frytki-z-posypka-serowa',
        description: 'Gorące, chrupiące frytki dokładnie obtoczone w wyrazistej posypce serowej',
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
        name: 'Chrupiące Nuggetsy z Kurczaka (6 szt.)',
        slug: 'chrupiace-nuggetsy-z-kurczaka-6-szt',
        description: 'Delikatne kawałki kurczaka w chrupiącej panierce, podawane z ketchupem lub sosem chili',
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
        name: 'Sałatka Coleslaw',
        slug: 'salatka-coleslaw',
        description: 'Świeża, chrupiąca kapusta i marchewka w lekkim, kremowym sosie majonezowym',
        price: 7,
        original_price: null,
        image_url: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=600&auto=format&fit=crop&q=80',
        is_combo: 0,
        is_featured: 0,
        is_available: 1,
        prep_time_minutes: 5
      },

      // 5. Napoje i Desery
      {
        id: 20,
        category_id: 5,
        name: 'Pepsi Schłodzona (Średnia)',
        slug: 'pepsi-schlodzona-srednia',
        description: 'Idealnie orzeźwiający napój gazowany Pepsi podawany z lodem',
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
        name: 'Herbata Brzoskwiniowa z Chia',
        slug: 'herbata-brzoskwiniowa-z-chia',
        description: 'Orzeźwiająca mrożona herbata o smaku słodkiej brzoskwini z pożywnymi nasionami chia',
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
        name: 'Mrożone Kakao Milo XL',
        slug: 'mrozone-kakao-milo-xl',
        description: 'Aksamitny czekoladowo-słodowy napój Milo z kruszonym lodem i chrupiącą posypką kakaową',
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
        name: 'Lody Sundae z Polewą Truskawkową',
        slug: 'lody-sundae-z-polewa-truskawkowa',
        description: 'Kremowe lody waniliowe polane słodko-kwaskowatym sosem z soczystych truskawek',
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
        name: 'Chrupiące Ciastko Jabłkowe (Apple Pie)',
        slug: 'chrupiace-ciastko-jablkowe-apple-pie',
        description: 'Złociste, kruche ciasto wypełnione ciepłym nadzieniem z jabłek i aromatycznego cynamonu',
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

    // 5. Przypisanie grup dodatków do produktów
    const insertProductModifier = db.prepare(`
      INSERT INTO product_modifier_groups (product_id, group_id)
      VALUES (?, ?)
    `);

    const friedChickenProductIds = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    for (const pid of friedChickenProductIds) {
      insertProductModifier.run(pid, 1);
      insertProductModifier.run(pid, 4);
    }

    const comboProductIds = [1, 2, 3, 4];
    for (const cid of comboProductIds) {
      insertProductModifier.run(cid, 2);
      insertProductModifier.run(cid, 3);
    }

    // 6. Seed Combo Items (Skład zestawów)
    const insertComboItem = db.prepare(`
      INSERT INTO combo_items (combo_product_id, item_name, quantity)
      VALUES (?, ?, ?)
    `);

    const comboDetails = [
      { combo_id: 1, item: '1 kawałek chrupiącego kurczaka (pikantny / łagodny)', qty: 1 },
      { combo_id: 1, item: '1 porcja średnich frytek', qty: 1 },
      { combo_id: 1, item: '1 średnia Pepsi', qty: 1 },

      { combo_id: 2, item: '2 kawałki chrupiącego kurczaka', qty: 2 },
      { combo_id: 2, item: '1 Burger z Chrupiącą Krewetką', qty: 1 },
      { combo_id: 2, item: '1 porcja Spaghetti Bolognese z serem', qty: 1 },
      { combo_id: 2, item: '2 średnie Pepsi', qty: 2 },

      { combo_id: 3, item: '4 kawałki chrupiącego kurczaka', qty: 4 },
      { combo_id: 3, item: '1 pudełko Popcorn Chicken z posypką serową', qty: 1 },
      { combo_id: 3, item: '1 porcja dużych frytek', qty: 1 },
      { combo_id: 3, item: '3 średnie Pepsi', qty: 3 },

      { combo_id: 4, item: '6 kawałków chrupiącego kurczaka', qty: 6 },
      { combo_id: 4, item: '2 porcje Spaghetti Bolognese', qty: 2 },
      { combo_id: 4, item: '1 Burger z Pikantnym Kurczakiem', qty: 1 },
      { combo_id: 4, item: '1 porcja Nuggetsów z kurczaka (6 szt.)', qty: 1 },
      { combo_id: 4, item: '4 średnie Pepsi', qty: 4 }
    ];

    for (const cd of comboDetails) {
      insertComboItem.run(cd.combo_id, cd.item, cd.qty);
    }

    // 7. Seed Stores (Lokale restauracji w Polsce)
    const insertStore = db.prepare(`
      INSERT INTO stores (id, name, phone, address, ward, district, city, opening_time, closing_time, is_deleted)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
    `);

    const stores = [
      {
        id: 1,
        name: 'Ordeno Food — Śródmieście (Marszałkowska)',
        phone: '+48 22 686 80 01',
        address: 'ul. Marszałkowska 142',
        ward: 'Śródmieście Północne',
        district: 'Śródmieście',
        city: 'Warszawa',
        opening_time: '08:30',
        closing_time: '22:30'
      },
      {
        id: 2,
        name: 'Ordeno Food — Mokotów',
        phone: '+48 22 686 80 02',
        address: 'ul. Puławska 45',
        ward: 'Stary Mokotów',
        district: 'Mokotów',
        city: 'Warszawa',
        opening_time: '09:00',
        closing_time: '22:00'
      },
      {
        id: 3,
        name: 'Ordeno Food — Wola',
        phone: '+48 22 686 80 03',
        address: 'ul. Prosta 20',
        ward: 'Mirów',
        district: 'Wola',
        city: 'Warszawa',
        opening_time: '09:00',
        closing_time: '22:00'
      },
      {
        id: 4,
        name: 'Ordeno Food — Kraków Rynek',
        phone: '+48 12 686 80 04',
        address: 'ul. Floriańska 18',
        ward: 'Stare Miasto',
        district: 'Stare Miasto',
        city: 'Kraków',
        opening_time: '09:00',
        closing_time: '22:00'
      }
    ];

    for (const s of stores) {
      insertStore.run(s.id, s.name, s.phone, s.address, s.ward, s.district, s.city, s.opening_time, s.closing_time);
    }

    // 8. Seed Vouchers (Kody rabatowe)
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
        title: 'Darmowa Dostawa',
        description: 'Zniżka na dostawę do 9 PLN dla zamówień od 43 PLN',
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
        code: 'KURCZAK11',
        title: 'Zniżka 11 PLN na Zestawy',
        description: 'Oszczędź 11 PLN przy zamówieniu zestawów kurczaka od 64 PLN',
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
        title: 'Nowy Klient -15%',
        description: 'Rabat 15% (maks. 14 PLN) na pierwsze zamówienie od 29 PLN',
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

    // 11. Seed Accounts (Konta administratorów)
    const insertAccount = db.prepare(`
      INSERT INTO accounts (id, username, email, password_hash, full_name, phone, role, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `);

    insertAccount.run(
      1,
      'admin',
      'admin@ordenofood.com',
      hashPassword('admin123'),
      'Administrator Ordeno',
      '+48 501 234 567',
      USER_ROLE.ADMIN
    );

    insertAccount.run(
      2,
      'superadmin',
      'superadmin@ordenofood.com',
      hashPassword('superadmin123'),
      'Super Administrator Ordeno',
      '+48 502 345 678',
      USER_ROLE.SUPER_ADMIN
    );

    // 12. Seed Settings (Ustawienia systemu Key-Value)
    const insertSetting = db.prepare(`
      INSERT OR REPLACE INTO settings (key, value, group_name, description)
      VALUES (?, ?, ?, ?)
    `);

    const defaultSettings = [
      { key: 'restaurant_name', value: 'ORDENO FOOD', group: 'general', desc: 'Nazwa marki restauracji' },
      { key: 'slogan', value: 'Zamawiaj szybko — dostawa pod Twoje drzwi w 20 minut', group: 'general', desc: 'Hasło reklamowe' },
      { key: 'hotline', value: '+48 22 686 80 00', group: 'general', desc: 'Infolinia zamówień' },
      { key: 'email', value: 'kontakt@ordenofood.pl', group: 'general', desc: 'E-mail obsługi klienta' },
      { key: 'address', value: 'Marszalkowska 142, 00-061 Warszawa, Polska', group: 'general', desc: 'Adres głównego lokalu' },
      { key: 'restaurant_address', value: JSON.stringify({ lat: 52.237049, long: 21.017532 }), group: 'general', desc: 'Współrzędne restauracji (JSON lat, long)' },
      { key: 'default_delivery_fee', value: '5', group: 'delivery', desc: 'Standardowy koszt dostawy (PLN)' },
      { key: 'free_ship_threshold', value: '54', group: 'delivery', desc: 'Próg darmowej dostawy (PLN)' },
      { key: 'estimated_time', value: '20 - 30 min', group: 'delivery', desc: 'Szacowany czas dostawy' },
      { key: 'opening_time', value: '07:00', group: 'operational', desc: 'Godzina otwarcia' },
      { key: 'closing_time', value: '23:30', group: 'operational', desc: 'Godzina zamknięcia' },
      { key: 'operating_hours', value: '07:00 - 23:30 (Codziennie)', group: 'operational', desc: 'Godziny otwarcia' },
      { key: 'is_open', value: 'true', group: 'operational', desc: 'Status przyjmowania zamówień' },
      { key: 'auto_accept_orders', value: 'true', group: 'operational', desc: 'Automatyczne przekazywanie zamówień do kuchni' },
      { key: 'kitchen_rush_mode', value: 'false', group: 'operational', desc: 'Tryb godzin szczytu w kuchni' },
      { key: 'sound_notifications', value: 'true', group: 'operational', desc: 'Powiadomienia dźwiękowe o nowych zamówieniach' },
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
