// app/analytics/page.tsx
"use client";
import { useState, useEffect } from "react";

interface AnalyticsMetric {
  name: string;
  current: number;
  previous: number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  target: number;
  status: 'on-track' | 'at-risk' | 'behind';
}

interface TrendData {
  period: string;
  claims: number;
  denials: number;
  revenue: number;
  efficiency: number;
}

interface AIPrediction {
  metric: string;
  prediction: number;
  confidence: number;
  factors: string[];
  recommendation: string;
}

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState("30");
  const [selectedMetric, setSelectedMetric] = useState("all");
  const [loading, setLoading] = useState(false);

  // Mock data for demonstration
  const metrics: AnalyticsMetric[] = [
    {
      name: "Claims Processing Rate",
      current: 94.2,
      previous: 91.8,
      change: 2.4,
      trend: "up",
      target: 95.0,
      status: "on-track"
    },
    {
      name: "Denial Rate",
      current: 8.2,
      previous: 9.7,
      change: -1.5,
      trend: "down",
      target: 7.5,
      status: "on-track"
    },
    {
      name: "Days in AR",
      current: 32,
      previous: 38,
      change: -6,
      trend: "down",
      target: 30,
      status: "at-risk"
    },
    {
      name: "Collection Rate",
      current: 94.7,
      previous: 93.1,
      change: 1.6,
      trend: "up",
      target: 96.0,
      status: "behind"
    },
    {
      name: "Prior Auth Approval Rate",
      current: 87.3,
      previous: 84.2,
      change: 3.1,
      trend: "up",
      target: 90.0,
      status: "at-risk"
    },
    {
      name: "Coding Accuracy",
      current: 96.8,
      previous: 95.4,
      change: 1.4,
      trend: "up",
      target: 98.0,
      status: "behind"
    }
  ];

  const trendData: TrendData[] = [
    { period: "Jan", claims: 1250, denials: 98, revenue: 125000, efficiency: 92.1 },
    { period: "Feb", claims: 1320, denials: 105, revenue: 132000, efficiency: 92.0 },
    { period: "Mar", claims: 1280, denials: 102, revenue: 128000, efficiency: 92.0 },
    { period: "Apr", claims: 1350, denials: 108, revenue: 135000, efficiency: 92.0 },
    { period: "May", claims: 1400, denials: 112, revenue: 140000, efficiency: 92.0 },
    { period: "Jun", claims: 1380, denials: 110, revenue: 138000, efficiency: 92.0 },
    { period: "Jul", claims: 1420, denials: 114, revenue: 142000, efficiency: 92.0 },
    { period: "Aug", claims: 1450, denials: 116, revenue: 145000, efficiency: 92.0 }
  ];

  const aiPredictions: AIPrediction[] = [
    {
      metric: "Denial Rate",
      prediction: 7.8,
      confidence: 87,
      factors: ["Improved prior auth process", "Enhanced coding validation", "Staff training completion"],
      recommendation: "Continue current improvement initiatives"
    },
    {
      metric: "Days in AR",
      prediction: 29,
      confidence: 92,
      factors: ["Automated follow-up system", "Streamlined appeals process", "Payer relationship improvements"],
      recommendation: "Implement automated follow-up system"
    },
    {
      metric: "Collection Rate",
      prediction: 95.2,
      confidence: 78,
      factors: ["Enhanced denial management", "Improved patient communication", "Better payment plans"],
      recommendation: "Focus on denial prevention strategies"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on-track': return 'text-success';
      case 'at-risk': return 'text-warning';
      case 'behind': return 'text-error';
      default: return 'text-muted';
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'on-track': { class: "badge-success", text: "On Track" },
      'at-risk': { class: "badge-warning", text: "At Risk" },
      'behind': { class: "badge-error", text: "Behind" }
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.behind;
    return <span className={`badge ${config.class}`}>{config.text}</span>;
  };

  const getTrendIcon = (trend: string) => {
    if (trend === 'up') return '📈';
    if (trend === 'down') return '📉';
    return '➡️';
  };

  const getTrendColor = (trend: string) => {
    if (trend === 'up') return 'text-success';
    if (trend === 'down') return 'text-error';
    return 'text-muted';
  };

  const filteredMetrics = selectedMetric === "all" 
    ? metrics 
    : metrics.filter(m => m.name.toLowerCase().includes(selectedMetric.toLowerCase()));

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary">Advanced Analytics</h1>
          <p className="text-secondary mt-2">AI-powered insights and predictive analytics for RCM optimization</p>
        </div>
        <div className="flex gap-3">
          <select
            className="form-select"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
          >
            <option value="30">Last 30 Days</option>
            <option value="60">Last 60 Days</option>
            <option value="90">Last 90 Days</option>
            <option value="365">Last Year</option>
          </select>
          <button className="btn btn-primary">
            📊 Export Report
          </button>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="card text-center">
          <div className="text-3xl font-bold text-primary mb-2">
            {Math.round(metrics.reduce((acc, m) => acc + m.current, 0) / metrics.length)}%
          </div>
          <div className="text-secondary">Average Performance</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-success mb-2">
            {metrics.filter(m => m.status === 'on-track').length}
          </div>
          <div className="text-secondary">Metrics On Track</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-warning mb-2">
            {metrics.filter(m => m.status === 'at-risk').length}
          </div>
          <div className="text-secondary">Metrics At Risk</div>
        </div>
      </div>

      {/* Metrics Dashboard */}
      <div className="card mb-8">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold">Performance Metrics</h3>
          <input
            type="text"
            className="form-input w-64"
            placeholder="Filter metrics..."
            value={selectedMetric}
            onChange={(e) => setSelectedMetric(e.target.value)}
          />
        </div>
        
        <div className="grid grid-cols-2 gap-6">
          {filteredMetrics.map((metric, index) => (
            <div key={index} className="card bg-surface border-l-4 border-l-primary">
              <div className="flex justify-between items-start mb-4">
                <h4 className="font-semibold">{metric.name}</h4>
                {getStatusBadge(metric.status)}
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <div className="text-2xl font-bold text-primary">{metric.current}%</div>
                  <div className="text-sm text-muted">Current</div>
                </div>
                <div>
                  <div className="text-lg font-semibold text-secondary">{metric.previous}%</div>
                  <div className="text-sm text-muted">Previous</div>
                </div>
              </div>
              
              <div className="flex justify-between items-center">
                <div className={`flex items-center gap-2 ${getTrendColor(metric.trend)}`}>
                  <span className="text-xl">{getTrendIcon(metric.trend)}</span>
                  <span className="font-semibold">
                    {metric.change > 0 ? '+' : ''}{metric.change}%
                  </span>
                </div>
                <div className="text-sm text-muted">
                  Target: {metric.target}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trend Analysis */}
      <div className="card mb-8">
        <h3 className="text-xl font-semibold mb-6">Trend Analysis</h3>
        <div className="grid grid-cols-4 gap-6">
          {trendData.slice(-4).map((data, index) => (
            <div key={index} className="text-center">
              <div className="text-lg font-semibold text-primary mb-2">{data.period}</div>
              <div className="space-y-2 text-sm">
                <div>
                  <div className="font-semibold">{data.claims.toLocaleString()}</div>
                  <div className="text-muted">Claims</div>
                </div>
                <div>
                  <div className="font-semibold text-warning">{data.denials.toLocaleString()}</div>
                  <div className="text-muted">Denials</div>
                </div>
                <div>
                  <div className="font-semibold text-success">${(data.revenue / 1000).toFixed(0)}K</div>
                  <div className="text-muted">Revenue</div>
                </div>
                <div>
                  <div className="font-semibold text-info">{data.efficiency}%</div>
                  <div className="text-muted">Efficiency</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Predictions */}
      <div className="card mb-8">
        <h3 className="text-xl font-semibold mb-6">🤖 AI Predictions & Recommendations</h3>
        <div className="grid grid-cols-1 gap-6">
          {aiPredictions.map((prediction, index) => (
            <div key={index} className="card bg-gradient-to-r from-blue-50 to-purple-50 border-l-4 border-l-blue-500">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="font-semibold text-lg">{prediction.metric}</h4>
                  <div className="text-sm text-muted">AI Prediction</div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-primary">{prediction.prediction}%</div>
                  <div className="text-sm text-muted">Confidence: {prediction.confidence}%</div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h5 className="font-semibold mb-2 text-success">Key Factors</h5>
                  <ul className="text-sm text-secondary space-y-1">
                    {prediction.factors.map((factor, idx) => (
                      <li key={idx}>• {factor}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h5 className="font-semibold mb-2 text-warning">Recommendation</h5>
                  <p className="text-sm text-secondary">{prediction.recommendation}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Comparative Analysis */}
      <div className="card mb-8">
        <h3 className="text-xl font-semibold mb-6">📊 Comparative Analysis</h3>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-4 text-success">Top Performers</h4>
            <div className="space-y-3">
              {metrics
                .filter(m => m.status === 'on-track')
                .sort((a, b) => b.current - a.current)
                .slice(0, 3)
                .map((metric, index) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                    <span className="font-medium">{metric.name}</span>
                    <span className="font-bold text-success">{metric.current}%</span>
                  </div>
                ))}
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-warning">Areas for Improvement</h4>
            <div className="space-y-3">
              {metrics
                .filter(m => m.status === 'behind')
                .sort((a, b) => a.current - b.current)
                .slice(0, 3)
                .map((metric, index) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                    <span className="font-medium">{metric.name}</span>
                    <span className="font-bold text-warning">{metric.current}%</span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* Action Items */}
      <div className="card mb-8">
        <h3 className="text-xl font-semibold mb-6">🚀 Action Items</h3>
        <div className="grid grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl mb-4">🎯</div>
            <h4 className="font-semibold mb-2">Immediate Actions</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• Review at-risk metrics</li>
              <li>• Implement AI recommendations</li>
              <li>• Schedule team training</li>
            </ul>
          </div>
          
          <div className="text-center">
            <div className="text-3xl mb-4">📈</div>
            <h4 className="font-semibold mb-2">Short-term Goals</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• Reduce denial rate to 7.5%</li>
              <li>• Achieve 30 days in AR</li>
              <li>• Improve collection rate to 96%</li>
            </ul>
          </div>
          
          <div className="text-center">
            <div className="text-3xl mb-4">🔮</div>
            <h4 className="font-semibold mb-2">Long-term Vision</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• 98% coding accuracy</li>
              <li>• 95% prior auth approval</li>
              <li>• 25 days in AR</li>
            </ul>
          </div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="card">
        <h3 className="text-xl font-semibold mb-4">🤖 AI Insights & Recommendations</h3>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-3 text-success">✅ Optimization Opportunities</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• Claims processing efficiency can improve by 3.2%</li>
              <li>• Denial rate reduction potential: 0.7%</li>
              <li>• AR days optimization: 2-3 days reduction</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-warning">⚠️ Risk Alerts</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• Collection rate trending below target</li>
              <li>• Coding accuracy needs improvement</li>
              <li>• Prior auth process optimization required</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
