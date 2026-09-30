import mongoose, { Schema, Document, Model } from 'mongoose';

// Attack Surface Data Types
export interface IAttackSurfaceData extends Document {
  dataType: 'attack-surface';
  metadata: {
    organization: string;
    environment: string;
    risk_score: number;
  };
  domains: Array<{
    id: string;
    name: string;
    risk: 'low' | 'medium' | 'high';
    internet_facing: boolean;
    type: 'domain';
    ai_reasoning?: string[];
    discovered_at?: string;
  }>;
  subdomains: Array<{
    id: string;
    domain_id: string;
    name: string;
    ip: string;
    risk: 'low' | 'medium' | 'high';
    internet_facing: boolean;
    type: 'subdomain';
    ai_reasoning?: string[];
    discovered_at?: string;
  }>;
  ports: Array<{
    id: string;
    subdomain_id: string;
    port: number;
    protocol: string;
    risk: 'low' | 'medium' | 'high';
    type: 'port';
    ai_reasoning?: string[];
    discovered_at?: string;
  }>;
  services: Array<{
    id: string;
    port_id: string;
    name: string;
    version: string;
    risk: 'low' | 'medium' | 'high';
    cves: string[];
    ai_reasoning?: string[];
    type: 'service';
    discovered_at?: string;
  }>;
  relationships: {
    edges: Array<{ from: string; to: string }>;
  };
  createdAt: Date;
}

const AttackSurfaceSchema = new Schema<IAttackSurfaceData>({
  dataType: { type: String, default: 'attack-surface' },
  metadata: {
    organization: String,
    environment: String,
    risk_score: Number,
  },
  domains: [Schema.Types.Mixed],
  subdomains: [Schema.Types.Mixed],
  ports: [Schema.Types.Mixed],
  services: [Schema.Types.Mixed],
  relationships: {
    edges: [{ from: String, to: String }],
  },
  createdAt: { type: Date, default: Date.now },
});

const AttackSurfaceData: Model<IAttackSurfaceData> = 
  mongoose.models.AttackSurfaceData || 
  mongoose.model<IAttackSurfaceData>('AttackSurfaceData', AttackSurfaceSchema);

export default AttackSurfaceData;
