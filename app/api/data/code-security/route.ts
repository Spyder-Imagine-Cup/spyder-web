import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import CodeSecurityData from '@/lib/models/CodeSecurityData';
import { sendAgentMessage, isAzureConfigured } from '@/lib/azure-ai';

export async function GET() {
  try {
    // Get data from MongoDB
    await connectDB();
    const sampleData = await CodeSecurityData.findOne({ dataType: 'code-security' }).sort({ createdAt: -1 });

    if (sampleData) {
      return NextResponse.json({
        source: 'database',
        data: sampleData.scenarios,
      });
    }

    return NextResponse.json({
      source: 'empty',
      data: [],
    });
  } catch (error) {
    console.error('Code security API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch code security data' },
      { status: 500 }
    );
  }
}

// POST endpoint for AI-powered repo scanning
export async function POST(request: NextRequest) {
  try {
    const { repoUrl, prNumber } = await request.json();

    if (!repoUrl) {
      return NextResponse.json(
        { error: 'Repository URL is required' },
        { status: 400 }
      );
    }

    // Try AI first
    if (isAzureConfigured()) {
      try {
        const prompt = prNumber
          ? `Analyze GitHub repository ${repoUrl}, specifically PR #${prNumber}, for security vulnerabilities. Look for OWASP Top 10 issues, hardcoded secrets, and suspicious code patterns.`
          : `Analyze GitHub repository ${repoUrl} for security vulnerabilities. Look for OWASP Top 10 issues, hardcoded secrets, and suspicious code patterns.`;

        const aiResponse = await sendAgentMessage(prompt, 'code-auditor');

        if (aiResponse.success) {
          return NextResponse.json({
            source: 'ai',
            repoUrl,
            prNumber,
            data: aiResponse.message,
          });
        }
      } catch (aiError) {
        console.error('AI scan failed:', aiError);
      }
    }

    // Fallback to database
    await connectDB();
    const sampleData = await CodeSecurityData.findOne({ dataType: 'code-security' });

    return NextResponse.json({
      source: 'database',
      repoUrl,
      message: 'AI unavailable, showing sample data',
      data: sampleData?.scenarios || [],
    });
  } catch (error) {
    console.error('Code security scan error:', error);
    return NextResponse.json(
      { error: 'Failed to scan repository' },
      { status: 500 }
    );
  }
}
