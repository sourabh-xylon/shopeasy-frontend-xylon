import React, { useEffect, useMemo, useState } from 'react';
import { useTenantId } from '../hooks/useTenantId';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, Cell,
} from 'recharts';

// Backend types - Updated to match your backend
type BreakdownType = 'day' | 'monthly' | 'quarterly' | 'yearly';
type QuickRangeType = 'last_week' | 'last_month' | 'last_year' | 'custom';

interface SummaryMetrics {
  total_conversations: number;
  leads_generated: number;
  cta_completion_rate: number;
  avg_satisfaction: number;
  avg_conversation_length: number;
  completion_rate: number;
  total_feedback_responses: number;
}

interface LeadsOverview {
  labels: string[];
  conversations: number[];
  leads_generated: number[];
}

interface CompletionAnalysis {
  labels: string[];
  completed: number[];
  dropped_off: number[];
}

interface ConversationDuration {
  labels: string[];
  durations: number[];
}

interface DashboardResponse {
  summary_metrics: SummaryMetrics;
  leads_overview: LeadsOverview;
  completion_analysis: CompletionAnalysis;
  conversation_duration: ConversationDuration;
  breakdown_type: BreakdownType; // This comes from backend now
  quick_range: QuickRangeType; // New field from backend
  date_range: {
    start_date: string | null;
    end_date: string | null;
  };
}

type StatCardProps = {
  title: string;
  value: string | number;
  sub?: string | React.ReactNode;
  icon: React.ReactNode;
  accent: string;
  highlight?: boolean;
};

// StatCard component remains the same
const StatCard: React.FC<StatCardProps> = ({ title, value, sub, icon, accent, highlight }) => (
  <div className={`text-card-foreground flex flex-col rounded-xl py-2 px-3 relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-blue-50/50 hover:shadow-xl transition-all duration-300 min-h-[120px] ${highlight ? 'ring-2 ring-blue-200' : ''}`}>
    {/* Header with title and icon */}
    <div className="flex items-start justify-between mb-2">
      <div className="text-xs text-gray-600 font-medium flex-1 leading-tight pr-2">{title}</div>
      <div className="flex-shrink-0">{icon}</div>
    </div>
    
    {/* Main value - centered vertically */}
    <div className="flex-1 flex items-center">
      <div className="text-2xl font-bold text-slate-900 leading-none">{value}</div>
    </div>
    
    {/* Sub content at bottom */}
    {sub && (
      <div className="mt-auto pt-1">
        <div className="text-xs text-gray-500">{sub}</div>
      </div>
    )}
  </div>
);

const ChartHeader: React.FC<{ title: string; subtitle?: string; badge?: string }> = ({ title, subtitle, badge }) => (
  <div className="mb-3">
    <div className="flex items-center justify-between">
      <div className="text-[15px] font-semibold text-gray-900">{title}</div>
      {badge && (
        <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
          {badge}
        </span>
      )}
    </div>
    {subtitle && <div className="mt-0.5 text-xs text-gray-500">{subtitle}</div>}
  </div>
);

const EmptyChart: React.FC<{ message?: string }> = ({ message = "No data available" }) => (
  <div className="flex items-center justify-center h-full">
    <div className="text-center text-gray-500">
      <div className="text-2xl mb-2">📊</div>
      <p className="text-sm">{message}</p>
      <p className="text-xs mt-1">Data will appear when conversations start</p>
    </div>
  </div>
);

const toInputDate = (d: Date) => d.toISOString().slice(0,10);

// Updated to match backend quick ranges
const getQuickDateRange = (range: QuickRangeType) => {
  const today = new Date();
  let startDate: Date;
  
  switch (range) {
    case 'last_week':
      startDate = new Date(today);
      startDate.setDate(today.getDate() - 7);
      return { startDate: toInputDate(startDate), endDate: toInputDate(today) };
    case 'last_month':
      startDate = new Date(today);
      startDate.setDate(today.getDate() - 30);
      return { startDate: toInputDate(startDate), endDate: toInputDate(today) };
    case 'last_year':
      startDate = new Date(today);
      startDate.setDate(today.getDate() - 365);
      return { startDate: toInputDate(startDate), endDate: toInputDate(today) };
    default:
      return { startDate: toInputDate(new Date(today.setDate(today.getDate() - 7))), endDate: toInputDate(new Date()) };
  }
};

