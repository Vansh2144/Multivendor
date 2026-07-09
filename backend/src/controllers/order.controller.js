import prisma from '../utils/prisma.js';

// --- CART OPERATIONS ---

export const getCart = async (req, res) => {
  try {
    const consumerId = req.user.id;
    const cartItems = await prisma.cart.findMany({
      where: { consumerId },
      include: {
        product: {
          include: {
            images: true,
            vendor: {
              select: { shopName: true }
            }
          }
        }
      }
    });
    return res.status(200).json(cartItems);
  } catch (error) {
    console.error('Get cart error:', error);
    return res.status(500).json({ error: 'Failed to fetch cart' });
  }
};

export const addToCart = async (req, res) => {
  try {
    const consumerId = req.user.id;
    const { productId, quantity } = req.body;

    if (!productId) {
      return res.status(400).json({ error: 'Product ID is required' });
    }

    const qty = parseInt(quantity) || 1;

    // Verify product exists and has stock
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (product.stock < qty) {
      return res.status(400).json({ error: `Only ${product.stock} items left in stock` });
    }

    // Check if product already in cart
    const existingCartItem = await prisma.cart.findFirst({
      where: { consumerId, productId }
    });

    let cartItem;
    if (existingCartItem) {
      const newQty = existingCartItem.quantity + qty;
      if (product.stock < newQty) {
        return res.status(400).json({ error: `Cannot add more. Only ${product.stock} items in stock.` });
      }
      cartItem = await prisma.cart.update({
        where: { id: existingCartItem.id },
        data: { quantity: newQty }
      });
    } else {
      cartItem = await prisma.cart.create({
        data: {
          consumerId,
          productId,
          quantity: qty
        }
      });
    }

    return res.status(200).json({ message: 'Added to cart successfully', cartItem });
  } catch (error) {
    console.error('Add to cart error:', error);
    return res.status(500).json({ error: 'Failed to add item to cart' });
  }
};

export const updateCartQuantity = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    const consumerId = req.user.id;

    if (quantity === undefined || quantity <= 0) {
      return res.status(400).json({ error: 'Valid positive quantity required' });
    }

    const cartItem = await prisma.cart.findUnique({
      where: { id },
      include: { product: true }
    });

    if (!cartItem || cartItem.consumerId !== consumerId) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    if (cartItem.product.stock < quantity) {
      return res.status(400).json({ error: `Only ${cartItem.product.stock} items in stock` });
    }

    const updatedItem = await prisma.cart.update({
      where: { id },
      data: { quantity: parseInt(quantity) }
    });

    return res.status(200).json({ message: 'Cart updated', cartItem: updatedItem });
  } catch (error) {
    console.error('Update cart error:', error);
    return res.status(500).json({ error: 'Failed to update cart quantity' });
  }
};

export const removeFromCart = async (req, res) => {
  try {
    const { id } = req.params;
    const consumerId = req.user.id;

    const cartItem = await prisma.cart.findUnique({ where: { id } });
    if (!cartItem || cartItem.consumerId !== consumerId) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    await prisma.cart.delete({ where: { id } });
    return res.status(200).json({ message: 'Removed from cart successfully' });
  } catch (error) {
    console.error('Remove from cart error:', error);
    return res.status(500).json({ error: 'Failed to remove item from cart' });
  }
};

// --- ORDER OPERATIONS ---

