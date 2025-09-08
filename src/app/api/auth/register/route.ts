import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '@/lib/database';
import { TwilioAuthService } from '@/lib/twilio';
import { AuthResponse } from '@/types/auth';

const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  company: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('Registration request body:', body);
    const validatedData = registerSchema.parse(body);
    console.log('Validated data:', validatedData);

    // Check if user already exists
    const existingUser = await db.findUserByEmail(validatedData.email);
    if (existingUser) {
      const response: AuthResponse = {
        success: false,
        message: 'User with this email already exists'
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 12);

    // Generate verification token
    const verificationToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

    // Create user
    const userToCreate = {
      email: validatedData.email,
      password: hashedPassword,
      isVerified: false,
      verificationToken,
      profile: {
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        phone: validatedData.phone,
        company: validatedData.company,
        workshopProgress: {
          currentStepId: 'welcome',
          completedSteps: [],
          startedAt: new Date(),
          lastAccessedAt: new Date(),
          totalTimeSpent: 0
        }
      }
    };
    console.log('Creating user with data:', userToCreate);
    const user = await db.createUser(userToCreate);

    // Send verification SMS via Twilio
    const verificationResult = await TwilioAuthService.sendVerificationSMS(validatedData.phone);
    
    if (!verificationResult.success) {
      const response: AuthResponse = {
        success: false,
        message: `Account created but verification SMS failed: ${verificationResult.message}`
      };
      return NextResponse.json(response, { status: 500 });
    }

    const response: AuthResponse = {
      success: true,
      message: 'Account created successfully. Please check your phone for verification code.'
    };

    return NextResponse.json(response, { status: 201 });

  } catch (error) {
    console.error('Registration error:', error);
    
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