const DashboardHome: React.FC = () => {
  const tenantId = useTenantId();
  
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Removed breakdown state - now comes from backend
  const [startDate, setStartDate] = useState<string>(() => getQuickDateRange('last_week').startDate);
  const [endDate, setEndDate] = useState<string>(() => getQuickDateRange('last_week').endDate);
  const [quickDateRange, setQuickDateRange] = useState<QuickRangeType>('last_week');

  const fetchDashboard = async () => {
    if (!tenantId) {
      setError('Tenant ID is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const toBackendDate = (dateString: string) => {
        const [yyyy, mm, dd] = dateString.split('-');
        return `${dd}-${mm}-${yyyy}`;
      };

      // Updated API call - removed breakdown parameter
      const params = new URLSearchParams({
        tenant_id: tenantId,
        ...(quickDateRange !== 'custom' ? { quick_range: quickDateRange } : {}),
        ...(quickDateRange === 'custom' ? {
          start_date: toBackendDate(startDate),
          end_date: toBackendDate(endDate)
        } : {})
      });

      const url = `https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/analytics/dashboard?${params}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      const result: DashboardResponse = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDateRangeChange = (range: QuickRangeType) => {
    setQuickDateRange(range);
    
    if (range !== 'custom') {
      const { startDate: newStart, endDate: newEnd } = getQuickDateRange(range);
      setStartDate(newStart);
      setEndDate(newEnd);
    }
  };

  const handleApplyFilters = () => {
    fetchDashboard();
  };

  useEffect(() => {
    fetchDashboard();
  }, [tenantId]);

  const leadsSeries = useMemo(() => {
    if (!data?.leads_overview?.labels?.length) return [];
    const { labels, conversations, leads_generated } = data.leads_overview;
    return labels.map((label, i) => ({ label, conversations: conversations[i] ?? 0, leads: leads_generated[i] ?? 0 }));
  }, [data]);

  const completionSeries = useMemo(() => {
    if (!data?.completion_analysis?.labels?.length) return [];
    const { labels, completed, dropped_off } = data.completion_analysis;
    return labels.map((label, i) => ({ label, completed: completed[i] ?? 0, dropped: dropped_off[i] ?? 0 }));
  }, [data]);

  const durationSeries = useMemo(() => {
    if (!data?.conversation_duration?.labels?.length) return [];
    const { labels, durations } = data.conversation_duration;
    return labels.map((label, i) => ({ label, duration: durations[i] ?? 0 }));
  }, [data]);

  const summary: SummaryMetrics = useMemo(() => {
    if (!data?.summary_metrics) {
      return { total_conversations: 0, leads_generated: 0, cta_completion_rate: 0, avg_satisfaction: 0, avg_conversation_length: 0, completion_rate: 0, total_feedback_responses: 0 };
    }
    return data.summary_metrics;
  }, [data]);

  const formatTime = (seconds: number | null | undefined) => {
    if (seconds == null || seconds === 0) return '-';
    if (seconds < 60) return `${seconds.toFixed(1)}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toFixed(0).padStart(2, '0')}`;
  };

  const getQuickRangeLabel = (range: QuickRangeType) => {
    switch (range) {
      case 'last_week': return 'Last One Week';
      case 'last_month': return 'Last One Month';
      case 'last_year': return 'Last Year';
      case 'custom': return 'Custom Range';
      default: return range;
    }
  };

  // Updated to use backend-provided breakdown_type
  const getChartInfo = () => {
    const breakdownType = data?.breakdown_type || 'day';
    const breakdownLabels = {
      'day': 'daily',
      'monthly': 'monthly', 
      'quarterly': 'quarterly',
      'yearly': 'yearly'
    };

    const dataPointCount = leadsSeries.length;
    const periodLabel = dataPointCount > 0 ? `${dataPointCount} ${breakdownType === 'day' ? 'days' : 'periods'}` : 'Trending';

    return {
      leadsTitle: 'Lead Gens',
      leadsSubtitle: `Conversations and leads generated over selected ${breakdownLabels[breakdownType]} period`,
      leadsBadge: getQuickRangeLabel(quickDateRange),
      
      completionTitle: 'Completion Analysis',
      completionSubtitle: `Conversation completion rates vs drop-offs across ${breakdownLabels[breakdownType]} periods`,
      completionBadge: `Auto: ${breakdownLabels[breakdownType]}`,
      
      durationTitle: 'Conversation Duration',
      durationSubtitle: `Average conversation length trends over selected ${breakdownLabels[breakdownType]} period`,
      durationBadge: periodLabel
    };
  };

  const chartInfo = getChartInfo();

  return (
    <div className="space-y-6 p-4">
      {/* Header with Simplified Dropdowns - Removed Breakdown Dropdown */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Monitor your AI Product Expert performance with comprehensive analytics and key metrics</p>
        </div>
        
        <div className="flex items-center gap-3">
          <select 
            value={quickDateRange} 
            onChange={(e) => handleQuickDateRangeChange(e.target.value as QuickRangeType)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-blue-500 focus:border-blue-500 bg-white min-w-[140px]"
          >
            <option value="last_week">Last One Week</option>
            <option value="last_month">Last One Month</option>
            <option value="last_year">Last Year</option>
            <option value="custom">Custom Range</option>
          </select>

          <button 
            onClick={handleApplyFilters} 
            disabled={loading || !tenantId}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              loading || !tenantId
                ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {loading ? 'Loading...' : 'Apply'}
          </button>
        </div>
      </div>

      {/* Custom Date Range Inputs */}
      {quickDateRange === 'custom' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <label className="block text-sm font-medium text-blue-800 mb-2">Custom Date Range</label>
          <div className="flex items-center gap-3">
            <input 
              type="date" 
              value={startDate} 
              onChange={(e) => setStartDate(e.target.value)}
              className="border border-blue-300 rounded-md px-3 py-2 text-sm focus:ring-blue-500 focus:border-blue-500"
            />
            <span className="text-blue-600">to</span>
            <input 
              type="date" 
              value={endDate} 
              onChange={(e) => setEndDate(e.target.value)}
              className="border border-blue-300 rounded-md px-3 py-2 text-sm focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      )}

      {/* Status Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          <strong>Error:</strong> {error}
        </div>
      )}
      
      {!tenantId && (
        <div className="bg-amber-50 border border-amber-200 text-amber-700 px-4 py-3 rounded-md">
          Tenant ID missing. Complete onboarding to view analytics.
        </div>
      )}

      {/* KPI Cards remain the same */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-3">
        <StatCard
          title="Total Conversations"
          value={summary.total_conversations || '-'}
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>}
          accent="bg-blue-100"
        />
        <StatCard
          title="Leads Generated"
          value={summary.leads_generated || '-'}
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>}
          accent="bg-emerald-100"
        />
        <StatCard
          title="CTA Completion Rate"
          value={summary.cta_completion_rate ? `${summary.cta_completion_rate}%` : '-'}
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v16a2 2 0 0 0 2 2h16"></path><path d="M18 17V9"></path><path d="M13 17V5"></path><path d="M8 17v-3"></path></svg>}
          accent="bg-purple-100"
        />
        <StatCard
          title="Avg. Satisfaction"
          value={summary.avg_satisfaction ? `${summary.avg_satisfaction}/5` : '-'}
          sub={
            summary.total_feedback_responses > 0 
              ? (
                  <div className="space-y-1">
                    <div className="text-xs text-yellow-600">{'★'.repeat(Math.round(summary.avg_satisfaction || 0))}</div>
                    <div className="text-xs text-orange-600 bg-orange-100 px-2 py-1 rounded inline-block">
                      {summary.total_feedback_responses} ratings
                    </div>
                  </div>
                )
              : summary.avg_satisfaction 
                ? <div className="text-xs text-yellow-600">{'★'.repeat(Math.round(summary.avg_satisfaction))}</div>
                : undefined
          }
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path></svg>}
          accent="bg-amber-100"
        />
        <StatCard
          title="Avg. Conv. Length"
          value={formatTime(summary.avg_conversation_length)}
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>}
          accent="bg-indigo-100"
        />
        <StatCard
          title="Completion Rate"
          value={summary.completion_rate ? `${summary.completion_rate}%` : '-'}
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>}
          accent="bg-green-100"
        />
      </div>

      {/* Charts with Dynamic Headers - Updated badge to show auto-breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 h-80">
          <ChartHeader title={chartInfo.leadsTitle} subtitle={chartInfo.leadsSubtitle} badge={chartInfo.leadsBadge} />
          <ResponsiveContainer width="100%" height="100%">
            {leadsSeries.length > 0 ? (
              <LineChart data={leadsSeries} margin={{ top: 10, right: 20, left: 0, bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2ff" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="conversations" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} name="Conversations" />
                <Line type="monotone" dataKey="leads" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} name="Leads Generated" />
              </LineChart>
            ) : (
              <EmptyChart message="No conversation data available" />
            )}
          </ResponsiveContainer>
        </div>
        
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 h-80">
          <ChartHeader title={chartInfo.completionTitle} subtitle={chartInfo.completionSubtitle} badge={chartInfo.completionBadge} />
          <ResponsiveContainer width="100%" height="100%">
            {completionSeries.length > 0 ? (
              <BarChart data={completionSeries} margin={{ top: 10, right: 20, left: 0, bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2ff" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="completed" fill="#22c55e" radius={[4,4,0,0]} name="Completed" />
                <Bar dataKey="dropped" fill="#ef4444" radius={[4,4,0,0]} name="Dropped Off" />
              </BarChart>
            ) : (
              <EmptyChart message="No completion data available" />
            )}
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 h-80">
          <ChartHeader title={chartInfo.durationTitle} subtitle={chartInfo.durationSubtitle} badge={chartInfo.durationBadge} />
          <ResponsiveContainer width="100%" height="100%">
            {durationSeries.length > 0 ? (
              <LineChart data={durationSeries} margin={{ top: 10, right: 20, left: 0, bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2ff" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [`${Number(value).toFixed(1)}s`, 'Duration']} />
                <Line type="monotone" dataKey="duration" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} name="Avg Duration" />
              </LineChart>
            ) : (
              <EmptyChart message="No duration data available" />
            )}
          </ResponsiveContainer>
        </div>
        
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 h-80">
          <ChartHeader title="Traffic Sources" subtitle="Channel breakdown of conversation origins" badge="Distribution" />
          <ResponsiveContainer width="100%" height="100%">
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-sm text-gray-500">
                <div className="mb-2">Traffic Sources</div>
                <div>Coming soon</div>
              </div>
            </div>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
