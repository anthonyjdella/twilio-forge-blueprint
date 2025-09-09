import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '@/lib/database';
import { generateToken } from '@/lib/jwt';
import { AuthResponse, UserWithoutPassword } from '@/types/auth';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = loginSchema.parse(body);

    // Find user
    const user = await db.findUserByEmail(email);
    if (!user) {
      const response: AuthResponse = {
        success: false,
        message: 'Invalid email or password'
      };
      return NextResponse.json(response, { status: 401 });
    }

    // Check if email is verified
    if (!user.isVerified) {
      const response: AuthResponse = {
        success: false,
        message: 'Please verify your email before logging in'
      };
      return NextResponse.json(response, { status: 401 });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      const response: AuthResponse = {
        success: false,
        message: 'Invalid email or password'
      };
      return NextResponse.json(response, { status: 401 });
    }

    // Update last accessed time
    await db.updateWorkshopProgress(user.id, {
      lastAccessedAt: new Date()
    });

    // Generate JWT token
    const token = generateToken(user.id, user.email);

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    const response: AuthResponse = {
      success: true,
      message: 'Login successful',
      user: userWithoutPassword as UserWithoutPassword,
      token
    };

    return NextResponse.json(response, { status: 200 });

  } catch (error) {
    console.error('Login error:', error);
    
    if (error instanceof z.ZodError) {
      const response: AuthResponse = {
        success: false,
        message: error.errors[0].message
      };
      return NextResponse.json(response, { status: 400 });
    }

    const response: AuthResponse = {
      success: false,
      message: 'Internal server error'
    };
    return NextResponse.json(response, { status: 500 });
  }
}