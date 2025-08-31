// lib/denial-analytics.ts
import { getDenialAnalytics } from './fhir';

export interface DenialPattern {
  code: string;
  display: string;
  count: number;
  totalAmount: number;
  averageAmount: number;
  topPayer: string;
  topClinic: string;
  trend: 'increasing' | 'decreasing' | 'stable';
  percentageOfTotal: number;
  lastOccurrence: string;
}

export interface DenialTrend {
  period: string;
  totalDenials: number;
  totalAmount: number;
  topCodes: string[];
  changeFromPrevious: number;
}

export interface PreventionAction {
  type: 'prior_auth' | 'coding_change' | 'documentation' | 'policy_update';
  description: string;
  impact: 'high' | 'medium' | 'low';
  implementation: string;
  estimatedSavings: number;
}

// Denial code mappings for better categorization
const DENIAL_CODE_MAPPINGS: Record<string, { display: string; category: string; prevention: string[] }> = {
  '1': { display: 'Service not covered', category: 'Coverage', prevention: ['Prior authorization', 'Verify benefits'] },
  '2': { display: 'Duplicate claim', category: 'Administrative', prevention: ['Claim scrubbing', 'Duplicate detection'] },
  '3': { display: 'Invalid diagnosis code', category: 'Coding', prevention: ['Coding validation', 'Documentation review'] },
  '4': { display: 'Missing documentation', category: 'Documentation', prevention: ['Documentation checklist', 'Staff training'] },
  '5': { display: 'Timely filing exceeded', category: 'Administrative', prevention: ['Filing deadlines', 'Process automation'] },
  '6': { display: 'Invalid provider', category: 'Administrative', prevention: ['Provider validation', 'Credentialing review'] },
  '7': { display: 'Invalid place of service', category: 'Coding', prevention: ['Place of service validation', 'Documentation review'] },
  '8': { display: 'Missing authorization', category: 'Coverage', prevention: ['Prior authorization', 'Authorization tracking'] },
  '9': { display: 'Invalid procedure code', category: 'Coding', prevention: ['Code validation', 'Documentation review'] },
  '10': { display: 'Missing or invalid date', category: 'Administrative', prevention: ['Date validation', 'Process automation'] }
};

