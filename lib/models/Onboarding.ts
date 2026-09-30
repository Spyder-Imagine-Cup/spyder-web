import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IOnboarding extends Document {
  userId: Types.ObjectId;
  companyName: string;
  cisoName: string;
  techStack: string[];
  cloudProvider: string[];
  compliance: string[];
  criticalAssets: string;
  primaryDomain: string;
  githubConnected: boolean;
  repositories: string[];
  createdAt: Date;
}

const OnboardingSchema = new Schema<IOnboarding>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  companyName: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
  },
  cisoName: {
    type: String,
    trim: true,
    default: '',
  },
  techStack: {
    type: [String],
    default: [],
  },
  cloudProvider: {
    type: [String],
    default: [],
  },
  compliance: {
    type: [String],
    default: [],
  },
  criticalAssets: {
    type: String,
    default: '',
  },
  primaryDomain: {
    type: String,
    required: [true, 'Primary domain is required'],
    trim: true,
  },
  githubConnected: {
    type: Boolean,
    default: false,
  },
  repositories: {
    type: [String],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Prevent model recompilation in development
const Onboarding: Model<IOnboarding> = mongoose.models.Onboarding || mongoose.model<IOnboarding>('Onboarding', OnboardingSchema);

export default Onboarding;
