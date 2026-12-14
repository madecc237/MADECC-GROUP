import {
  ApiProduct,
  ApiPlan,
  PaymentProof,
  ApiEntitlement,
  ApiKeyRecord,
  PaymentMethodConfig,
  ApiUsageLog
} from '../types/apiPlatform';
import { apiFetch } from '../lib/apiClient';

export const DEFAULT_API_PRODUCTS: ApiProduct[] = [
  {
    id: 'prod-boq',
    name: 'Automated BOQ Engine API',
    slug: 'boq-calculation-api',
    description: 'Generates parametric Bill of Quantities breakdown, materials scheduling, and labor estimations from project dimensions and finish tiers.',
    version: 'v1.4.0',
    category: 'Cost & Estimations',
    basePrice: 50000,
    currency: 'XAF',
    billingModel: 'monthly',
    defaultRateLimitPerMin: 60,
    monthlyQuota: 10000,
    permissions: ['boq:read', 'boq:calculate'],
    enabled: true,
    requiresApproval: false,
    endpointPrefix: '/api/v1/boq',
    sampleRequest: JSON.stringify({
      projectType: 'Commercial High-Rise',
      builtAreaSqm: 2400,
      floorsCount: 6,
      finishTier: 'Premium'
    }, null, 2),
    sampleResponse: JSON.stringify({
      success: true,
      totalEstimateXaf: 1080000000,
      breakdown: {
        earthwork: 65000000,
        substructureConcrete: 185000000,
        superstructureReinforcement: 340000000,
        masonry: 110000000,
        mepEngineering: 210000000,
        finishes: 170000000
      },
      contingency: 86400000,
      currency: 'XAF',
      calculatedAt: new Date().toISOString()
    }, null, 2),
    createdAt: '2026-01-15T00:00:00.000Z'
  },
  {
    id: 'prod-concrete',
    name: 'Concrete Volume & Mix Take-Off API',
    slug: 'concrete-calculation-api',
    description: 'Calculates exact structural concrete volumes (C25/30, C30/37), cement bags, coarse aggregate tons, sand, and water requirements with waste factors.',
    version: 'v1.2.0',
    category: 'Civil Calculations',
    basePrice: 35000,
    currency: 'XAF',
    billingModel: 'monthly',
    defaultRateLimitPerMin: 120,
    monthlyQuota: 25000,
    permissions: ['concrete:calculate', 'concrete:read'],
    enabled: true,
    requiresApproval: false,
    endpointPrefix: '/api/v1/concrete',
    sampleRequest: JSON.stringify({
      structuralElements: [
        { type: 'pad_footing', count: 18, lengthM: 2.2, widthM: 2.2, depthM: 0.6 },
        { type: 'columns', count: 24, lengthM: 0.4, widthM: 0.4, heightM: 3.5 },
        { type: 'slab', lengthM: 22, widthM: 14, thicknessM: 0.18 }
      ],
      concreteGrade: 'C25/30',
      wasteFactorPercent: 5
    }, null, 2),
    sampleResponse: JSON.stringify({
      success: true,
      totalVolumeM3: 144.5,
      materialRequirements: {
        cementBags50kg: 1012,
        sandCubicMeters: 72.3,
        gravelCubicMeters: 115.6,
        waterLiters: 26010
      },
      estimatedMaterialCostXaf: 18450000
    }, null, 2),
    createdAt: '2026-01-18T00:00:00.000Z'
  },
  {
    id: 'prod-reinforcement',
    name: 'Rebar & Steel Take-Off API',
    slug: 'reinforcement-calculation-api',
    description: 'High-precision structural steel schedules, bar bending schedules (BBS), tonnage calculations by diameter (HA8 to HA32), and tie-wire requirements.',
    version: 'v1.1.0',
    category: 'Structural Engineering',
    basePrice: 45000,
    currency: 'XAF',
    billingModel: 'monthly',
    defaultRateLimitPerMin: 60,
    monthlyQuota: 10000,
    permissions: ['reinforcement:calculate', 'reinforcement:read'],
    enabled: true,
    requiresApproval: false,
    endpointPrefix: '/api/v1/reinforcement',
    sampleRequest: JSON.stringify({
      concreteVolumeM3: 120,
      elementType: 'heavy_framed_building',
      densityKgPerM3: 110,
      preferredBarDiameters: [10, 12, 16, 20]
    }, null, 2),
    sampleResponse: JSON.stringify({
      success: true,
      totalSteelWeightKg: 13200,
      totalTonnage: 13.2,
      breakdownByDiameter: {
        ha10_kg: 2640,
        ha12_kg: 3960,
        ha16_kg: 4620,
        ha20_kg: 1980
      },
      bindingWireKg: 132,
      estimatedSteelCostXaf: 11880000
    }, null, 2),
    createdAt: '2026-01-20T00:00:00.000Z'
  },
  {
    id: 'prod-rates',
    name: 'Central Africa Construction Rates API',
    slug: 'construction-rates-api',
    description: 'Live verified market rates for cement, rebar, gravel, sand, timber, heavy equipment rental, and certified artisan labor in Yaoundé, Douala, and Kribi.',
    version: 'v2.0.0',
    category: 'Cost & Estimations',
    basePrice: 60000,
    currency: 'XAF',
    billingModel: 'monthly',
    defaultRateLimitPerMin: 180,
    monthlyQuota: 50000,
    permissions: ['costs:read'],
    enabled: true,
    requiresApproval: false,
    endpointPrefix: '/api/v1/costs',
    sampleRequest: JSON.stringify({
      region: 'Centre (Yaoundé)',
      category: 'materials_and_labor'
    }, null, 2),
    sampleResponse: JSON.stringify({
      success: true,
      region: 'Yaoundé',
      updatedAt: '2026-05-18T08:00:00.000Z',
      rates: {
        cementBag42_5_XAF: 4850,
        rebarFeE500_Ton_XAF: 890000,
        riverSand_m3_XAF: 14500,
        crushedGravel_15_25_m3_XAF: 22000,
        masonLabor_Day_XAF: 9000,
        steelFixer_Day_XAF: 10000,
        excavatorRental_Hour_XAF: 45000
      }
    }, null, 2),
    createdAt: '2026-02-01T00:00:00.000Z'
  }
];

