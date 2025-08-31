// lib/bulk-export.ts
import { initiateBulkExport, FHIRError } from './fhir';

export interface BulkExportJob {
  id: string;
  status: 'requested' | 'in-progress' | 'completed' | 'failed';
  resourceTypes: string[];
  since?: string;
  output: string[];
  expiresAt: string;
  createdAt: string;
  completedAt?: string;
  errorMessage?: string;
  progress?: number;
}

export interface ExportSchedule {
  id: string;
  name: string;
  resourceTypes: string[];
  frequency: 'daily' | 'weekly' | 'monthly';
  time: string; // HH:mm format
  enabled: boolean;
  lastRun?: string;
  nextRun?: string;
  retentionDays: number;
}

export interface ExportConfig {
  baseUrl: string;
  maxConcurrentExports: number;
  defaultRetentionDays: number;
  supportedResourceTypes: string[];
  maxExportSize: number; // in MB
}

// Default export configuration
export const DEFAULT_EXPORT_CONFIG: ExportConfig = {
  baseUrl: process.env.NEXT_PUBLIC_FHIR_BASE || "/fhir",
  maxConcurrentExports: 3,
  defaultRetentionDays: 30,
  supportedResourceTypes: [
    'ExplanationOfBenefit',
    'Patient', 
    'Encounter',
    'Claim',
    'Task',
    'Organization',
    'Practitioner'
  ],
  maxExportSize: 1000 // 1GB
};

// In-memory storage for export jobs (in production, use database)
const exportJobs = new Map<string, BulkExportJob>();
const exportSchedules = new Map<string, ExportSchedule>();

