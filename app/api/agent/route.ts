import { NextRequest, NextResponse } from 'next/server';
import { sendAgentMessage, isAzureConfigured, AgentType } from '@/lib/azure-ai';

interface AgentRequest {
  message: string;
  agentType: AgentType;
  context?: Record<string, unknown>;
}

export async function POST(request: NextRequest) {
  try {
    // Check if Azure is configured
    if (!isAzureConfigured()) {
      return NextResponse.json(
        { 
          error: 'Azure AI is not configured. Please set AZURE_AIPROJECT_ENDPOINT and AZURE_AGENT_NAME in .env.local',
          configured: false 
        },
        { status: 503 }
      );
    }

    const body: AgentRequest = await request.json();
    const { message, agentType, context } = body;

    // Validate input
    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    if (!agentType || !['threat-hunter', 'cve-analyst', 'code-auditor'].includes(agentType)) {
      return NextResponse.json(
        { error: 'Valid agentType is required: threat-hunter, cve-analyst, or code-auditor' },
        { status: 400 }
      );
    }

    // Add context to message if provided
    let enrichedMessage = message;
    if (context && Object.keys(context).length > 0) {
      enrichedMessage = `${message}\n\nAdditional context: ${JSON.stringify(context)}`;
    }

    // Call the Azure AI agent
    const response = await sendAgentMessage(enrichedMessage, agentType);

    if (!response.success) {
      return NextResponse.json(
        { 
          error: response.error || 'Agent request failed',
          success: false 
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: response.message,
      agentType,
    });
  } catch (error) {
    console.error('Agent API error:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    
    return NextResponse.json(
      { error: errorMessage, success: false },
      { status: 500 }
    );
  }
}