export const DEFAULT_API_PLANS: ApiPlan[] = [
  {
    id: 'plan-dev',
    name: 'Developer Starter',
    slug: 'developer',
    tagline: 'Ideal for independent engineers, architects, and mobile app prototypes.',
    price: 35000,
    currency: 'XAF',
    billingCycle: 'monthly',
    productIds: ['prod-boq', 'prod-concrete'],
    permissions: ['boq:read', 'boq:calculate', 'concrete:calculate', 'concrete:read'],
    rateLimitPerMin: 60,
    rateLimitPerHour: 1500,
    monthlyQuota: 10000,
    maxApiKeys: 2,
    features: [
      'Access to Automated BOQ & Concrete APIs',
      '10,000 requests / month',
      '60 requests / minute rate limit',
      '2 Active API Keys',
      'cURL, TypeScript & Python SDKs',
      'Community & Email Support'
    ],
    requiresApproval: false,
    active: true
  },
  {
    id: 'plan-pro',
    name: 'Professional Engineering',
    slug: 'professional',
    tagline: 'Full calculation suite for engineering consultancies and project firms.',
    price: 95000,
    currency: 'XAF',
    billingCycle: 'monthly',
    productIds: ['prod-boq', 'prod-concrete', 'prod-reinforcement', 'prod-rates'],
    permissions: ['boq:read', 'boq:calculate', 'concrete:calculate', 'concrete:read', 'reinforcement:calculate', 'reinforcement:read', 'costs:read'],
    rateLimitPerMin: 180,
    rateLimitPerHour: 5000,
    monthlyQuota: 50000,
    maxApiKeys: 5,
    features: [
      'All 4 Core APIs (BOQ, Concrete, Rebar, Real-time Market Rates)',
      '50,000 requests / month',
      '180 requests / minute rate limit',
      '5 Active API Keys with scoped permissions',
      'Webhooks for Async Take-Off jobs',
      'Dedicated technical engineer liaison'
    ],
    requiresApproval: false,
    isPopular: true,
    active: true
  },
  {
    id: 'plan-enterprise',
    name: 'Enterprise Conglomerate',
    slug: 'enterprise',
    tagline: 'High-throughput infrastructure pipeline for tier-1 contractors & ERP systems.',
    price: 280000,
    currency: 'XAF',
    billingCycle: 'monthly',
    productIds: ['prod-boq', 'prod-concrete', 'prod-reinforcement', 'prod-rates'],
    permissions: ['*'],
    rateLimitPerMin: 600,
    rateLimitPerHour: 20000,
    monthlyQuota: 250000,
    maxApiKeys: 20,
    features: [
      'Unlimited API Endpoint Access',
      '250,000 requests / month with burst auto-scale',
      '600 requests / minute high-throughput quota',
      '20 Active API Keys with granular IP Whitelisting',
      'SLA: 99.95% Uptime Guarantee',
      'Custom ERP integrations & Dedicated Account Manager'
    ],
    requiresApproval: true,
    active: true
  }
];

