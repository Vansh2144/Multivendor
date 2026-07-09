import prisma from '../utils/prisma.js';

// Get list of all products with filters
export const getAllProducts = async (req, res) => {
  try {
    const { search, category, vendorId, sort, minPrice, maxPrice } = req.query;

    const where = {};

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (category) {
      where.category = category;
    }

    if (vendorId) {
      where.vendorId = vendorId;
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    // Only return products from APPROVED vendors
    where.vendor = {
      status: 'APPROVED'
    };

    let orderBy = { createdAt: 'desc' };
    if (sort === 'price_asc') {
      orderBy = { price: 'asc' };
    } else if (sort === 'price_desc') {
      orderBy = { price: 'desc' };
    } else if (sort === 'rating') {
      // Handled simply by sorting locally or ordering by title for now
      orderBy = { title: 'asc' };
    }

    const products = await prisma.product.findMany({
      where,
      orderBy,
      include: {
        images: true,
        vendor: {
          select: {
            id: true,
            shopName: true,
            logo: true,
          }
        },
        reviews: {
          select: {
            rating: true
          }
        }
      }
    });

    // Add average rating computed on the fly
    const productsWithRating = products.map(product => {
      const avgRating = product.reviews.length > 0 
        ? product.reviews.reduce((acc, curr) => acc + curr.rating, 0) / product.reviews.length 
        : 0;
      return {
        ...product,
        avgRating: Math.round(avgRating * 10) / 10,
        reviewCount: product.reviews.length
      };
    });

    return res.status(200).json(productsWithRating);
  } catch (error) {
    console.error('Get products error:', error);
    return res.status(500).json({ error: 'Failed to fetch products' });
  }
};

// Get single product detail with reviews
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        images: true,
        vendor: {
          include: {
            user: {
              select: {
                name: true,
                email: true
              }
            }
          }
        },
        reviews: {
          include: {
            consumer: {
              select: {
                name: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const avgRating = product.reviews.length > 0 
      ? product.reviews.reduce((acc, curr) => acc + curr.rating, 0) / product.reviews.length 
      : 0;

    return res.status(200).json({
      ...product,
      avgRating: Math.round(avgRating * 10) / 10,
      reviewCount: product.reviews.length
    });
  } catch (error) {
    console.error('Get product by ID error:', error);
    return res.status(500).json({ error: 'Failed to fetch product details' });
  }
};

// Create a new product (Vendor only)
export const createProduct = async (req, res) => {
  try {
    const { title, description, price, stock, category, imageUrls } = req.body;
    const vendorProfile = req.user.vendorProfile;

    if (!title || !price || !category || stock === undefined) {
      return res.status(400).json({ error: 'Title, price, stock, and category are required' });
    }

    const product = await prisma.product.create({
      data: {
        vendorId: vendorProfile.id,
        title,
        description: description || '',
        price: parseFloat(price),
        stock: parseInt(stock),
        category,
        images: {
          create: imageUrls && imageUrls.length > 0 
            ? imageUrls.map(url => ({ imageUrl: url }))
            : [{ imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80' }] // Default placeholder image
        }
      },
      include: {
        images: true
      }
    });

    return res.status(201).json({
      message: 'Product created successfully',
      product
    });
  } catch (error) {
    console.error('Create product error:', error);
    return res.status(500).json({ error: 'Failed to create product' });
  }
};

// Update an existing product (Vendor owner only)
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, price, stock, category, imageUrls } = req.body;
    const vendorProfile = req.user.vendorProfile;

    const existingProduct = await prisma.product.findUnique({
      where: { id }
    });

    if (!existingProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (existingProduct.vendorId !== vendorProfile.id) {
      return res.status(403).json({ error: 'Unauthorized: You do not own this product' });
    }

    // Update fields
    const updatedProduct = await prisma.$transaction(async (tx) => {
      // Update product core fields
      const p = await tx.product.update({
        where: { id },
        data: {
          title: title || existingProduct.title,
          description: description !== undefined ? description : existingProduct.description,
          price: price !== undefined ? parseFloat(price) : existingProduct.price,
          stock: stock !== undefined ? parseInt(stock) : existingProduct.stock,
          category: category || existingProduct.category
        }
      });

      // Update images if provided
      if (imageUrls && imageUrls.length > 0) {
        // Delete old image references
        await tx.productImage.deleteMany({
          where: { productId: id }
        });
        
        // Add new images
        await tx.productImage.createMany({
          data: imageUrls.map(url => ({ productId: id, imageUrl: url }))
        });
      }

      return tx.product.findUnique({
        where: { id },
        include: { images: true }
      });
    });

    return res.status(200).json({
      message: 'Product updated successfully',
      product: updatedProduct
    });
  } catch (error) {
    console.error('Update product error:', error);
    return res.status(500).json({ error: 'Failed to update product' });
  }
};

// Delete a product (Vendor owner only)
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const vendorProfile = req.user.vendorProfile;

    const existingProduct = await prisma.product.findUnique({
      where: { id }
    });

    if (!existingProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (existingProduct.vendorId !== vendorProfile.id) {
      return res.status(403).json({ error: 'Unauthorized: You do not own this product' });
    }

    await prisma.product.delete({
      where: { id }
    });

    return res.status(200).json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    return res.status(500).json({ error: 'Failed to delete product' });
  }
};

// Add a review (Consumer only)
export const addReview = async (req, res) => {
  try {
    const { productId } = req.params;
    const { rating, comment } = req.body;
    const consumerId = req.user.id;

    if (!rating || !comment) {
      return res.status(400).json({ error: 'Rating (1-5) and comment are required' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if user already reviewed
    const existingReview = await prisma.review.findFirst({
      where: { productId, consumerId }
    });

    if (existingReview) {
      return res.status(400).json({ error: 'You have already reviewed this product' });
    }

    const review = await prisma.review.create({
      data: {
        productId,
        consumerId,
        rating: parseInt(rating),
        comment
      },
      include: {
        consumer: {
          select: { name: true }
        }
      }
    });

    return res.status(201).json({
      message: 'Review added successfully',
      review
    });
  } catch (error) {
    console.error('Add review error:', error);
    return res.status(500).json({ error: 'Failed to add review' });
  }
};

// Get list of categories
export const getCategories = async (req, res) => {
  try {
    const categories = await prisma.product.findMany({
      select: { category: true },
      distinct: ['category'],
      where: {
        vendor: {
          status: 'APPROVED'
        }
      }
    });
    
    return res.status(200).json(categories.map(c => c.category));
  } catch (error) {
    console.error('Get categories error:', error);
    return res.status(500).json({ error: 'Failed to fetch categories' });
  }
};
