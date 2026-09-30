import { DefaultAzureCredential } from "@azure/identity";
import { AIProjectClient } from "@azure/ai-projects";

// Agent types for routing
export type AgentType = 'threat-hunter' | 'cve-analyst' | 'code-auditor';

// Configuration
const projectEndpoint = process.env.AZURE_AIPROJECT_ENDPOINT || "";
const agentName = process.env.AZURE_AGENT_NAME || "spyder-ciso-workflow";

// Lazy initialization of the client
let projectClient: AIProjectClient | null = null;

function getProjectClient(): AIProjectClient {
  if (!projectClient) {
    if (!projectEndpoint) {
      throw new Error("AZURE_AIPROJECT_ENDPOINT is not configured");
    }
    projectClient = new AIProjectClient(projectEndpoint, new DefaultAzureCredential());
  }
  return projectClient;
}

// Agent-specific message templates
const agentPrompts: Record<AgentType, (message: string) => string> = {
  'threat-hunter': (message) => 
    `You are Threat Hunter, a cybersecurity reconnaissance specialist. Analyze the following target for security reconnaissance: ${message}. 
    Provide information about subdomains, exposed ports, services, and potential vulnerabilities.`,
  
  'cve-analyst': (message) => 
    `You are CVE Analyst, a vulnerability research specialist. Analyze the following for CVE information and security vulnerabilities: ${message}. 
    Provide CVE IDs, CVSS scores, exploit availability, and remediation recommendations.`,
  
  'code-auditor': (message) => 
    `You are Code Auditor, a code security specialist. Analyze the following for security issues: ${message}. 
    Look for OWASP Top 10 vulnerabilities, insecure patterns, and provide remediation suggestions.`,
};

export interface AgentResponse {
  success: boolean;
  message: string;
  data?: unknown;
  error?: string;
}

/**
 * Send a message to the Azure AI agent workflow
 */
export async function sendAgentMessage(
  message: string,
  agentType: AgentType
): Promise<AgentResponse> {
  try {
    const client = getProjectClient();
    
    // Get the workflow agent
    const workflow = await client.agents.getAgent(agentName);
    
    // Create the prompt based on agent type
    const prompt = agentPrompts[agentType](message);
    
    // Create a thread for the conversation
    const thread = await client.agents.createThread();
    
    // Add the user message
    await client.agents.createMessage(thread.id, {
      role: "user",
      content: prompt,
    });
    
    // Run the agent
    const run = await client.agents.createRun(thread.id, workflow.id);
    
    // Poll for completion
    let runStatus = await client.agents.getRun(thread.id, run.id);
    while (runStatus.status === "queued" || runStatus.status === "in_progress") {
      await new Promise(resolve => setTimeout(resolve, 1000));
      runStatus = await client.agents.getRun(thread.id, run.id);
    }
    
    if (runStatus.status !== "completed") {
      throw new Error(`Run failed with status: ${runStatus.status}`);
    }
    
    // Get the response messages
    const messages = await client.agents.listMessages(thread.id);
    const assistantMessages = messages.data.filter(m => m.role === "assistant");
    
    if (assistantMessages.length === 0) {
      throw new Error("No response from agent");
    }
    
    // Extract text content from the last assistant message
    const lastMessage = assistantMessages[0];
    let responseText = "";
    
    for (const content of lastMessage.content) {
      if (content.type === "text") {
        responseText += content.text.value;
      }
    }
    
    return {
      success: true,
      message: responseText,
    };
  } catch (error) {
    console.error("Azure AI Agent error:", error);
    
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    
    // Return a structured error response
    return {
      success: false,
      message: "",
      error: errorMessage,
    };
  }
}

/**
 * Check if Azure AI is properly configured
 */
export function isAzureConfigured(): boolean {
  return !!(process.env.AZURE_AIPROJECT_ENDPOINT && process.env.AZURE_AGENT_NAME);
}