export const DEFAULT_PAYMENT_METHODS: PaymentMethodConfig[] = [
  {
    id: 'pm-mtn',
    type: 'mtn_momo',
    name: 'MTN Mobile Money',
    provider: 'MTN Cameroon',
    accountNumbers: ['+237 671 063 511', '+237 683 316 486', '+237 671 289 643'],
    accountName: 'KRR GROUP SARL / KASAH RODRICK REBOYA',
    instructions: 'Dial *126# -> Transfer to any of the official merchant numbers above -> Save SMS transaction ID and capture screenshot.',
    currency: 'XAF',
    enabled: true,
    minAmount: 5000,
    maxAmount: 5000000
  },
  {
    id: 'pm-orange',
    type: 'orange_money',
    name: 'Orange Money',
    provider: 'Orange Cameroun',
    accountNumbers: ['+237 689 115 595', '+237 640 194 505'],
    accountName: 'KRR GROUP ENGINEERING / KASAH RODRICK REBOYA',
    instructions: 'Dial #150# -> Option 1 (Transfert d\'argent) to our registered merchant numbers -> Save transaction reference.',
    currency: 'XAF',
    enabled: true,
    minAmount: 5000,
    maxAmount: 5000000
  },
  {
    id: 'pm-card',
    type: 'visa_mastercard',
    name: 'Visa / Mastercard / International Card',
    provider: 'PCI Compliant Secure Gateway',
    accountNumbers: ['KRR Merchant ID: KRR-INTL-9042'],
    accountName: 'KRR Group Corporate Gateway',
    instructions: 'Pay instantly via tokenized 3D-Secure credit or debit card checkout.',
    currency: 'XAF',
    enabled: true,
    minAmount: 10000,
    maxAmount: 10000000
  }
];

