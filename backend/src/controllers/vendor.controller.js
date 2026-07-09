import prisma from '../utils/prisma.js';

// Get vendor details (public or private)
export const getVendorProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const vendor = await prisma.vendor.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        },
        products: {
          include: { images: true }
        }
      }
    });

    if (!vendor) {
      return res.status(404).json({ error: 'Vendor profile not found' });
    }

    return res.status(200).json(vendor);
  } catch (error) {
    console.error('Get vendor profile error:', error);
    return res.status(500).json({ error: 'Failed to retrieve vendor details' });
  }
};

// Vendor dashboard metrics
export const getVendorDashboardStats = async (req, res) => {
  try {
    const vendorProfile = req.user.vendorProfile;
    if (!vendorProfile) {
      return res.status(403).json({ error: 'Unauthorized: Vendor profile required' });
    }

    const vendorId = vendorProfile.id;

    // 1. Total revenue & orders from items sold
    const itemsSold = await prisma.orderItem.findMany({
      where: { vendorId },
      include: {
        order: true
      }
    });

    const totalSalesQuantity = itemsSold.reduce((acc, item) => acc + item.quantity, 0);
    
    // Revenue calculations (deduct platform commission)
    const commissionDeductionMultiplier = (100 - vendorProfile.commissionRate) / 100;
    const rawRevenue = itemsSold.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const netRevenue = rawRevenue * commissionDeductionMultiplier;

    // 2. Active products count & low stock list (stock < 5)
    const totalProducts = await prisma.product.count({ where: { vendorId } });
    const lowStockProducts = await prisma.product.findMany({
      where: { 
        vendorId,
        stock: { lt: 5 }
      },
      include: { images: true }
    });

    // 3. Simulated monthly sales data for charts
    // Group sold items by month
    const salesByMonth = {};
    itemsSold.forEach(item => {
      const month = item.createdAt.toLocaleString('default', { month: 'short' });
      salesByMonth[month] = (salesByMonth[month] || 0) + (item.price * item.quantity);
    });

    const chartData = Object.keys(salesByMonth).map(month => ({
      name: month,
      revenue: Math.round(salesByMonth[month]),
      earnings: Math.round(salesByMonth[month] * commissionDeductionMultiplier)
    }));

    // In case chartData is empty, add dummy data so charts look premium
    if (chartData.length === 0) {
      chartData.push(
        { name: 'Jan', revenue: 0, earnings: 0 },
        { name: 'Feb', revenue: 0, earnings: 0 }
      );
    }

    return res.status(200).json({
      metrics: {
        totalSalesQuantity,
        rawRevenue: Math.round(rawRevenue * 100) / 100,
        netRevenue: Math.round(netRevenue * 100) / 100,
        totalProducts,
        lowStockCount: lowStockProducts.length
      },
      lowStockProducts,
      chartData
    });
  } catch (error) {
    console.error('Vendor dashboard stats error:', error);
    return res.status(500).json({ error: 'Failed to fetch dashboard metrics' });
  }
};

// Admin dashboard metrics
export const getAdminDashboardStats = async (req, res) => {
  try {
    // 1. Core Platform Counts
    const totalUsers = await prisma.user.count({ where: { role: 'CONSUMER' } });
    const totalVendors = await prisma.vendor.count();
    const totalProducts = await prisma.product.count();
    const totalOrders = await prisma.order.count();

    // 2. Platform commission revenue (across all vendors)
    const allOrderItems = await prisma.orderItem.findMany({
      include: {
        vendor: true
      }
    });

    let platformEarnings = 0;
    let grossMerchandiseValue = 0;

    allOrderItems.forEach(item => {
      const value = item.price * item.quantity;
      grossMerchandiseValue += value;
      
      const commissionRate = item.vendor ? item.vendor.commissionRate : 10.0;
      platformEarnings += value * (commissionRate / 100);
    });

    // 3. Pending Vendor registrations
    const pendingVendors = await prisma.vendor.findMany({
      where: { status: 'PENDING' },
      include: {
        user: {
          select: { name: true, email: true }
        }
      }
    });

    // 4. Sales analytics chart data
    const monthlySales = {};
    allOrderItems.forEach(item => {
      const month = item.createdAt.toLocaleString('default', { month: 'short' });
      const value = item.price * item.quantity;
      const commission = value * ((item.vendor ? item.vendor.commissionRate : 10.0) / 100);

      if (!monthlySales[month]) {
        monthlySales[month] = { gmv: 0, commission: 0 };
      }
      monthlySales[month].gmv += value;
      monthlySales[month].commission += commission;
    });

    const chartData = Object.keys(monthlySales).map(month => ({
      name: month,
      gmv: Math.round(monthlySales[month].gmv),
      commission: Math.round(monthlySales[month].commission)
    }));

    if (chartData.length === 0) {
      chartData.push(
        { name: 'Jan', gmv: 0, commission: 0 },
        { name: 'Feb', gmv: 0, commission: 0 }
      );
    }

    return res.status(200).json({
      metrics: {
        totalUsers,
        totalVendors,
        totalProducts,
        totalOrders,
        gmv: Math.round(grossMerchandiseValue * 100) / 100,
        platformEarnings: Math.round(platformEarnings * 100) / 100,
      },
      pendingVendors,
      chartData
    });
  } catch (error) {
    console.error('Admin dashboard stats error:', error);
    return res.status(500).json({ error: 'Failed to fetch admin metrics' });
  }
};

// List all vendors (Admin only)
export const getAllVendors = async (req, res) => {
  try {
    const vendors = await prisma.vendor.findMany({
      include: {
        user: {
          select: { name: true, email: true }
        },
        _count: {
          select: { products: true }
        }
      }
    });
    return res.status(200).json(vendors);
  } catch (error) {
    console.error('Get all vendors error:', error);
    return res.status(500).json({ error: 'Failed to retrieve vendors' });
  }
};

// Approve or suspend vendor (Admin only)
export const updateVendorStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // APPROVED or SUSPENDED or PENDING

    if (!['PENDING', 'APPROVED', 'SUSPENDED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid vendor status' });
    }

    const updatedVendor = await prisma.vendor.update({
      where: { id },
      data: { status },
      include: {
        user: {
          select: { name: true, email: true }
        }
      }
    });

    // Create Notification for the Vendor User
    await prisma.notification.create({
      data: {
        userId: updatedVendor.userId,
        message: `Your shop approval status has been updated to: ${status}.`
      }
    });

    return res.status(200).json({
      message: `Vendor status updated to ${status}`,
      vendor: updatedVendor
    });
  } catch (error) {
    console.error('Update vendor status error:', error);
    return res.status(500).json({ error: 'Failed to update vendor status' });
  }
};

// Set platform commission rate (Admin only)
export const updateVendorCommission = async (req, res) => {
  try {
    const { id } = req.params;
    const { commissionRate } = req.body;

    if (commissionRate === undefined || commissionRate < 0 || commissionRate > 100) {
      return res.status(400).json({ error: 'Commission rate must be a percentage between 0 and 100' });
    }

    const updatedVendor = await prisma.vendor.update({
      where: { id },
      data: { commissionRate: parseFloat(commissionRate) }
    });

    return res.status(200).json({
      message: 'Platform commission updated successfully',
      vendor: updatedVendor
    });
  } catch (error) {
    console.error('Update commission error:', error);
    return res.status(500).json({ error: 'Failed to update commission rate' });
  }
};
