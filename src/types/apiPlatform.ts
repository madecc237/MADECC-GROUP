export type ApiBillingModel = 'monthly' | 'annual' | 'metered' | 'one-time' | 'free-tier';
export type PaymentStatus = 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'EXPIRED' | 'REFUNDED';
export type EntitlementStatus = 'active' | 'suspended' | 'expired' | 'pending_approval';
export type PaymentMethod = 
  | 'mtn_momo' 
  | 'orange_money' 
  | 'visa_mastercard' 
  | 'bank_wire'
  | 'MTN_MOMO'
  | 'ORANGE_MONEY'
  | 'BANK_TRANSFER'
  | 'CARD';

export interface ApiProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  version: string;
  category: 'Civil Calculations' | 'Cost & Estimations' | 'Geotechnical' | 'Structural Engineering' | 'Data & Projects';
  documentationUrl?: string;
  basePrice: number;
  currency: string;
  billingModel: ApiBillingModel;
  defaultRateLimitPerMin: number;
  monthlyQuota: number;
  permissions: string[];
  enabled: boolean;
  requiresApproval: boolean;
  endpointPrefix: string;
  sampleRequest?: string;
  sampleResponse?: string;
  createdAt: string;
}

export interface ApiPlan {
  id: string;
  name: string; // e.g. "Developer", "Professional", "Business", "Enterprise", "Unlimited"
  slug: string;
  tagline: string;
  price: number;
  currency: string;
  billingCycle: 'monthly' | 'yearly';
  productIds: string[];
  permissions: string[];
  rateLimitPerMin: number;
  rateLimitPerHour: number;
  monthlyQuota: number; // 0 = unlimited with fair use
  maxApiKeys: number;
  features: string[];
  requiresApproval: boolean;
  isPopular?: boolean;
  active: boolean;
}

export interface ApiCustomer {
  id: string;
  email: string;
  fullName: string;
  companyName?: string;
  phone?: string;
  country?: string;
  status: 'active' | 'pending_verification' | 'suspended';
  createdAt: string;
  lastLoginAt?: string;
}

export interface ApiEntitlement {
  id: string;
  customerId: string;
  customerEmail: string;
  customerName: string;
  companyName?: string;
  planId: string;
  planName: string;
  productIds: string[];
  grantedPermissions: string[];
  status: EntitlementStatus;
  rateLimitPerMin: number;
  monthlyQuota: number;
  usedThisMonth: number;
  validFrom: string;
  validUntil: string;
  paymentId?: string;
  approvedBy?: string;
  approvedAt?: string;
  notes?: string;
}

export interface ApiKeyRecord {
  id: string;
  keyPrefix: string; // e.g. "krr_live_9f83..."
  keyName?: string;
  name?: string;
  customerId?: string;
  entitlementId?: string;
  permissions?: string[];
  createdAt: string;
  lastUsedAt?: string;
  expiresAt?: string;
  status: 'active' | 'revoked' | 'disabled' | 'ACTIVE' | 'REVOKED' | 'DISABLED';
  secretHash?: string;
  rateLimitPerMin?: number;
  monthlyQuota?: number;
  currentMonthUsage?: number;
  planId?: string;
}

export interface PaymentMethodConfig {
  id: string;
  type: 'mtn_momo' | 'orange_money' | 'visa_mastercard' | 'bank_wire';
  name: string;
  provider: string;
  accountNumbers: string[];
  accountName: string;
  instructions: string;
  currency: string;
  enabled: boolean;
  minAmount?: number;
  maxAmount?: number;
}

export interface PaymentProof {
  id: string;
  customerId?: string;
  customerEmail: string;
  customerName: string;
  planId: string;
  planName: string;
  productId?: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  transactionReference: string;
  payerName?: string;
  payerPhone: string;
  paymentDate?: string;
  paymentTime?: string;
  receiptUrl?: string;
  notes?: string;
  status: PaymentStatus;
  reviewerNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
  createdAt: string;
}

export interface ApiUsageLog {
  id: string;
  customerId: string;
  keyId: string;
  endpoint: string;
  method: string;
  responseStatus: number;
  latencyMs: number;
  requestSize: number;
  responseSize: number;
  ipHash: string;
  apiVersion: string;
  timestamp: string;
}

export interface ApiAuditLog {
  id: string;
  actor: string;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  details: string;
  timestamp: string;
  ipAddress?: string;
}
