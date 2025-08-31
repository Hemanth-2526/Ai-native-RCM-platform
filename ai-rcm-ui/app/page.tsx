// app/page.tsx
"use client";
import { useState, useEffect } from "react";

export default function Home() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % 8);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const workflowSteps = [
    {
      title: "Eligibility Verification",
      description: "Real-time insurance verification and benefit checks",
      icon: "🔍",
      color: "var(--primary-color)",
      features: ["Instant eligibility checks", "Benefit verification", "Coverage determination"]
    },
    {
      title: "Prior Authorization",
      description: "Automated prior auth workflows and tracking",
      icon: "✅",
      color: "var(--success-color)",
      features: ["Auth requirement detection", "Automated submission", "Status tracking"]
    },
    {
      title: "Clinical Documentation",
      description: "AI-powered documentation review and enhancement",
      icon: "📋",
      color: "var(--info-color)",
      features: ["Document quality scoring", "Missing info detection", "Compliance validation"]
    },
    {
      title: "Medical Coding",
      description: "Intelligent coding suggestions and validation",
      icon: "🏷️",
      color: "var(--secondary-color)",
      features: ["ICD-10/CPT suggestions", "Coding accuracy validation", "Compliance checking"]
    },
    {
      title: "Claims Scrubbing",
      description: "Advanced claims validation and error prevention",
      icon: "🧹",
      color: "var(--warning-color)",
      features: ["Real-time validation", "Error detection", "Auto-correction"]
    },
    {
      title: "Claims Submission",
      description: "Streamlined claims processing and submission",
      icon: "📤",
      color: "var(--primary-color)",
      features: ["Batch processing", "Status tracking", "Confirmation handling"]
    },
    {
      title: "Remittance Tracking",
      description: "Comprehensive payment and denial monitoring",
      icon: "💰",
      color: "var(--success-color)",
      features: ["Payment posting", "Denial identification", "Trend analysis"]
    },
    {
      title: "Denial Management",
      description: "Proactive denial prevention and appeal management",
      icon: "🚨",
      color: "var(--error-color)",
      features: ["Pattern analysis", "Appeal automation", "Prevention strategies"]
    }
  ];

  const stats = [
    { label: "Claims Processed", value: "2.4M+", change: "+12%" },
    { label: "Denial Rate", value: "8.2%", change: "-15%" },
    { label: "Days in AR", value: "32", change: "-8%" },
    { label: "Collection Rate", value: "94.7%", change: "+3%" }
  ];

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="text-center mb-12">
        <h1 className="text-4xl font-bold text-primary mb-4">
          AI-Native Revenue Cycle Management
        </h1>
        <p className="text-xl text-secondary mb-8 max-w-3xl mx-auto">
          Transform your healthcare revenue cycle with intelligent automation, 
          real-time analytics, and proactive denial prevention. Built for GCC healthcare providers.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <a href="/work" className="btn btn-primary">
            🚀 Get Started
          </a>
          <a href="/kpi" className="btn btn-outline">
            📊 View Analytics
          </a>
        </div>
      </section>

      {/* Workflow Visualization */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold text-center mb-8">Complete RCM Workflow</h2>
        <div className="relative">
          <div className="grid grid-cols-4 gap-4 mb-8">
            {workflowSteps.map((step, index) => (
              <div
                key={index}
                className={`card text-center transition-all duration-500 ${
                  currentStep === index ? 'scale-105 shadow-lg' : 'opacity-70'
                }`}
                style={{ borderTopColor: step.color, borderTopWidth: '4px' }}
              >
                <div className="text-4xl mb-4">{step.icon}</div>
                <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-secondary mb-3">{step.description}</p>
                <ul className="text-xs text-muted space-y-1">
                  {step.features.map((feature, idx) => (
                    <li key={idx}>• {feature}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          
          {/* Progress Indicator */}
          <div className="flex justify-center gap-2">
            {workflowSteps.map((_, index) => (
              <div
                key={index}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  currentStep === index ? 'bg-primary scale-125' : 'bg-border'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Key Statistics */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold text-center mb-8">Platform Performance</h2>
        <div className="grid grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <div key={index} className="card text-center animate-scale-in" style={{ animationDelay: `${index * 100}ms` }}>
              <div className="text-3xl font-bold text-primary mb-2">{stat.value}</div>
              <div className="text-secondary mb-2">{stat.label}</div>
              <div className={`text-sm font-semibold ${
                stat.change.startsWith('+') ? 'text-success' : 'text-error'
              }`}>
                {stat.change}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold text-center mb-8">AI-Powered Features</h2>
        <div className="grid grid-cols-3 gap-6">
          <div className="card">
            <div className="text-3xl mb-4">🤖</div>
            <h3 className="text-xl font-semibold mb-3">Intelligent Automation</h3>
            <p className="text-secondary mb-4">
              AI-driven workflows that learn from patterns and automatically optimize processes
            </p>
            <ul className="text-sm text-muted space-y-1">
              <li>• Smart task prioritization</li>
              <li>• Automated denial prevention</li>
              <li>• Predictive analytics</li>
            </ul>
          </div>
          
          <div className="card">
            <div className="text-3xl mb-4">📊</div>
            <h3 className="text-xl font-semibold mb-3">Real-Time Analytics</h3>
            <p className="text-secondary mb-4">
              Live dashboards and insights to monitor performance and identify opportunities
            </p>
            <ul className="text-sm text-muted space-y-1">
              <li>• Live KPI monitoring</li>
              <li>• Trend analysis</li>
              <li>• Performance benchmarking</li>
            </ul>
          </div>
          
          <div className="card">
            <div className="text-3xl mb-4">🔒</div>
            <h3 className="text-xl font-semibold mb-3">Enterprise Security</h3>
            <p className="text-secondary mb-4">
              HIPAA-compliant platform with enterprise-grade security and audit trails
            </p>
            <ul className="text-sm text-muted space-y-1">
              <li>• End-to-end encryption</li>
              <li>• Complete audit trails</li>
              <li>• Role-based access control</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold text-center mb-8">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-6">
          <div className="card">
            <h3 className="text-xl font-semibold mb-4">Work Management</h3>
            <div className="space-y-3">
              <a href="/work" className="btn btn-primary w-full justify-center">
                📋 View Work Queue
              </a>
              <a href="/eob" className="btn btn-outline w-full justify-center">
                💰 Explore EOBs
              </a>
            </div>
          </div>
          
          <div className="card">
            <h3 className="text-xl font-semibold mb-4">Analytics & Reporting</h3>
            <div className="space-y-3">
              <a href="/kpi" className="btn btn-primary w-full justify-center">
                📊 View KPIs
              </a>
              <a href="/analytics" className="btn btn-outline w-full justify-center">
                📈 Advanced Analytics
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold text-center mb-8">Built with Modern Technology</h2>
        <div className="grid grid-cols-4 gap-4 text-center">
          <div className="p-4">
            <div className="text-2xl mb-2">⚛️</div>
            <div className="font-semibold">React 18</div>
            <div className="text-sm text-muted">Modern UI Framework</div>
          </div>
          <div className="p-4">
            <div className="text-2xl mb-2">🔷</div>
            <div className="font-semibold">TypeScript</div>
            <div className="text-sm text-muted">Type Safety</div>
          </div>
          <div className="p-4">
            <div className="text-2xl mb-2">🏥</div>
            <div className="font-semibold">FHIR R4</div>
            <div className="text-sm text-muted">Healthcare Standards</div>
          </div>
          <div className="p-4">
            <div className="text-2xl mb-2">🚀</div>
            <div className="font-semibold">Next.js 14</div>
            <div className="text-sm text-muted">Full-Stack Framework</div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="text-center">
        <div className="card bg-gradient-to-r from-primary to-secondary text-white">
          <h2 className="text-2xl font-bold mb-4">Ready to Transform Your RCM?</h2>
          <p className="text-lg mb-6 opacity-90">
            Join leading healthcare providers who are already using AI to optimize their revenue cycle
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <a href="/work" className="btn bg-white text-primary hover:bg-gray-100">
              🚀 Start Demo
            </a>
            <a href="/config" className="btn btn-outline border-white text-white hover:bg-white hover:text-primary">
              ⚙️ Configure
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

