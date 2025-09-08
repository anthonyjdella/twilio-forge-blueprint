import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/database';
import { TwilioAuthService } from '@/lib/twilio';
import { generateToken } from '@/lib/jwt';
import { AuthResponse } from '@/types/auth';

const verifySchema = z.object({
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  verificationCode: z.string().min(4, 'Verification code must be at least 4 characters').max(10, 'Verification code must be at most 10 characters'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone, verificationCode } = verifySchema.parse(body);

    // Find user by phone number
    console.log('Looking for user with phone:', phone);
    const user = await db.findUserByPhone(phone);
    console.log('Found user:', user ? 'YES' : 'NO');
    if (!user) {
      // Debug: check all users to see what we have
      const allUsers = await db.getAllUsers();
      console.log('All users in database:', allUsers.map(u => ({ email: u.email, phone: u.profile?.phone })));
      
      const response: AuthResponse = {
        success: false,
        message: 'User not found'
      };
      return NextResponse.json(response, { status: 404 });
    }

    if (user.isVerified) {
      const response: AuthResponse = {
        success: false,
        message: 'Phone number is already verified'
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Verify code with Twilio
    const verificationResult = await TwilioAuthService.verifySMSCode(phone, verificationCode);
    
    if (!verificationResult.success) {
      const response: AuthResponse = {
        success: false,
        message: verificationResult.message
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Update user as verified
    const updatedUser = await db.updateUser(user.id, {
      isVerified: true,
      verificationToken: undefined // Clear the token
    });

    if (!updatedUser) {
      const response: AuthResponse = {
        success: false,
        message: 'Failed to update user verification status'
      };
      return NextResponse.json(response, { status: 500 });
    }

    // Generate JWT token
    const token = generateToken(updatedUser.id, updatedUser.email);

    // Remove password from response
    const { password, ...userWithoutPassword } = updatedUser;

    const response: AuthResponse = {
      success: true,
      message: 'Phone number verified successfully',
      user: userWithoutPassword as any,
      token
    };

    return NextResponse.json(response, { status: 200 });

  } catch (error) {
    console.error('Verification error:', error);
    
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