export async function createBulkExport(
  resourceTypes: string[],
  since?: string,
  scheduleId?: string
): Promise<BulkExportJob> {
  try {
    // Validate resource types
    const invalidTypes = resourceTypes.filter(type => 
      !DEFAULT_EXPORT_CONFIG.supportedResourceTypes.includes(type)
    );
    
    if (invalidTypes.length > 0) {
      throw new Error(`Unsupported resource types: ${invalidTypes.join(', ')}`);
    }

    // Check concurrent export limit
    const activeExports = Array.from(exportJobs.values()).filter(
      job => job.status === 'requested' || job.status === 'in-progress'
    );
    
    if (activeExports.length >= DEFAULT_EXPORT_CONFIG.maxConcurrentExports) {
      throw new Error(`Maximum concurrent exports (${DEFAULT_EXPORT_CONFIG.maxConcurrentExports}) reached`);
    }

    // Create export job
    const jobId = `export-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + DEFAULT_EXPORT_CONFIG.defaultRetentionDays);

    const job: BulkExportJob = {
      id: jobId,
      status: 'requested',
      resourceTypes,
      since,
      output: [],
      expiresAt: expiresAt.toISOString(),
      createdAt: new Date().toISOString(),
      progress: 0
    };

    exportJobs.set(jobId, job);

    // Initiate FHIR export
    try {
      const fhirResponse = await initiateBulkExport(resourceTypes, since);
      
      // Update job with FHIR response details
      if (fhirResponse.output) {
        job.output = fhirResponse.output.map((o: any) => o.url || o);
      }
      
      // Simulate export progress (in production, monitor actual FHIR export)
      simulateExportProgress(jobId);
      
      return job;
    } catch (error) {
      job.status = 'failed';
      job.errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw error;
    }
  } catch (error) {
    console.error('Error creating bulk export:', error);
    throw error;
  }
}

export async function getExportJob(jobId: string): Promise<BulkExportJob | null> {
  return exportJobs.get(jobId) || null;
}

export async function listExportJobs(limit: number = 50): Promise<BulkExportJob[]> {
  const jobs = Array.from(exportJobs.values());
  return jobs
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}

export async function cancelExportJob(jobId: string): Promise<boolean> {
  const job = exportJobs.get(jobId);
  if (!job) {
    throw new Error('Export job not found');
  }

  if (job.status === 'completed' || job.status === 'failed') {
    throw new Error('Cannot cancel completed or failed export job');
  }

  job.status = 'failed';
  job.errorMessage = 'Cancelled by user';
  job.completedAt = new Date().toISOString();

  return true;
}

export async function deleteExportJob(jobId: string): Promise<boolean> {
  return exportJobs.delete(jobId);
}

// Schedule management
export async function createExportSchedule(schedule: Omit<ExportSchedule, 'id'>): Promise<ExportSchedule> {
  const scheduleId = `schedule-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const newSchedule: ExportSchedule = {
    ...schedule,
    id: scheduleId,
    lastRun: undefined,
    nextRun: calculateNextRun(schedule.frequency, schedule.time)
  };

  exportSchedules.set(scheduleId, newSchedule);
  return newSchedule;
}

export async function getExportSchedules(): Promise<ExportSchedule[]> {
  return Array.from(exportSchedules.values());
}

export async function updateExportSchedule(
  scheduleId: string, 
  updates: Partial<ExportSchedule>
): Promise<ExportSchedule> {
  const schedule = exportSchedules.get(scheduleId);
  if (!schedule) {
    throw new Error('Export schedule not found');
  }

  const updatedSchedule = { ...schedule, ...updates };
  if (updates.frequency || updates.time) {
    updatedSchedule.nextRun = calculateNextRun(updatedSchedule.frequency, updatedSchedule.time);
  }

  exportSchedules.set(scheduleId, updatedSchedule);
  return updatedSchedule;
}

export async function deleteExportSchedule(scheduleId: string): Promise<boolean> {
  return exportSchedules.delete(scheduleId);
}

// Execute scheduled exports
export async function executeScheduledExports(): Promise<void> {
  const now = new Date();
  const schedules = Array.from(exportSchedules.values()).filter(s => s.enabled);

  for (const schedule of schedules) {
    if (schedule.nextRun && new Date(schedule.nextRun) <= now) {
      try {
        // Create export job for this schedule
        await createBulkExport(schedule.resourceTypes, undefined, schedule.id);
        
        // Update schedule
        schedule.lastRun = now.toISOString();
        schedule.nextRun = calculateNextRun(schedule.frequency, schedule.time);
        
        console.log(`Executed scheduled export: ${schedule.name}`);
      } catch (error) {
        console.error(`Failed to execute scheduled export ${schedule.name}:`, error);
      }
    }
  }
}

// Clean up expired jobs
export async function cleanupExpiredExports(): Promise<number> {
  const now = new Date();
  const expiredJobs = Array.from(exportJobs.values()).filter(
    job => new Date(job.expiresAt) < now
  );

  let cleanedCount = 0;
  for (const job of expiredJobs) {
    if (exportJobs.delete(job.id)) {
      cleanedCount++;
    }
  }

  return cleanedCount;
}

// Helper functions
function calculateNextRun(frequency: string, time: string): string {
  const now = new Date();
  const [hours, minutes] = time.split(':').map(Number);
  
  let nextRun = new Date(now);
  nextRun.setHours(hours, minutes, 0, 0);

  // If time has passed today, schedule for next occurrence
  if (nextRun <= now) {
    switch (frequency) {
      case 'daily':
        nextRun.setDate(nextRun.getDate() + 1);
        break;
      case 'weekly':
        nextRun.setDate(nextRun.getDate() + 7);
        break;
      case 'monthly':
        nextRun.setMonth(nextRun.getMonth() + 1);
        break;
    }
  }

  return nextRun.toISOString();
}

function simulateExportProgress(jobId: string): void {
  const job = exportJobs.get(jobId);
  if (!job) return;

  // Simulate progress updates
  const progressInterval = setInterval(() => {
    const currentJob = exportJobs.get(jobId);
    if (!currentJob || currentJob.status !== 'in-progress') {
      clearInterval(progressInterval);
      return;
    }

    if (currentJob.progress && currentJob.progress < 90) {
      currentJob.progress += Math.random() * 20;
      if (currentJob.progress > 90) currentJob.progress = 90;
    } else if (currentJob.progress && currentJob.progress >= 90) {
      // Complete the job
      currentJob.status = 'completed';
      currentJob.progress = 100;
      currentJob.completedAt = new Date().toISOString();
      clearInterval(progressInterval);
    }
  }, 2000);

  // Start the export
  setTimeout(() => {
    const currentJob = exportJobs.get(jobId);
    if (currentJob && currentJob.status === 'requested') {
      currentJob.status = 'in-progress';
      currentJob.progress = 10;
    }
  }, 1000);
}

// Export job status monitoring
export function getExportJobStatus(jobId: string): 'requested' | 'in-progress' | 'completed' | 'failed' | 'not-found' {
  const job = exportJobs.get(jobId);
  return job ? job.status : 'not-found';
}

// Get export statistics
export function getExportStatistics(): {
  totalJobs: number;
  activeJobs: number;
  completedJobs: number;
  failedJobs: number;
  totalSchedules: number;
  activeSchedules: number;
} {
  const jobs = Array.from(exportJobs.values());
  const schedules = Array.from(exportSchedules.values());

  return {
    totalJobs: jobs.length,
    activeJobs: jobs.filter(j => j.status === 'requested' || j.status === 'in-progress').length,
    completedJobs: jobs.filter(j => j.status === 'completed').length,
    failedJobs: jobs.filter(j => j.status === 'failed').length,
    totalSchedules: schedules.length,
    activeSchedules: schedules.filter(s => s.enabled).length
  };
}

