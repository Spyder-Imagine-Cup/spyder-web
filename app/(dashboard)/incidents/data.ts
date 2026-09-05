export interface TimelineNode {
  id: string;
  label: string;
  type: 'request' | 'gateway' | 'service' | 'database' | 'code';
  status: 'normal' | 'suspicious' | 'compromised';
  timestamp: string;
  details: {
    key: string;
    value: string;
  }[];
  codeContext?: {
    file: string;
    function: string;
    line: number;
    snippet: string;
  };
}

export interface IncidentReplayData {
  id: string;
  type: string;
  service: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  time_detected: string;
  description: string;
  ai_analysis: string;
  timeline: TimelineNode[];
}

export const mockIncidentData: IncidentReplayData = {
  id: "INC-2024-091",
  type: "Authentication Bypass",
  service: "auth-service",
  severity: "Critical",
  time_detected: "2024-05-12 14:32:05 UTC",
  description: "An external request successfully bypassed authentication middleware using a debug header override.",
  ai_analysis: "The request bypassed authentication due to a hardcoded debug header pattern (`X-Debug-Root`). This condition allowed unauthorized access without credential validation. The logic failure occurred in the `authMiddleware.js` file where a development backdoor was left active in production.",
  timeline: [
    {
      id: "node-1",
      label: "Incoming Request",
      type: "request",
      status: "normal",
      timestamp: "14:32:05.102",
      details: [
        { key: "IP", value: "203.0.113.42" },
        { key: "Method", value: "POST /admin/reset-db" },
        { key: "Headers", value: "X-Debug-Root: super_secret_override" }
      ]
    },
    {
      id: "node-2",
      label: "API Gateway",
      type: "gateway",
      status: "normal",
      timestamp: "14:32:05.125",
      details: [
        { key: "Route", value: "/auth/v1/admin" },
        { key: "Rate Limit", value: "Pass" }
      ]
    },
    {
      id: "node-3",
      label: "Auth Middleware",
      type: "service",
      status: "suspicious",
      timestamp: "14:32:05.140",
      details: [
        { key: "Logic", value: "Header Check" },
        { key: "Outcome", value: "Bypass Triggered" }
      ]
    },
    {
      id: "node-4",
      label: "Business Logic",
      type: "service",
      status: "compromised",
      timestamp: "14:32:05.155",
      details: [
        { key: "Action", value: "Admin Privileges Granted" },
        { key: "User Context", value: "system-root" }
      ]
    },
    {
      id: "node-5",
      label: "Code Execution",
      type: "code",
      status: "compromised",
      timestamp: "14:32:05.158",
      details: [
        { key: "File", value: "authMiddleware.js" },
        { key: "Line", value: "142" }
      ],
      codeContext: {
        file: "authMiddleware.js",
        function: "validateRequest()",
        line: 142,
        snippet: `140:   if (req.headers['x-api-key'] === VALID_API_KEY) {
141:     next();
142:   } else if (req.headers['x-debug-root'] === "super_secret_override") {
143:     // VULNERABILITY: Bypass auth
144:     console.log("Root override accessing system...");
145:     next();
146:   } else {`
      }
    }
  ]
};
