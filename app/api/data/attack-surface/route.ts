import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import AttackSurfaceData from '@/lib/models/AttackSurfaceData';
import { sendAgentMessage, isAzureConfigured } from '@/lib/azure-ai';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const domain = searchParams.get('domain');

    // If domain provided, try AI first
    if (domain && isAzureConfigured()) {
      try {
        const aiResponse = await sendAgentMessage(
          `Perform reconnaissance on domain: ${domain}. Find subdomains, exposed ports, services, and potential vulnerabilities.`,
          'threat-hunter'
        );

        if (aiResponse.success && aiResponse.message) {
          return NextResponse.json({
            source: 'ai',
            data: aiResponse.message,
          });
        }
      } catch (aiError) {
        console.error('AI request failed, falling back to database:', aiError);
      }
    }

    // Fallback: Get data from MongoDB
    await connectDB();
    const sampleData = await AttackSurfaceData.findOne({ dataType: 'attack-surface' }).sort({ createdAt: -1 });

    if (sampleData) {
      return NextResponse.json({
        source: 'database',
        data: {
          metadata: sampleData.metadata,
          domains: sampleData.domains,
          subdomains: sampleData.subdomains,
          ports: sampleData.ports,
          services: sampleData.services,
          relationships: sampleData.relationships,
        },
      });
    }

    // If no data in DB, return empty structure
    return NextResponse.json({
      source: 'empty',
      data: {
        metadata: { organization: 'Not configured', environment: 'N/A', risk_score: 0 },
        domains: [],
        subdomains: [],
        ports: [],
        services: [],
        relationships: { edges: [] },
      },
    });
  } catch (error) {
    console.error('Attack surface API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch attack surface data' },
      { status: 500 }
    );
  }
}

// POST endpoint for AI-powered domain scanning
export async function POST(request: NextRequest) {
  try {
    const { domain } = await request.json();

    if (!domain) {
      return NextResponse.json(
        { error: 'Domain is required' },
        { status: 400 }
      );
    }

    // Try AI first
    if (isAzureConfigured()) {
      try {
        const aiResponse = await sendAgentMessage(
          `Perform security reconnaissance on domain: ${domain}. Identify subdomains, open ports, running services, and security vulnerabilities. Format the response as structured data.`,
          'threat-hunter'
        );

        if (aiResponse.success) {
          return NextResponse.json({
            source: 'ai',
            domain,
            data: aiResponse.message,
          });
        }
      } catch (aiError) {
        console.error('AI scan failed:', aiError);
      }
    }

    // Fallback to database
    await connectDB();
    const sampleData = await AttackSurfaceData.findOne({ dataType: 'attack-surface' });

    return NextResponse.json({
      source: 'database',
      domain,
      message: 'AI unavailable, showing sample data',
      data: sampleData || null,
    });
  } catch (error) {
    console.error('Attack surface scan error:', error);
    return NextResponse.json(
      { error: 'Failed to scan domain' },
      { status: 500 }
    );
  }
}
