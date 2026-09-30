import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICodeSecurityData extends Document {
  dataType: 'code-security';
  scenarios: Array<{
    id: string;
    label: string;
    context: {
      repository: string;
      pr_number: number;
      branch: string;
      status: 'Secure' | 'Issues Detected' | 'Blocked';
      commit_hash: string;
      author: {
        name: string;
        avatar_url: string;
      };
      stats: {
        total_issues: number;
        critical_issues: number;
        intent_risks: number;
      };
    };
    issues: Array<{
      id: string;
      type: 'Vulnerability' | 'Secret Exposure' | 'Suspicious Intent';
      severity: 'Low' | 'Medium' | 'High' | 'Critical';
      title: string;
      file: string;
      line: number;
      status: 'Open' | 'Resolved' | 'Ignored';
      intent_risk: 'Low' | 'Medium' | 'High';
      ai_reasoning: string;
      code_snippet: string;
      intent_analysis?: string;
      remediation_suggestion: string;
    }>;
  }>;
  createdAt: Date;
}

const CodeSecuritySchema = new Schema<ICodeSecurityData>({
  dataType: { type: String, default: 'code-security' },
  scenarios: [Schema.Types.Mixed],
  createdAt: { type: Date, default: Date.now },
});

const CodeSecurityData: Model<ICodeSecurityData> = 
  mongoose.models.CodeSecurityData || 
  mongoose.model<ICodeSecurityData>('CodeSecurityData', CodeSecuritySchema);

export default CodeSecurityData;
