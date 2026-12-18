/**
 * Simple in-memory metrics for LLM providers
 * Used for health checks and debugging
 */

interface ProviderMetrics {
  provider: string;
  model?: string;
  chatId: string;
  success: boolean;
  latencyMs: number;
  validatedMessages: number;
  timestamp: number;
  error?: string;
}

const METRICS_MAX_SIZE = 1000;
const metrics: ProviderMetrics[] = [];

export function recordMetric(metric: ProviderMetrics): void {
  metrics.push(metric);
  // Keep only last N entries
  if (metrics.length > METRICS_MAX_SIZE) {
    metrics.splice(0, metrics.length - METRICS_MAX_SIZE);
  }
}

export function getMetrics(): ProviderMetrics[] {
  return [...metrics];
}

export function getMetricsSummary(): {
  total: number;
  byProvider: Record<string, { total: number; success: number; avgLatencyMs: number }>;
  byChat: Record<string, { total: number; success: number }>;
  recentErrors: string[];
} {
  const byProvider: Record<string, { total: number; success: number; latencies: number[] }> = {};
  const byChat: Record<string, { total: number; success: number }> = {};
  const recentErrors: string[] = [];

  for (const m of metrics) {
    // By provider
    if (!byProvider[m.provider]) {
      byProvider[m.provider] = { total: 0, success: 0, latencies: [] };
    }
    byProvider[m.provider].total++;
    if (m.success) byProvider[m.provider].success++;
    byProvider[m.provider].latencies.push(m.latencyMs);

    // By chat
    if (!byChat[m.chatId]) {
      byChat[m.chatId] = { total: 0, success: 0 };
    }
    byChat[m.chatId].total++;
    if (m.success) byChat[m.chatId].success++;

    // Recent errors
    if (!m.success && m.error) {
      recentErrors.push(`[${m.provider}] ${m.error}`);
    }
  }

  // Compute averages
  const providerSummary: Record<string, { total: number; success: number; avgLatencyMs: number }> = {};
  for (const [provider, data] of Object.entries(byProvider)) {
    const avgLatency = data.latencies.length > 0
      ? Math.round(data.latencies.reduce((a, b) => a + b, 0) / data.latencies.length)
      : 0;
    providerSummary[provider] = {
      total: data.total,
      success: data.success,
      avgLatencyMs: avgLatency
    };
  }

  return {
    total: metrics.length,
    byProvider: providerSummary,
    byChat,
    recentErrors: recentErrors.slice(-10)
  };
}

export function clearMetrics(): void {
  metrics.length = 0;
}