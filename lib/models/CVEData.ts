import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICVEData extends Document {
  dataType: 'vulnerabilities';
  cves: Array<{
    id: string;
    cve_id: string;
    product: string;
    known_exploit: boolean;
    ai_predicted_risk: 'Low' | 'Medium' | 'High' | 'Critical';
    cvss_score?: number;
    exploit_probability: number;
    confidence: 'Low' | 'Medium' | 'High';
    published_date: string;
    factors: {
      exposure: 'Internet-facing' | 'Internal' | 'Restricted';
      asset_criticality: 'Production' | 'Staging' | 'Dev';
      attack_complexity: 'Low' | 'Medium' | 'High';
      privilege_required: 'None' | 'Low' | 'High';
      blast_radius: 'Single Service' | 'Multiple Services' | 'Full Network';
    };
    ai_reasoning: string;
    affected_assets: number;
    affected_asset_names: string[];
    first_seen: string;
    trend: 'increasing' | 'stable' | 'decreasing';
  }>;
  threatStats: {
    score: number;
    level: 'Low' | 'Medium' | 'High' | 'Critical';
    confidence: string;
    label?: string;
  };
  createdAt: Date;
}

const CVEDataSchema = new Schema<ICVEData>({
  dataType: { type: String, default: 'vulnerabilities' },
  cves: [Schema.Types.Mixed],
  threatStats: Schema.Types.Mixed,
  createdAt: { type: Date, default: Date.now },
});

const CVEData: Model<ICVEData> = 
  mongoose.models.CVEData || 
  mongoose.model<ICVEData>('CVEData', CVEDataSchema);

export default CVEData;