export const checkout = async (req, res) => {
  try {
    const consumerId = req.user.id;
    const { street, city, state, pincode, paymentMethod } = req.body;

    if (!street || !city || !state || !pincode || !paymentMethod) {
      return res.status(400).json({ error: 'Shipping details and payment method are required' });
    }

    // Get cart items
    const cartItems = await prisma.cart.findMany({
      where: { consumerId },
      include: { product: true }
    });

    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty' });
    }

    // Verify stock availability
    for (const item of cartItems) {
      if (item.product.stock < item.quantity) {
        return res.status(400).json({
          error: `Product "${item.product.title}" is out of stock (Requested: ${item.quantity}, Available: ${item.product.stock})`
        });
      }
    }

    // Calculate total amount
    const totalAmount = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

    // Run order placements in a database transaction
    const order = await prisma.$transaction(async (tx) => {
      // 1. Create default Address if not exists
      const address = await tx.address.create({
        data: {
          userId: consumerId,
          street,
          city,
          state,
          pincode
        }
      });

      // 2. Create Parent Order
      const newOrder = await tx.order.create({
        data: {
          consumerId,
          totalAmount,
          status: 'PLACED'
        }
      });

      // 3. Create OrderItems (Automatic Order Splitting by Vendor)
      const orderItemCreates = cartItems.map(item => {
        return tx.orderItem.create({
          data: {
            orderId: newOrder.id,
            productId: item.productId,
            vendorId: item.product.vendorId,
            quantity: item.quantity,
            price: item.product.price
          }
        });
      });
      await Promise.all(orderItemCreates);

      // 4. Update Product Stock levels
      const stockUpdates = cartItems.map(item => {
        return tx.product.update({
          where: { id: item.productId },
          data: {
            stock: item.product.stock - item.quantity
          }
        });
      });
      await Promise.all(stockUpdates);

      // 5. Create Payment record
      await tx.payment.create({
        data: {
          orderId: newOrder.id,
          method: paymentMethod,
          status: paymentMethod === 'COD' ? 'PENDING' : 'COMPLETED',
          transactionId: 'TXN_' + Math.random().toString(36).substring(2, 11).toUpperCase()
        }
      });

      // 6. Create Shipment tracking
      await tx.shipment.create({
        data: {
          orderId: newOrder.id,
          trackingId: 'TRK_' + Math.random().toString(36).substring(2, 11).toUpperCase(),
          carrier: 'Shiprocket Express',
          status: 'PENDING'
        }
      });

      // 7. Clear cart
      await tx.cart.deleteMany({
        where: { consumerId }
      });

      return newOrder;
    });

    // Notify User
    await prisma.notification.create({
      data: {
        userId: consumerId,
        message: `Your order for ₹${totalAmount} has been placed successfully! Tracking ID has been generated.`
      }
    });

    // Notify Vendors (Notify all unique vendors)
    const uniqueVendorIds = [...new Set(cartItems.map(item => item.product.vendorId))];
    for (const vendorId of uniqueVendorIds) {
      const vendor = await prisma.vendor.findUnique({ where: { id: vendorId } });
      if (vendor) {
        await prisma.notification.create({
          data: {
            userId: vendor.userId,
            message: `New order items received! Order ID: ${order.id}.`
          }
        });
      }
    }

    return res.status(201).json({
      message: 'Checkout successful! Order placed.',
      orderId: order.id
    });
  } catch (error) {
    console.error('Checkout error:', error);
    return res.status(500).json({ error: 'Failed to complete order checkout' });
  }
};

// Consumer order history
export const getMyOrders = async (req, res) => {
  try {
    const consumerId = req.user.id;
    const orders = await prisma.order.findMany({
      where: { consumerId },
      include: {
        items: {
          include: {
            product: {
              include: { images: true }
            },
            vendor: {
              select: { shopName: true }
            }
          }
        },
        payments: true,
        shipments: true
      },
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json(orders);
  } catch (error) {
    console.error('Get orders error:', error);
    return res.status(500).json({ error: 'Failed to fetch your orders' });
  }
};

// Vendor-specific order items
export const getVendorOrders = async (req, res) => {
  try {
    const vendorProfile = req.user.vendorProfile;
    if (!vendorProfile) {
      return res.status(403).json({ error: 'Vendor profile required' });
    }

    const orderItems = await prisma.orderItem.findMany({
      where: { vendorId: vendorProfile.id },
      include: {
        order: {
          include: {
            consumer: {
              select: { name: true, email: true }
            },
            payments: true,
            shipments: true
          }
        },
        product: {
          include: { images: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json(orderItems);
  } catch (error) {
    console.error('Get vendor orders error:', error);
    return res.status(500).json({ error: 'Failed to fetch vendor orders' });
  }
};

// Update order / shipment status (Vendor or Admin)
export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body; // e.g. "CONFIRMED", "DISPATCHED", "DELIVERED", "CANCELLED"
    
    if (!['PLACED', 'CONFIRMED', 'DISPATCHED', 'DELIVERED', 'CANCELLED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid order status' });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { consumer: true }
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Perform updates
    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: orderId },
        data: { status }
      });

      // Sync shipment status if order is dispatched or delivered
      let shipmentStatus = 'PENDING';
      if (status === 'DISPATCHED') shipmentStatus = 'DISPATCHED';
      if (status === 'DELIVERED') shipmentStatus = 'DELIVERED';

      await tx.shipment.updateMany({
        where: { orderId },
        data: { status: shipmentStatus }
      });
    });

    // Notify Customer
    await prisma.notification.create({
      data: {
        userId: order.consumerId,
        message: `Your order status has been updated to: ${status}.`
      }
    });

    return res.status(200).json({ message: 'Order status updated successfully' });
  } catch (error) {
    console.error('Update order status error:', error);
    return res.status(500).json({ error: 'Failed to update order status' });
  }
};

// Notifications list
export const getNotifications = async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json(notifications);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch notifications' });
  }
};

// Mark notifications read
export const markNotificationsRead = async (req, res) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user.id, isRead: false },
      data: { isRead: true }
    });
    return res.status(200).json({ message: 'All notifications marked as read' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update notifications' });
  }
};
