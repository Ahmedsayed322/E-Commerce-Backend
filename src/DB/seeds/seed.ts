import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.development' });

import mongoose, { Types } from 'mongoose';
import { hash } from '../../common/utils/security/hash.service';
import { encrypt } from '../../common/utils/security/encrypt.service';
import { RoleEnum } from '../../common/enum/role.enum';
import { GenderEnum } from '../../common/enum/gender.enum';
import { OrderStatusEnum, PaymentMethodEnum, PaymentStatusEnum } from '../../common/enum/order.enum';

async function seed() {
  const uri = process.env.DB_URI;
  if (!uri) {
    console.error('DB_URI is not defined in environment variables');
    process.exit(1);
  }

  console.log('Connecting to MongoDB at:', uri.replace(/:([^:@]{4})[^:@]*@/, ':****@'));
  await mongoose.connect(uri);
  console.log('Connected to MongoDB successfully!');

  const db = mongoose.connection.db;
  if (!db) {
    throw new Error('Database connection failed');
  }

  // Clean collections
  console.log('Clearing existing collections...');
  const collections = ['users', 'categories', 'brands', 'products', 'coupons', 'carts', 'wishlists', 'orders', 'usedcoupons'];
  for (const colName of collections) {
    try {
      await db.collection(colName).deleteMany({});
      console.log(`- Cleared ${colName}`);
    } catch (e) {
      // ignore if collection does not exist
    }
  }

  console.log('\n--- Seeding Users ---');
  const adminPassword = await hash('Admin@123456');
  const userPassword = await hash('User@123456');
  const adminPhone = await encrypt('01012345678');
  const userPhone = await encrypt('01112345678');

  const adminId = new Types.ObjectId();
  const userId = new Types.ObjectId();

  const users = [
    {
      _id: adminId,
      email: 'admin@ecommerce.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'Commander',
      phone: adminPhone,
      role: RoleEnum.admin,
      gender: GenderEnum.male,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      lastLoginAt: new Date(),
      addresses: [
        {
          title: 'Headquarters',
          country: 'Egypt',
          city: 'Cairo',
          street: 'Tech Valley Blvd',
          building: 'Tower 4',
          postalCode: '11511',
          isDefault: true,
        },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: userId,
      email: 'user@ecommerce.com',
      password: userPassword,
      firstName: 'Sarah',
      lastName: 'Ahmed',
      phone: userPhone,
      role: RoleEnum.user,
      gender: GenderEnum.female,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
      lastLoginAt: new Date(),
      addresses: [
        {
          title: 'Home',
          country: 'Egypt',
          city: 'Giza',
          street: 'Pyramids Avenue',
          building: '42B',
          postalCode: '12555',
          isDefault: true,
        },
        {
          title: 'Office',
          country: 'Egypt',
          city: 'Cairo',
          street: 'Smart Village',
          building: 'Building B12',
          postalCode: '12577',
          isDefault: false,
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  await db.collection('users').insertMany(users);
  console.log(`Seeded ${users.length} users (Admin: admin@ecommerce.com, User: user@ecommerce.com)`);

  console.log('\n--- Seeding Brands ---');
  const brandList = [
    {
      _id: new Types.ObjectId(),
      name: 'Apple',
      slug: 'apple',
      logo: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=400&auto=format&fit=crop&q=80',
      description: 'Pioneering technology and elegant hardware design.',
      isActive: true,
      createdBy: adminId,
      updatedBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new Types.ObjectId(),
      name: 'Samsung',
      slug: 'samsung',
      logo: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&auto=format&fit=crop&q=80',
      description: 'Inspire the world, create the future with cutting-edge displays and devices.',
      isActive: true,
      createdBy: adminId,
      updatedBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new Types.ObjectId(),
      name: 'Sony',
      slug: 'sony',
      logo: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&auto=format&fit=crop&q=80',
      description: 'Industry-leading audio, cameras, and gaming entertainment.',
      isActive: true,
      createdBy: adminId,
      updatedBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new Types.ObjectId(),
      name: 'Nike',
      slug: 'nike',
      logo: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&auto=format&fit=crop&q=80',
      description: 'Premium performance footwear and sportswear engineered for athletes.',
      isActive: true,
      createdBy: adminId,
      updatedBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new Types.ObjectId(),
      name: 'Adidas',
      slug: 'adidas',
      logo: 'https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=400&auto=format&fit=crop&q=80',
      description: 'Through sport, we have the power to change lives.',
      isActive: true,
      createdBy: adminId,
      updatedBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new Types.ObjectId(),
      name: 'Zara',
      slug: 'zara',
      logo: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&auto=format&fit=crop&q=80',
      description: 'High-street fashion, chic seasonal trends and contemporary apparel.',
      isActive: true,
      createdBy: adminId,
      updatedBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new Types.ObjectId(),
      name: 'Dell',
      slug: 'dell',
      logo: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=400&auto=format&fit=crop&q=80',
      description: 'Powerful laptops, monitors, and workstation computing solutions.',
      isActive: true,
      createdBy: adminId,
      updatedBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new Types.ObjectId(),
      name: 'Philips',
      slug: 'philips',
      logo: 'https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=400&auto=format&fit=crop&q=80',
      description: 'Smart personal care, premium kitchen appliances, and home illumination.',
      isActive: true,
      createdBy: adminId,
      updatedBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  await db.collection('brands').insertMany(brandList);
  console.log(`Seeded ${brandList.length} brands`);

  const brandMap = Object.fromEntries(brandList.map(b => [b.name.toLowerCase(), b._id]));

  console.log('\n--- Seeding Categories ---');
  const categoryList = [
    {
      _id: new Types.ObjectId(),
      name: 'Electronics',
      slug: 'electronics',
      image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&auto=format&fit=crop&q=80',
      brands: [brandMap['apple'], brandMap['samsung'], brandMap['sony'], brandMap['dell']],
      createdBy: adminId,
      updatedBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new Types.ObjectId(),
      name: 'Fashion & Apparel',
      slug: 'fashion_apparel',
      image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&auto=format&fit=crop&q=80',
      brands: [brandMap['nike'], brandMap['adidas'], brandMap['zara']],
      createdBy: adminId,
      updatedBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new Types.ObjectId(),
      name: 'Home & Kitchen',
      slug: 'home_kitchen',
      image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&auto=format&fit=crop&q=80',
      brands: [brandMap['philips'], brandMap['samsung']],
      createdBy: adminId,
      updatedBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new Types.ObjectId(),
      name: 'Sports & Fitness',
      slug: 'sports_fitness',
      image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80',
      brands: [brandMap['nike'], brandMap['adidas']],
      createdBy: adminId,
      updatedBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new Types.ObjectId(),
      name: 'Beauty & Personal Care',
      slug: 'beauty_personal_care',
      image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80',
      brands: [brandMap['philips']],
      createdBy: adminId,
      updatedBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new Types.ObjectId(),
      name: 'Audio & Gaming',
      slug: 'audio_gaming',
      image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80',
      brands: [brandMap['sony'], brandMap['apple']],
      createdBy: adminId,
      updatedBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  await db.collection('categories').insertMany(categoryList);
  console.log(`Seeded ${categoryList.length} categories`);

  const catMap = Object.fromEntries(categoryList.map(c => [c.slug, c._id]));

  console.log('\n--- Seeding Products ---');
  const rawProducts = [
    {
      title: 'Apple iPhone 16 Pro Max 256GB - Desert Titanium',
      slug: 'apple_iphone_16_pro_max_256gb_desert_titanium',
      description: 'Engineered with durable titanium, A18 Pro chip, 48MP Fusion camera system, and industry-leading battery longevity. Experience the finest smartphone display and camera controls.',
      price: 1399,
      discount: 5,
      stock: 45,
      category: catMap['electronics'],
      brand: brandMap['apple'],
      mainImage: 'https://raw.githubusercontent.com/Ahmedsayed322/E-Commerce-Backend/main/public/images/iphone15-hero.png',
      images: [
        'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80',
      ],
      ratingAverage: 4.9,
      ratingCount: 184,
      sold: 62,
    },
    {
      title: 'Apple MacBook Pro 16" M3 Max 36GB / 1TB SSD',
      slug: 'apple_macbook_pro_16_m3_max',
      description: 'Extreme performance with Apple M3 Max silicon, Liquid Retina XDR screen, 22 hours battery life, studio-quality mics, and extensive port connectivity.',
      price: 3499,
      discount: 10,
      stock: 20,
      category: catMap['electronics'],
      brand: brandMap['apple'],
      mainImage: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80',
      images: [
        'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&auto=format&fit=crop&q=80',
      ],
      ratingAverage: 4.95,
      ratingCount: 89,
      sold: 34,
    },
    {
      title: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
      slug: 'sony_wh_1000xm5_wireless_headphones',
      description: 'Industry-leading noise cancellation powered by two processors and eight microphones. Ultra-comfortable lightweight design with crystal clear hands-free calling.',
      price: 399,
      discount: 15,
      stock: 65,
      category: catMap['audio_gaming'],
      brand: brandMap['sony'],
      mainImage: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      images: [
        'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&auto=format&fit=crop&q=80',
      ],
      ratingAverage: 4.8,
      ratingCount: 310,
      sold: 140,
    },
    {
      title: 'Samsung Galaxy S24 Ultra 512GB Titanium Gray',
      slug: 'samsung_galaxy_s24_ultra_512gb',
      description: 'Galaxy AI is here. Epic 200MP camera, built-in S Pen, brightest adaptive display, and ultimate Snapdragon 8 Gen 3 speed for power users.',
      price: 1299,
      discount: 12,
      stock: 38,
      category: catMap['electronics'],
      brand: brandMap['samsung'],
      mainImage: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&auto=format&fit=crop&q=80',
      images: [
        'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&auto=format&fit=crop&q=80',
      ],
      ratingAverage: 4.7,
      ratingCount: 142,
      sold: 50,
    },
    {
      title: 'Sony PlayStation 5 Slim Digital Console',
      slug: 'sony_playstation_5_slim_console',
      description: 'Experience lightning-fast loading with an ultra-high-speed SSD, deeper immersion with haptic feedback, adaptive triggers, and 3D Audio.',
      price: 499,
      discount: 0,
      stock: 50,
      category: catMap['audio_gaming'],
      brand: brandMap['sony'],
      mainImage: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800&auto=format&fit=crop&q=80',
      images: [
        'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80',
      ],
      ratingAverage: 4.9,
      ratingCount: 520,
      sold: 215,
    },
    {
      title: 'Nike Air Zoom Pegasus 41 Running Shoes',
      slug: 'nike_air_zoom_pegasus_41_running_shoes',
      description: 'Responsive cushioning for everyday runs. Featuring dual Air Zoom units and ReactX foam midsole for energy return with less environmental impact.',
      price: 140,
      discount: 20,
      stock: 80,
      category: catMap['sports_fitness'],
      brand: brandMap['nike'],
      mainImage: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
      images: [
        'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=800&auto=format&fit=crop&q=80',
      ],
      ratingAverage: 4.75,
      ratingCount: 230,
      sold: 95,
    },
    {
      title: 'Adidas Ultraboost Light Performance Sneakers',
      slug: 'adidas_ultraboost_light_sneakers',
      description: 'Experience epic energy with our lightest Ultraboost ever. 30% lighter BOOST material delivers maximum comfort and forward momentum.',
      price: 190,
      discount: 25,
      stock: 60,
      category: catMap['sports_fitness'],
      brand: brandMap['adidas'],
      mainImage: 'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=800&auto=format&fit=crop&q=80',
      images: [
        'https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=800&auto=format&fit=crop&q=80',
      ],
      ratingAverage: 4.85,
      ratingCount: 175,
      sold: 80,
    },
    {
      title: 'Zara Tailored Italian Wool Blend Blazer',
      slug: 'zara_tailored_wool_blend_blazer',
      description: 'Elegant tailored blazer crafted in structured wool blend fabric. Peak lapel collar, long sleeves with buttoned cuffs, and front welt pockets.',
      price: 159,
      discount: 0,
      stock: 35,
      category: catMap['fashion_apparel'],
      brand: brandMap['zara'],
      mainImage: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&auto=format&fit=crop&q=80',
      images: [
        'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=800&auto=format&fit=crop&q=80',
      ],
      ratingAverage: 4.6,
      ratingCount: 65,
      sold: 28,
    },
    {
      title: 'Zara Oversized Minimalist Trench Coat',
      slug: 'zara_oversized_minimalist_trench_coat',
      description: 'Classic double-breasted trench coat with wide lapel collar, belted waist, matching buckle straps at the wrists, and water-repellent finish.',
      price: 189,
      discount: 15,
      stock: 40,
      category: catMap['fashion_apparel'],
      brand: brandMap['zara'],
      mainImage: 'https://images.unsplash.com/photo-1544441893-675973e31985?w=800&auto=format&fit=crop&q=80',
      images: [
        'https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&auto=format&fit=crop&q=80',
      ],
      ratingAverage: 4.7,
      ratingCount: 92,
      sold: 45,
    },
    {
      title: 'Dell XPS 15 9530 OLED 4K Touchscreen Laptop',
      slug: 'dell_xps_15_oled_laptop',
      description: 'Immersive InfinityEdge 3.5K OLED touch display, Intel Core i9 13th Gen, RTX 4070 Graphics, machined aluminum chassis with carbon-fiber palm rest.',
      price: 2499,
      discount: 8,
      stock: 18,
      category: catMap['electronics'],
      brand: brandMap['dell'],
      mainImage: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&auto=format&fit=crop&q=80',
      images: [
        'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80',
      ],
      ratingAverage: 4.85,
      ratingCount: 77,
      sold: 25,
    },
    {
      title: 'Philips Airfryer XXL Smart Sensing Technology',
      slug: 'philips_airfryer_xxl_smart_sensing',
      description: 'Fat Removal technology extracts and captures excess fat. Smart Chef programs adjust time and temperature automatically for perfect results every time.',
      price: 299,
      discount: 20,
      stock: 55,
      category: catMap['home_kitchen'],
      brand: brandMap['philips'],
      mainImage: 'https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=800&auto=format&fit=crop&q=80',
      images: [
        'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&auto=format&fit=crop&q=80',
      ],
      ratingAverage: 4.9,
      ratingCount: 310,
      sold: 160,
    },
    {
      title: 'Philips Sonicare 9900 Prestige Electric Toothbrush',
      slug: 'philips_sonicare_9900_prestige',
      description: 'SenseIQ technology senses brushing style and adapts in real-time. Up to 20x more plaque removal even in hard-to-reach areas.',
      price: 349,
      discount: 10,
      stock: 42,
      category: catMap['beauty_personal_care'],
      brand: brandMap['philips'],
      mainImage: 'https://images.unsplash.com/photo-1559599101-f09722fb4948?w=800&auto=format&fit=crop&q=80',
      images: [
        'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80',
      ],
      ratingAverage: 4.8,
      ratingCount: 115,
      sold: 58,
    },
    {
      title: 'Samsung 65" OLED 4K Smart TV S90C',
      slug: 'samsung_65_oled_4k_smart_tv',
      description: 'Neural Quantum Processor 4K with AI Upscaling, LaserSlim Design, Dolby Atmos with Object Tracking Sound Lite, and Motion Xcelerator Turbo Pro 144Hz.',
      price: 1799,
      discount: 15,
      stock: 25,
      category: catMap['electronics'],
      brand: brandMap['samsung'],
      mainImage: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&auto=format&fit=crop&q=80',
      images: [
        'https://images.unsplash.com/photo-1461151304267-38535e780c79?w=800&auto=format&fit=crop&q=80',
      ],
      ratingAverage: 4.9,
      ratingCount: 165,
      sold: 40,
    },
    {
      title: 'Apple Watch Ultra 2 GPS + Cellular 49mm Titanium',
      slug: 'apple_watch_ultra_2_gps_cellular',
      description: 'Rugged and capable, built to meet the demands of endurance athletes, outdoor adventurers, and water sports enthusiasts. Up to 72 hours in Low Power Mode.',
      price: 799,
      discount: 5,
      stock: 30,
      category: catMap['sports_fitness'],
      brand: brandMap['apple'],
      mainImage: 'https://images.unsplash.com/photo-1510017803434-a899398421b3?w=800&auto=format&fit=crop&q=80',
      images: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
      ],
      ratingAverage: 4.92,
      ratingCount: 210,
      sold: 90,
    },
    {
      title: 'Nike Dri-FIT ADV Tech Fleece Full-Zip Hoodie',
      slug: 'nike_dri_fit_adv_tech_fleece_hoodie',
      description: 'Premium lightweight fleece smooth both inside and out gives you plenty of warmth without adding bulk. Tailored athletic silhouette.',
      price: 135,
      discount: 10,
      stock: 70,
      category: catMap['fashion_apparel'],
      brand: brandMap['nike'],
      mainImage: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80',
      images: [
        'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?w=800&auto=format&fit=crop&q=80',
      ],
      ratingAverage: 4.8,
      ratingCount: 140,
      sold: 72,
    },
    {
      title: 'Adidas Training Essentials 3-Stripes Tracksuit',
      slug: 'adidas_training_essentials_tracksuit',
      description: 'Timeless sport style meets modern comfort. Crafted with moisture-absorbing AEROREADY technology for workout or casual lounging.',
      price: 110,
      discount: 30,
      stock: 50,
      category: catMap['sports_fitness'],
      brand: brandMap['adidas'],
      mainImage: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&auto=format&fit=crop&q=80',
      images: [
        'https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=800&auto=format&fit=crop&q=80',
      ],
      ratingAverage: 4.65,
      ratingCount: 98,
      sold: 49,
    },
  ];

  const productDocs = rawProducts.map(p => {
    const priceAfterDiscount = p.discount > 0 ? p.price - p.price * (p.discount / 100) : p.price;
    return {
      _id: new Types.ObjectId(),
      ...p,
      priceAfterDiscount,
      updatedBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  });

  await db.collection('products').insertMany(productDocs);
  console.log(`Seeded ${productDocs.length} products`);

  console.log('\n--- Seeding Coupons ---');
  const now = new Date();
  const nextMonth = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
  const coupons = [
    {
      _id: new Types.ObjectId(),
      code: 'WELCOME10',
      amount: 10,
      startDate: now,
      endDate: nextMonth,
      createdBy: adminId,
      updatedBy: adminId,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: new Types.ObjectId(),
      code: 'SUMMER20',
      amount: 20,
      startDate: now,
      endDate: nextMonth,
      createdBy: adminId,
      updatedBy: adminId,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: new Types.ObjectId(),
      code: 'SUPER50',
      amount: 50,
      startDate: now,
      endDate: nextMonth,
      createdBy: adminId,
      updatedBy: adminId,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: new Types.ObjectId(),
      code: 'TECH15',
      amount: 15,
      startDate: now,
      endDate: nextMonth,
      createdBy: adminId,
      updatedBy: adminId,
      createdAt: now,
      updatedAt: now,
    },
  ];

  await db.collection('coupons').insertMany(coupons);
  console.log(`Seeded ${coupons.length} coupons: WELCOME10, SUMMER20, SUPER50, TECH15`);

  console.log('\n--- Seeding Carts & Wishlists ---');
  // Seed sample cart for demo user
  const cartProduct1 = productDocs[0]; // iPhone
  const cartProduct2 = productDocs[2]; // Sony Headphones
  const cartItems = [
    {
      product: cartProduct1._id,
      quantity: 1,
      finalPrice: cartProduct1.priceAfterDiscount,
    },
    {
      product: cartProduct2._id,
      quantity: 2,
      finalPrice: cartProduct2.priceAfterDiscount,
    },
  ];
  const grandTotal = cartItems.reduce((acc, item) => acc + item.finalPrice * item.quantity, 0);

  const cartId = new Types.ObjectId();
  const userCart = {
    _id: cartId,
    userId: userId,
    products: cartItems,
    grandTotal: grandTotal,
    createdAt: now,
    updatedAt: now,
  };

  // Seed empty cart for admin
  const adminCart = {
    _id: new Types.ObjectId(),
    userId: adminId,
    products: [],
    grandTotal: 0,
    createdAt: now,
    updatedAt: now,
  };

  await db.collection('carts').insertMany([userCart, adminCart]);
  console.log('Seeded Carts for User and Admin');

  // Seed Wishlist
  const userWishlist = {
    _id: new Types.ObjectId(),
    userId: userId,
    products: [productDocs[1]._id, productDocs[5]._id, productDocs[9]._id], // MacBook, Nike shoes, Dell XPS
    createdAt: now,
    updatedAt: now,
  };
  const adminWishlist = {
    _id: new Types.ObjectId(),
    userId: adminId,
    products: [],
    createdAt: now,
    updatedAt: now,
  };

  await db.collection('wishlists').insertMany([userWishlist, adminWishlist]);
  console.log('Seeded Wishlists for User and Admin');

  console.log('\n--- Seeding Orders ---');
  const pastOrderCart = {
    _id: new Types.ObjectId(),
    userId: userId,
    products: [
      {
        product: productDocs[4]._id, // PS5
        quantity: 1,
        finalPrice: productDocs[4].priceAfterDiscount,
      }
    ],
    grandTotal: productDocs[4].priceAfterDiscount,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
  };
  await db.collection('carts').insertOne(pastOrderCart);

  const orders = [
    {
      _id: new Types.ObjectId(),
      user: userId,
      cart: pastOrderCart._id,
      coupon: coupons[0]._id,
      totalPrice: pastOrderCart.grandTotal * 0.9,
      phone: '01112345678',
      address: 'Pyramids Avenue, Building 42B, Giza, Egypt',
      paymentMethod: PaymentMethodEnum.CARD,
      status: OrderStatusEnum.DELIVERED,
      arrivedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      orderChanges: {
        paidAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        deliveredAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      },
      paymentStatus: PaymentStatusEnum.PAID,
      trxId: 'TRX-9823472394',
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    },
    {
      _id: new Types.ObjectId(),
      user: userId,
      cart: cartId,
      totalPrice: grandTotal,
      phone: '01112345678',
      address: 'Smart Village, Building B12, Cairo, Egypt',
      paymentMethod: PaymentMethodEnum.CASH,
      status: OrderStatusEnum.PENDING,
      arrivedAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      orderChanges: {},
      paymentStatus: PaymentStatusEnum.PENDING,
      createdAt: now,
      updatedAt: now,
    }
  ];

  await db.collection('orders').insertMany(orders);
  console.log(`Seeded ${orders.length} sample orders`);

  console.log('\n=========================================');
  console.log('🎉 Database Seeding Completed Successfully!');
  console.log('=========================================');
  console.log('Demo Credentials:');
  console.log('  Admin:    admin@ecommerce.com  / Admin@123456');
  console.log('  Customer: user@ecommerce.com   / User@123456');
  console.log('=========================================\n');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
