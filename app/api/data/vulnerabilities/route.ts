import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import CVEData from '@/lib/models/CVEData';
import { sendAgentMessage, isAzureConfigured } from '@/lib/azure-ai';

export async function GET() {
  try {
    // Get data from MongoDB
    await connectDB();
    const sampleData = await CVEData.findOne({ dataType: 'vulnerabilities' }).sort({ createdAt: -1 });

    if (sampleData) {
      return NextResponse.json({
        source: 'database',
        data: {
          cves: sampleData.cves,
          threatStats: sampleData.threatStats,
        },
      });
    }

    return NextResponse.json({
      source: 'empty',
      data: {
        cves: [],
        threatStats: { score: 0, level: 'Low', confidence: '0%' },
      },
    });
  } catch (error) {
    console.error('Vulnerabilities API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch vulnerability data' },
      { status: 500 }
    );
  }
}

// POST endpoint for AI-powered CVE/software analysis
export async function POST(request: NextRequest) {
  try {
    const { query } = await request.json();

    if (!query) {
      return NextResponse.json(
        { error: 'Search query is required' },
        { status: 400 }
      );
    }

    // Try AI first
    if (isAzureConfigured()) {
      try {
        const aiResponse = await sendAgentMessage(
          `Analyze security vulnerabilities for: ${query}. If it's a CVE ID, provide details about the vulnerability. If it's a software name, find known CVEs affecting it. Include CVSS scores, exploit availability, and remediation recommendations.`,
          'cve-analyst'
        );

        if (aiResponse.success) {
          return NextResponse.json({
            source: 'ai',
            query,
            data: aiResponse.message,
          });
        }
      } catch (aiError) {
        console.error('AI analysis failed:', aiError);
      }
    }

    // Fallback to database - filter by query if possible
    await connectDB();
    const sampleData = await CVEData.findOne({ dataType: 'vulnerabilities' });

    let filteredCves = sampleData?.cves || [];
    if (query && sampleData?.cves) {
      const queryLower = query.toLowerCase();
      filteredCves = sampleData.cves.filter(
        (cve: { cve_id: string; product: string }) =>
          cve.cve_id.toLowerCase().includes(queryLower) ||
          cve.product.toLowerCase().includes(queryLower)
      );
    }

    return NextResponse.json({
      source: 'database',
      query,
      message: 'AI unavailable, showing sample data',
      data: {
        cves: filteredCves,
        threatStats: sampleData?.threatStats || { score: 0, level: 'Low', confidence: '0%' },
      },
    });
  } catch (error) {
    console.error('Vulnerability analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze vulnerabilities' },
      { status: 500 }
    );
  }
}
