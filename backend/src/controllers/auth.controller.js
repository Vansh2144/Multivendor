import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma.js';

const JWT_SECRET = process.env.JWT_SECRET || 'multimart_jwt_secret_token_key_987654321_abcdef';

export const register = async (req, res) => {
  try {
    const { name, email, password, role, shopName, description } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'All core fields (name, email, password, role) are required' });
    }

    if (!['CONSUMER', 'VENDOR', 'ADMIN'].includes(role)) {
      return res.status(400).json({ error: 'Invalid user role' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user and profile if vendor
    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role,
        },
      });

      if (role === 'VENDOR') {
        if (!shopName) {
          throw new Error('Shop name is required for vendor registration');
        }
        await tx.vendor.create({
          data: {
            userId: newUser.id,
            shopName,
            description: description || '',
            status: 'PENDING', // Needs admin approval
          },
        });
      }

      return newUser;
    });

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    // Fetch user details with vendor profile to return to frontend
    const userDetails = await prisma.user.findUnique({
      where: { id: user.id },
      include: { vendorProfile: true }
    });

    // Remove password field
    delete userDetails.password;

    return res.status(201).json({
      message: 'Registration successful',
      token,
      user: userDetails
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(400).json({ error: error.message || 'Registration failed' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { vendorProfile: true }
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    delete user.password;

    return res.status(200).json({
      message: 'Login successful',
      token,
      user
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Login failed' });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = req.user;
    return res.status(200).json({ user });
  } catch (error) {
    console.error('GetMe error:', error);
    return res.status(500).json({ error: 'Failed to retrieve profile' });
  }
};
