import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/lib/models/User';
import Onboarding from '@/lib/models/Onboarding';

export async function POST(request: NextRequest) {
  try {
    const { userId, ...onboardingData } = await request.json();

    // Validate input
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    if (!onboardingData.companyName || !onboardingData.primaryDomain) {
      return NextResponse.json(
        { error: 'Company name and primary domain are required' },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if onboarding already exists for this user
    const existingOnboarding = await Onboarding.findOne({ userId });
    
    if (existingOnboarding) {
      // Update existing onboarding
      Object.assign(existingOnboarding, onboardingData);
      await existingOnboarding.save();
    } else {
      // Create new onboarding record
      await Onboarding.create({
        userId,
        ...onboardingData,
      });
    }

    // Mark user onboarding as completed
    user.onboardingCompleted = true;
    await user.save();

    return NextResponse.json({
      message: 'Onboarding completed successfully',
      success: true,
    });
  } catch (error) {
    console.error('Onboarding error:', error);
    return NextResponse.json(
      { error: 'Failed to save onboarding data. Please try again.' },
      { status: 500 }
    );
  }
}
