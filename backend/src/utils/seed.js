import bcrypt from 'bcryptjs';
import prisma from './prisma.js';

async function seed() {
  console.log('🌱 Starting Database Seeding...');

  try {
    // Clear existing data
    await prisma.review.deleteMany();
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.cart.deleteMany();
    await prisma.productImage.deleteMany();
    await prisma.product.deleteMany();
    await prisma.vendor.deleteMany();
    await prisma.address.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.user.deleteMany();

    const hashedPassword = await bcrypt.hash('password', 10);

    // 1. Create Admin
    const admin = await prisma.user.create({
      data: {
        name: 'System Admin',
        email: 'admin@multimart.com',
        password: hashedPassword,
        role: 'ADMIN'
      }
    });
    console.log('✅ Admin Created: admin@multimart.com');

    // 2. Create Consumer
    const consumer = await prisma.user.create({
      data: {
        name: 'Jane Doe',
        email: 'consumer@multimart.com',
        password: hashedPassword,
        role: 'CONSUMER',
        addresses: {
          create: {
            street: '123 Main Street, Sector 4',
            city: 'New Delhi',
            state: 'Delhi',
            pincode: '110001',
            isDefault: true
          }
        }
      }
    });
    console.log('✅ Consumer Created: consumer@multimart.com');

    // 3. Create Approved Vendor 1 (Electronics)
    const vendorUser1 = await prisma.user.create({
      data: {
        name: 'Alex Johnson',
        email: 'vendor1@multimart.com',
        password: hashedPassword,
        role: 'VENDOR'
      }
    });
    const vendor1 = await prisma.vendor.create({
      data: {
        userId: vendorUser1.id,
        shopName: 'Gadget World',
        logo: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=100&auto=format&fit=crop&q=60',
        banner: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=1000&auto=format&fit=crop&q=80',
        description: 'Your one stop shop for high tech devices, audio gear, and electronic accessories.',
        status: 'APPROVED',
        commissionRate: 8.5
      }
    });
    console.log('✅ Approved Vendor 1 Created: vendor1@multimart.com (Gadget World)');

    // 4. Create Approved Vendor 2 (Apparel)
    const vendorUser2 = await prisma.user.create({
      data: {
        name: 'Sophia Martinez',
        email: 'vendor2@multimart.com',
        password: hashedPassword,
        role: 'VENDOR'
      }
    });
    const vendor2 = await prisma.vendor.create({
      data: {
        userId: vendorUser2.id,
        shopName: 'Fashion Hub',
        logo: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=100&auto=format&fit=crop&q=60',
        banner: 'https://images.unsplash.com/photo-1441984969893-c5a6e0993f4f?w=1000&auto=format&fit=crop&q=80',
        description: 'Vibrant styles, designer garments, and seasonal fashion wear.',
        status: 'APPROVED',
        commissionRate: 12.0
      }
    });
    console.log('✅ Approved Vendor 2 Created: vendor2@multimart.com (Fashion Hub)');

    // 5. Create Pending Vendor (Home Decor)
    const vendorUser3 = await prisma.user.create({
      data: {
        name: 'Mark Davis',
        email: 'vendor3@multimart.com',
        password: hashedPassword,
        role: 'VENDOR'
      }
    });
    const vendor3 = await prisma.vendor.create({
      data: {
        userId: vendorUser3.id,
        shopName: 'Aura Home Decor',
        logo: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=100&auto=format&fit=crop&q=60',
        banner: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1000&auto=format&fit=crop&q=80',
        description: 'Elegant home furniture, lighting, and interior styling.',
        status: 'PENDING',
        commissionRate: 10.0
      }
    });
    console.log('✅ Pending Vendor Created: vendor3@multimart.com (Aura Home Decor)');

    // 6. Seed Electronics Products
    const electroProd1 = await prisma.product.create({
      data: {
        vendorId: vendor1.id,
        title: 'Quantum Wireless Headphones',
        description: 'High-fidelity audio, hybrid active noise cancellation, and a 40-hour battery life with premium memory foam earcups.',
        price: 3499.00,
        stock: 25,
        category: 'Electronics',
        images: {
          create: [
            { imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80' },
            { imageUrl: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&auto=format&fit=crop&q=80' }
          ]
        }
      }
    });

    const electroProd2 = await prisma.product.create({
      data: {
        vendorId: vendor1.id,
        title: 'Aura Fit Smartwatch',
        description: 'AMOLED display, 24/7 heart rate monitor, sleep stage analysis, blood oxygen tracking, and built-in GPS with 5ATM water resistance.',
        price: 4999.00,
        stock: 3, // Low stock for dashboard testing!
        category: 'Electronics',
        images: {
          create: [
            { imageUrl: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&auto=format&fit=crop&q=80' }
          ]
        }
      }
    });

    const electroProd3 = await prisma.product.create({
      data: {
        vendorId: vendor1.id,
        title: 'Apex RGB Mechanical Keyboard',
        description: 'Tactile blue switches, customizeable RGB backlight mapping, anodized aluminum chassis, and dedicated media dials.',
        price: 2799.00,
        stock: 12,
        category: 'Electronics',
        images: {
          create: [
            { imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80' }
          ]
        }
      }
    });

    // 7. Seed Fashion Products
    const fashionProd1 = await prisma.product.create({
      data: {
        vendorId: vendor2.id,
        title: 'Classic Leather Jacket',
        description: '100% full-grain cowhide leather, double-breasted collar with YKK zippers, and interior satin lining for comfort and style.',
        price: 7999.00,
        stock: 8,
        category: 'Fashion',
        images: {
          create: [
            { imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80' }
          ]
        }
      }
    });

    const fashionProd2 = await prisma.product.create({
      data: {
        vendorId: vendor2.id,
        title: 'Vanguard Athletic Sneakers',
        description: 'Breathing knit upper, impact-dampening EVA sole, and ergonomic arch support perfect for training and casual wear.',
        price: 2499.00,
        stock: 15,
        category: 'Fashion',
        images: {
          create: [
            { imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80' }
          ]
        }
      }
    });

    const fashionProd3 = await prisma.product.create({
      data: {
        vendorId: vendor2.id,
        title: 'Minimalist Canvas Backpack',
        description: 'Waterproof wax-coated canvas fabric, laptop sleeve fitting up to 15.6 inches, and genuine leather strap buckles.',
        price: 1899.00,
        stock: 2, // Low stock!
        category: 'Fashion',
        images: {
          create: [
            { imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80' }
          ]
        }
      }
    });

    console.log('✅ Products Created');

    // 8. Seed Reviews
    await prisma.review.createMany({
      data: [
        {
          productId: electroProd1.id,
          consumerId: consumer.id,
          rating: 5,
          comment: 'Absolutely love these! The noise cancellation is premium, block out everything, and battery lasts forever.'
        },
        {
          productId: electroProd2.id,
          consumerId: consumer.id,
          rating: 4,
          comment: 'Solid watch, accurate heart rate tracking, screen is super clear under direct sunlight.'
        },
        {
          productId: fashionProd1.id,
          consumerId: consumer.id,
          rating: 5,
          comment: 'Exquisite build quality. Smells like authentic leather and fits exactly as sized.'
        }
      ]
    });
    console.log('✅ Reviews Created');

    console.log('🎉 Database Seeded Successfully!');
  } catch (error) {
    console.error('❌ Error Seeding Database:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

seed();