export async function analyzeDenials(since: string, payer?: string): Promise<DenialPattern[]> {
  try {
    // Get denial data from FHIR
    const denialData = await getDenialAnalytics(since);
    
    if (!denialData.entry) {
      return [];
    }

    // Aggregate denial patterns
    const denialCounts: Record<string, {
      count: number;
      totalAmount: number;
      payers: Record<string, number>;
      clinics: Record<string, number>;
      lastOccurrence: string;
    }> = {};

    denialData.entry.forEach((entry: any) => {
      const eob = entry.resource;
      
      // Process each item's adjudication
      (eob.item || []).forEach((item: any) => {
        (item.adjudication || []).forEach((adj: any) => {
          if (adj.reason?.coding?.[0]?.code) {
            const code = adj.reason.coding[0].code;
            const display = adj.reason.coding[0].display || DENIAL_CODE_MAPPINGS[code]?.display || 'Unknown';
            const amount = adj.amount?.value || 0;
            const payerRef = eob.insurer?.reference || 'Unknown';
            const clinicRef = eob.provider?.reference || 'Unknown';
            const created = eob.created || '';

            if (!denialCounts[code]) {
              denialCounts[code] = {
                count: 0,
                totalAmount: 0,
                payers: {},
                clinics: {},
                lastOccurrence: ''
              };
            }

            denialCounts[code].count++;
            denialCounts[code].totalAmount += amount;
            denialCounts[code].payers[payerRef] = (denialCounts[code].payers[payerRef] || 0) + 1;
            denialCounts[code].clinics[clinicRef] = (denialCounts[code].clinics[clinicRef] || 0) + 1;
            
            if (created > denialCounts[code].lastOccurrence) {
              denialCounts[code].lastOccurrence = created;
            }
          }
        });
      });
    });

    // Convert to DenialPattern array
    const totalDenials = Object.values(denialCounts).reduce((sum, d) => sum + d.count, 0);
    
    const patterns: DenialPattern[] = Object.entries(denialCounts).map(([code, data]) => {
      const topPayer = Object.entries(data.payers)
        .sort(([,a], [,b]) => b - a)[0]?.[0] || 'Unknown';
      
      const topClinic = Object.entries(data.clinics)
        .sort(([,a], [,b]) => b - a)[0]?.[0] || 'Unknown';

      return {
        code,
        display: DENIAL_CODE_MAPPINGS[code]?.display || 'Unknown',
        count: data.count,
        totalAmount: data.totalAmount,
        averageAmount: data.totalAmount / data.count,
        topPayer,
        topClinic,
        trend: 'stable', // Will be calculated in trend analysis
        percentageOfTotal: (data.count / totalDenials) * 100,
        lastOccurrence: data.lastOccurrence
      };
    });

    // Sort by count descending
    return patterns.sort((a, b) => b.count - a.count);
  } catch (error) {
    console.error('Error analyzing denials:', error);
    throw new Error(`Failed to analyze denials: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function getDenialTrends(days: number = 90): Promise<DenialTrend[]> {
  try {
    const now = new Date();
    const periods = [];
    
    // Create 30-day periods
    for (let i = 0; i < Math.ceil(days / 30); i++) {
      const endDate = new Date(now);
      endDate.setDate(endDate.getDate() - (i * 30));
      
      const startDate = new Date(endDate);
      startDate.setDate(startDate.getDate() - 30);
      
      periods.push({
        start: startDate.toISOString(),
        end: endDate.toISOString(),
        label: `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`
      });
    }

    const trends: DenialTrend[] = [];
    
    for (let i = 0; i < periods.length; i++) {
      const period = periods[i];
      const patterns = await analyzeDenials(period.start);
      
      const totalDenials = patterns.reduce((sum, p) => sum + p.count, 0);
      const totalAmount = patterns.reduce((sum, p) => sum + p.totalAmount, 0);
      const topCodes = patterns.slice(0, 5).map(p => p.code);
      
      const changeFromPrevious = i > 0 ? 
        ((totalDenials - trends[i - 1].totalDenials) / trends[i - 1].totalDenials) * 100 : 0;

      trends.push({
        period: period.label,
        totalDenials,
        totalAmount,
        topCodes,
        changeFromPrevious
      });
    }

    return trends.reverse(); // Oldest first
  } catch (error) {
    console.error('Error getting denial trends:', error);
    throw new Error(`Failed to get denial trends: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function suggestPreventionActions(taskId: string, claimType?: string): Promise<PreventionAction[]> {
  try {
    // Analyze recent denials for similar claim types
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const patterns = await analyzeDenials(thirtyDaysAgo.toISOString());
    
    // Generate prevention actions based on top denial patterns
    const actions: PreventionAction[] = [];
    
    patterns.slice(0, 5).forEach((pattern, index) => {
      const mapping = DENIAL_CODE_MAPPINGS[pattern.code];
      if (mapping) {
        mapping.prevention.forEach((prevention, pIndex) => {
          actions.push({
            type: getPreventionType(prevention),
            description: `${prevention} for ${pattern.display} denials`,
            impact: index < 2 ? 'high' : index < 4 ? 'medium' : 'low',
            implementation: `Implement ${prevention.toLowerCase()} process within 30 days`,
            estimatedSavings: pattern.totalAmount * 0.3 // Assume 30% reduction
          });
        });
      }
    });

    // Add general prevention actions
    actions.push({
      type: 'policy_update',
      description: 'Implement denial prevention training program',
      impact: 'high',
      implementation: 'Schedule monthly training sessions for billing staff',
      estimatedSavings: 5000
    });

    return actions.sort((a, b) => {
      const impactOrder = { high: 3, medium: 2, low: 1 };
      return impactOrder[b.impact] - impactOrder[a.impact];
    });
  } catch (error) {
    console.error('Error suggesting prevention actions:', error);
    throw new Error(`Failed to suggest prevention actions: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

function getPreventionType(prevention: string): PreventionAction['type'] {
  if (prevention.toLowerCase().includes('authorization')) return 'prior_auth';
  if (prevention.toLowerCase().includes('coding') || prevention.toLowerCase().includes('code')) return 'coding_change';
  if (prevention.toLowerCase().includes('documentation') || prevention.toLowerCase().includes('training')) return 'documentation';
  return 'policy_update';
}

export function calculateDenialMetrics(patterns: DenialPattern[]) {
  const totalDenials = patterns.reduce((sum, p) => sum + p.count, 0);
  const totalAmount = patterns.reduce((sum, p) => sum + p.totalAmount, 0);
  const averageAmount = totalDenials > 0 ? totalAmount / totalDenials : 0;
  
  // Calculate denial rate (assuming we have total claims from somewhere)
  const estimatedTotalClaims = totalDenials * 10; // Rough estimate
  const denialRate = (totalDenials / estimatedTotalClaims) * 100;
  
  return {
    totalDenials,
    totalAmount,
    averageAmount,
    denialRate,
    topDenialCode: patterns[0]?.code || 'None',
    topDenialReason: patterns[0]?.display || 'None'
  };
}