export class ApiPlatformService {
  private products: ApiProduct[] = [...DEFAULT_API_PRODUCTS];
  private plans: ApiPlan[] = [...DEFAULT_API_PLANS];
  private paymentMethods: PaymentMethodConfig[] = [...DEFAULT_PAYMENT_METHODS];
  private paymentProofs: PaymentProof[] = [];
  private entitlements: ApiEntitlement[] = [];
  private apiKeys: ApiKeyRecord[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const savedProds = localStorage.getItem('krr_api_products');
      if (savedProds) this.products = JSON.parse(savedProds);

      const savedPlans = localStorage.getItem('krr_api_plans');
      if (savedPlans) this.plans = JSON.parse(savedPlans);

      const savedProofs = localStorage.getItem('krr_payment_proofs');
      if (savedProofs) this.paymentProofs = JSON.parse(savedProofs);

      const savedEntitlements = localStorage.getItem('krr_api_entitlements');
      if (savedEntitlements) this.entitlements = JSON.parse(savedEntitlements);

      const savedKeys = localStorage.getItem('krr_api_keys');
      if (savedKeys) this.apiKeys = JSON.parse(savedKeys);
    } catch (e) {}
  }

  private persist() {
    try {
      localStorage.setItem('krr_api_products', JSON.stringify(this.products));
      localStorage.setItem('krr_api_plans', JSON.stringify(this.plans));
      localStorage.setItem('krr_payment_proofs', JSON.stringify(this.paymentProofs));
      localStorage.setItem('krr_api_entitlements', JSON.stringify(this.entitlements));
      localStorage.setItem('krr_api_keys', JSON.stringify(this.apiKeys));
    } catch (e) {}
  }

  // --- PRODUCTS ---
  public async getProducts(): Promise<ApiProduct[]> {
    try {
      const res = await apiFetch('/api/developer/products');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          this.products = data;
          this.persist();
          return data;
        }
      }
    } catch (e) {}
    return this.products;
  }

  // --- PLANS ---
  public async getPlans(): Promise<ApiPlan[]> {
    try {
      const res = await apiFetch('/api/developer/plans');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          this.plans = data;
          this.persist();
          return data;
        }
      }
    } catch (e) {}
    return this.plans;
  }

  // --- PAYMENT METHODS ---
  public getPaymentMethods(): PaymentMethodConfig[] {
    return this.paymentMethods;
  }

  // --- SUBMIT PAYMENT PROOF ---
  public async submitPaymentProof(proofData: Omit<PaymentProof, 'id' | 'status' | 'createdAt'>): Promise<PaymentProof> {
    const proofId = `PRF-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newProof: PaymentProof = {
      ...proofData,
      id: proofId,
      status: 'UNDER_REVIEW',
      createdAt: new Date().toISOString()
    };

    this.paymentProofs.unshift(newProof);
    this.persist();

    // Call server endpoint
    try {
      await apiFetch('/api/developer/payment/proof-submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProof)
      });
    } catch (e) {}

    return newProof;
  }

  // --- ADMIN: GET ALL PAYMENT PROOFS ---
  public async getPaymentProofs(sessionKey?: string): Promise<PaymentProof[]> {
    try {
      const headers: Record<string, string> = {};
      if (sessionKey) headers['x-command-key'] = sessionKey;
      const res = await apiFetch('/api/executive/api-platform/payments', { headers });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          this.paymentProofs = data;
          this.persist();
          return data;
        }
      }
    } catch (e) {}
    return this.paymentProofs;
  }

  // --- ADMIN: APPROVE PAYMENT PROOF & ISSUE ENTITLEMENT ---
  public async approvePaymentProof(proofId: string, reviewerNotes = 'Verified by Executive Office', sessionKey?: string): Promise<{
    proof: PaymentProof;
    entitlement: ApiEntitlement;
    generatedApiKey: { keyPrefix: string; plaintextSecret: string };
  }> {
    const proof = this.paymentProofs.find(p => p.id === proofId);
    if (!proof) throw new Error('Payment proof not found.');

    proof.status = 'APPROVED';
    proof.reviewedAt = new Date().toISOString();
    proof.reviewerNotes = reviewerNotes;

    const plan = this.plans.find(p => p.id === proof.planId) || this.plans[0];
    const entitlementId = `ENT-${Date.now()}`;
    const validFrom = new Date();
    const validUntil = new Date();
    validUntil.setMonth(validUntil.getMonth() + 1);

    const entitlement: ApiEntitlement = {
      id: entitlementId,
      customerId: proof.customerId,
      customerEmail: proof.customerEmail,
      customerName: proof.customerName,
      planId: plan.id,
      planName: plan.name,
      productIds: plan.productIds,
      grantedPermissions: plan.permissions,
      status: 'active',
      rateLimitPerMin: plan.rateLimitPerMin,
      monthlyQuota: plan.monthlyQuota,
      usedThisMonth: 0,
      validFrom: validFrom.toISOString(),
      validUntil: validUntil.toISOString(),
      paymentId: proof.id,
      approvedAt: new Date().toISOString()
    };

    this.entitlements.unshift(entitlement);

    // Generate initial live API Key
    const keyPrefix = `krr_live_${Math.random().toString(36).substring(2, 8)}`;
    const secretSuffix = Array.from({ length: 24 }, () => Math.floor(Math.random() * 36).toString(36)).join('');
    const fullKey = `${keyPrefix}_${secretSuffix}`;

    const keyRecord: ApiKeyRecord = {
      id: `KEY-${Date.now()}`,
      keyPrefix,
      keyName: `${plan.name} Primary Key`,
      customerId: proof.customerId,
      entitlementId,
      permissions: plan.permissions,
      createdAt: new Date().toISOString(),
      status: 'active'
    };

    this.apiKeys.unshift(keyRecord);
    this.persist();

    // Server-side sync
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (sessionKey) headers['x-command-key'] = sessionKey;
      await apiFetch(`/api/executive/api-platform/payments/${proofId}/approve`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          notes: reviewerNotes,
          entitlement,
          apiKeyRecord: keyRecord,
          plaintextKey: fullKey
        })
      });
    } catch (e) {}

    return {
      proof,
      entitlement,
      generatedApiKey: { keyPrefix, plaintextSecret: fullKey }
    };
  }

  // --- ADMIN: REJECT PAYMENT PROOF ---
  public async rejectPaymentProof(proofId: string, reason: string, sessionKey?: string): Promise<PaymentProof> {
    const proof = this.paymentProofs.find(p => p.id === proofId);
    if (!proof) throw new Error('Payment proof not found.');

    proof.status = 'REJECTED';
    proof.reviewedAt = new Date().toISOString();
    proof.rejectionReason = reason;
    this.persist();

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (sessionKey) headers['x-command-key'] = sessionKey;
      await apiFetch(`/api/executive/api-platform/payments/${proofId}/reject`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ reason })
      });
    } catch (e) {}

    return proof;
  }

  // --- DEVELOPER: GET MY ENTITLEMENTS & KEYS ---
  public getMyEntitlements(customerEmail: string): ApiEntitlement[] {
    return this.entitlements.filter(e => e.customerEmail.toLowerCase() === customerEmail.toLowerCase());
  }

  public getMyApiKeys(customerId: string): ApiKeyRecord[] {
    return this.apiKeys.filter(k => k.customerId === customerId);
  }

  // --- DEVELOPER: GENERATE NEW KEY ---
  public async generateApiKey(customerId: string, entitlementId: string, keyName: string): Promise<{
    record: ApiKeyRecord;
    plaintextSecret: string;
  }> {
    const keyPrefix = `krr_live_${Math.random().toString(36).substring(2, 8)}`;
    const secretSuffix = Array.from({ length: 24 }, () => Math.floor(Math.random() * 36).toString(36)).join('');
    const fullKey = `${keyPrefix}_${secretSuffix}`;

    const entitlement = this.entitlements.find(e => e.id === entitlementId);

    const record: ApiKeyRecord = {
      id: `KEY-${Date.now()}`,
      keyPrefix,
      keyName: keyName || 'Developer Key',
      name: keyName || 'Developer Key',
      customerId,
      entitlementId,
      permissions: entitlement?.grantedPermissions || ['boq:read'],
      rateLimitPerMin: entitlement?.rateLimitPerMin || 120,
      monthlyQuota: entitlement?.monthlyQuota || 100000,
      currentMonthUsage: 0,
      createdAt: new Date().toISOString(),
      status: 'active'
    };

    this.apiKeys.unshift(record);
    this.persist();

    try {
      await apiFetch('/api/developer/keys/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ record, plaintextSecret: fullKey })
      });
    } catch (e) {}

    return { record, plaintextSecret: fullKey };
  }

  // --- DEVELOPER: REVOKE KEY ---
  public async revokeApiKey(keyId: string): Promise<boolean> {
    const key = this.apiKeys.find(k => k.id === keyId);
    if (key) {
      key.status = 'revoked';
      this.persist();
    }
    try {
      await apiFetch(`/api/developer/keys/${keyId}/revoke`, { method: 'POST' });
    } catch (e) {}
    return true;
  }

  // --- EXECUTE CALCULATION TEST ---
  public async executeCalculation(endpoint: string, apiKey: string, payload: any): Promise<any> {
    const res = await apiFetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'X-KRR-Client': 'DeveloperPortal-Console'
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    return {
      status: res.status,
      ok: res.ok,
      data
    };
  }
}

export const apiPlatformService = new ApiPlatformService();
