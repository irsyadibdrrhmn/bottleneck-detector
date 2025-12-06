import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  Activity,
  AlertTriangle,
  Clock,
  TrendingUp,
  Upload,
  History,
  Layers,
  Settings,
  Moon,
  Sun,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Info,
} from "lucide-react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

// ==================== STORE ====================
const useStore = create(
  persist(
    (set, get) => ({
      currentAnalysis: null,
      analysisHistory: [],
      darkMode: false,

      setAnalysis: (analysis) => set({ currentAnalysis: analysis }),

      addToHistory: (analysis) =>
        set((state) => ({
          analysisHistory: [
            {
              ...analysis,
              id: Date.now(),
              timestamp: new Date().toISOString(),
            },
            ...state.analysisHistory,
          ].slice(0, 10),
        })),

      loadFromHistory: (id) => {
        const analysis = get().analysisHistory.find((a) => a.id === id);
        if (analysis) set({ currentAnalysis: analysis });
      },

      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
    }),
    {
      name: "bottleneck-storage",
    }
  )
);

// ==================== MOCK DATA ====================
const MOCK_PROCESS_DATA = {
  processName: "Order Fulfillment Process",
  steps: [
    {
      name: "Order Received",
      avgDuration: 2,
      slaTarget: 4,
      cases: 1250,
      delayOccurrences: 45,
    },
    {
      name: "Payment Verification",
      avgDuration: 8,
      slaTarget: 6,
      cases: 1250,
      delayOccurrences: 520,
    },
    {
      name: "Inventory Check",
      avgDuration: 4,
      slaTarget: 3,
      cases: 1200,
      delayOccurrences: 380,
    },
    {
      name: "Picking & Packing",
      avgDuration: 18,
      slaTarget: 12,
      cases: 1200,
      delayOccurrences: 840,
    },
    {
      name: "Quality Control",
      avgDuration: 5,
      slaTarget: 6,
      cases: 1200,
      delayOccurrences: 120,
    },
    {
      name: "Shipping Label",
      avgDuration: 3,
      slaTarget: 4,
      cases: 1180,
      delayOccurrences: 95,
    },
    {
      name: "Dispatch",
      avgDuration: 6,
      slaTarget: 8,
      cases: 1180,
      delayOccurrences: 180,
    },
    {
      name: "Delivery",
      avgDuration: 48,
      slaTarget: 72,
      cases: 1150,
      delayOccurrences: 230,
    },
  ],
};

// ==================== UTILS ====================
const calculateSeverity = (avgDuration, slaTarget) => {
  const ratio = avgDuration / slaTarget;
  if (ratio > 1)
    return {
      level: "High",
      color: "bg-red-500",
      textColor: "text-red-600",
      bgColor: "bg-red-50 dark:bg-red-950",
    };
  if (ratio > 0.8)
    return {
      level: "Medium",
      color: "bg-amber-500",
      textColor: "text-amber-600",
      bgColor: "bg-amber-50 dark:bg-amber-950",
    };
  return {
    level: "Low",
    color: "bg-green-500",
    textColor: "text-green-600",
    bgColor: "bg-green-50 dark:bg-green-950",
  };
};

const analyzeProcess = (data) => {
  const steps = data.steps.map((step) => {
    const severity = calculateSeverity(step.avgDuration, step.slaTarget);
    const delayRate = (step.delayOccurrences / step.cases) * 100;
    const isBottleneck = step.avgDuration > step.slaTarget;
    const variance = step.avgDuration - step.slaTarget;

    return {
      ...step,
      severity: severity.level,
      severityColor: severity.color,
      textColor: severity.textColor,
      bgColor: severity.bgColor,
      delayRate: delayRate.toFixed(1),
      isBottleneck,
      variance: variance.toFixed(1),
      score: (step.avgDuration / step.slaTarget) * delayRate,
    };
  });

  const bottlenecks = steps.filter((s) => s.isBottleneck).length;
  const totalDelay = steps.reduce((sum, s) => sum + Math.max(0, s.variance), 0);
  const slaCompliance = (
    (steps.filter((s) => !s.isBottleneck).length / steps.length) *
    100
  ).toFixed(1);

  return {
    processName: data.processName,
    steps: steps.sort((a, b) => b.score - a.score),
    metrics: {
      totalSteps: steps.length,
      bottlenecks,
      avgDelay: (totalDelay / steps.length).toFixed(1),
      slaCompliance,
    },
  };
};

// ==================== COMPONENTS ====================

// Card Component
const Card = ({ children, className = "" }) => (
  <div
    className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 ${className}`}
  >
    {children}
  </div>
);

// Badge Component
const Badge = ({ children, variant = "default" }) => {
  const variants = {
    default: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
    High: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400",
    Medium: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
    Low: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        variants[variant] || variants.default
      }`}
    >
      {children}
    </span>
  );
};

// Button Component
const Button = ({
  children,
  onClick,
  variant = "primary",
  className = "",
  disabled = false,
}) => {
  const variants = {
    primary: "bg-indigo-600 hover:bg-indigo-700 text-white",
    secondary:
      "bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100",
    outline:
      "border-2 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300",
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

// Tooltip Component
const TooltipWrapper = ({ children, content }) => {
  const [show, setShow] = useState(false);

  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
      >
        {children}
      </div>
      {show && (
        <div className="absolute z-50 px-3 py-2 text-sm text-white bg-gray-900 rounded-lg shadow-lg -top-2 left-full ml-2 w-64">
          {content}
          <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-900 transform rotate-45" />
        </div>
      )}
    </div>
  );
};

// ==================== PAGES ====================

// Dashboard Page
const Dashboard = () => {
  const { currentAnalysis } = useStore();

  if (!currentAnalysis) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <Upload className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          No Analysis Available
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Upload process data to start analyzing bottlenecks
        </p>
        <Button onClick={() => (window.location.hash = "#upload")}>
          Upload Process Data
        </Button>
      </div>
    );
  }

  const { metrics, steps } = currentAnalysis;

  const heatmapData = steps.map((step) => ({
    name:
      step.name.length > 15 ? step.name.substring(0, 15) + "..." : step.name,
    delay: parseFloat(step.variance),
    duration: step.avgDuration,
    sla: step.slaTarget,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Process Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {currentAnalysis.processName}
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Total Steps
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {metrics.totalSteps}
              </p>
            </div>
            <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-950 rounded-lg flex items-center justify-center">
              <Layers className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Bottlenecks
              </p>
              <p className="text-3xl font-bold text-red-600 dark:text-red-400 mt-2">
                {metrics.bottlenecks}
              </p>
            </div>
            <div className="w-12 h-12 bg-red-100 dark:bg-red-950 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Avg Delay
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {metrics.avgDelay}h
              </p>
            </div>
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-950 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                SLA Compliance
              </p>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-2">
                {metrics.slaCompliance}%
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 dark:bg-green-950 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Process Delay Heatmap
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={heatmapData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#374151"
                opacity={0.1}
              />
              <XAxis
                dataKey="name"
                stroke="#6B7280"
                tick={{ fill: "#6B7280", fontSize: 12 }}
              />
              <YAxis
                stroke="#6B7280"
                tick={{ fill: "#6B7280" }}
                label={{
                  value: "Hours",
                  angle: -90,
                  position: "insideLeft",
                  fill: "#6B7280",
                }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1F2937",
                  border: "none",
                  borderRadius: "8px",
                  color: "#fff",
                }}
              />
              <Bar dataKey="delay" radius={[8, 8, 0, 0]}>
                {heatmapData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      entry.delay > 0
                        ? entry.delay > 5
                          ? "#EF4444"
                          : "#F59E0B"
                        : "#10B981"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Duration vs SLA Target
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={heatmapData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#374151"
                opacity={0.1}
              />
              <XAxis
                dataKey="name"
                stroke="#6B7280"
                tick={{ fill: "#6B7280", fontSize: 12 }}
              />
              <YAxis
                stroke="#6B7280"
                tick={{ fill: "#6B7280" }}
                label={{
                  value: "Hours",
                  angle: -90,
                  position: "insideLeft",
                  fill: "#6B7280",
                }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1F2937",
                  border: "none",
                  borderRadius: "8px",
                  color: "#fff",
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="duration"
                stroke="#6366F1"
                strokeWidth={2}
                name="Actual Duration"
              />
              <Line
                type="monotone"
                dataKey="sla"
                stroke="#10B981"
                strokeWidth={2}
                strokeDasharray="5 5"
                name="SLA Target"
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
};

// Upload Page
const UploadPage = () => {
  const { setAnalysis, addToHistory } = useStore();
  const [loading, setLoading] = useState(false);

  const handleAnalyze = () => {
    setLoading(true);
    setTimeout(() => {
      const analysis = analyzeProcess(MOCK_PROCESS_DATA);
      setAnalysis(analysis);
      addToHistory(analysis);
      setLoading(false);
      window.location.hash = "#dashboard";
    }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Upload Process Data
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Analyze your business process to identify bottlenecks
        </p>
      </div>

      <Card className="p-8">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Process Name
            </label>
            <input
              type="text"
              value={MOCK_PROCESS_DATA.processName}
              readOnly
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Process Steps Preview
            </label>
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 max-h-96 overflow-y-auto">
              <pre className="text-xs text-gray-700 dark:text-gray-300 font-mono">
                {JSON.stringify(MOCK_PROCESS_DATA.steps, null, 2)}
              </pre>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-4">
            <Button
              onClick={handleAnalyze}
              disabled={loading}
              className="flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Activity className="w-4 h-4" />
                  Analyze Process
                </>
              )}
            </Button>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Click to analyze the process and detect bottlenecks
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-6 bg-indigo-50 dark:bg-indigo-950 border-indigo-200 dark:border-indigo-800">
        <div className="flex gap-3">
          <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-indigo-900 dark:text-indigo-200 mb-1">
              Expected Data Format
            </h4>
            <p className="text-sm text-indigo-700 dark:text-indigo-300">
              Each process step should include: step name, average duration
              (hours), SLA target (hours), number of cases, and delay
              occurrences.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

// Analyzer Page
const AnalyzerPage = () => {
  const { currentAnalysis } = useStore();
  const [expandedSteps, setExpandedSteps] = useState({});

  if (!currentAnalysis) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <AlertTriangle className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          No Analysis Available
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Upload and analyze process data first
        </p>
        <Button onClick={() => (window.location.hash = "#upload")}>
          Upload Process Data
        </Button>
      </div>
    );
  }

  const toggleStep = (index) => {
    setExpandedSteps((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Bottleneck Analysis
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Steps ranked by severity and impact
        </p>
      </div>

      <div className="space-y-4">
        {currentAnalysis.steps.map((step, index) => (
          <Card key={index} className={`overflow-hidden ${step.bgColor}`}>
            <div
              className="p-6 cursor-pointer"
              onClick={() => toggleStep(index)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {step.name}
                    </h3>
                    <Badge variant={step.severity}>{step.severity}</Badge>
                    {step.isBottleneck && (
                      <TooltipWrapper content="This step exceeds SLA target and is causing delays">
                        <div className="flex items-center gap-1 text-red-600 dark:text-red-400">
                          <AlertTriangle className="w-4 h-4" />
                          <span className="text-xs font-medium">
                            Bottleneck
                          </span>
                        </div>
                      </TooltipWrapper>
                    )}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">
                        Avg Duration
                      </p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {step.avgDuration}h
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">
                        SLA Target
                      </p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {step.slaTarget}h
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">
                        Delay Rate
                      </p>
                      <p className={`font-semibold ${step.textColor}`}>
                        {step.delayRate}%
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">Cases</p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {step.cases}
                      </p>
                    </div>
                  </div>
                </div>

                <button className="ml-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                  {expandedSteps[index] ? (
                    <ChevronDown className="w-5 h-5" />
                  ) : (
                    <ChevronRight className="w-5 h-5" />
                  )}
                </button>
              </div>

              {expandedSteps[index] && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-3">
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                      Insight
                    </h4>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      {step.isBottleneck ? (
                        <>
                          This step is <strong>exceeding SLA</strong> by{" "}
                          {step.variance}h on average. With{" "}
                          {step.delayOccurrences} delay occurrences out of{" "}
                          {step.cases} cases, this represents a critical
                          bottleneck requiring immediate attention.
                        </>
                      ) : step.severity === "Medium" ? (
                        <>
                          This step is operating at{" "}
                          <strong>80-100% of SLA capacity</strong>. While
                          currently within target, there's high risk of becoming
                          a bottleneck. Monitor closely for degradation.
                        </>
                      ) : (
                        <>
                          This step is performing{" "}
                          <strong>within acceptable parameters</strong>.
                          Continue monitoring to maintain performance standards.
                        </>
                      )}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Variance from SLA
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {step.variance}h
                      </p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Delay Occurrences
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {step.delayOccurrences}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

// History Page
const HistoryPage = () => {
  const { analysisHistory, loadFromHistory } = useStore();

  const handleReopen = (id) => {
    loadFromHistory(id);
    window.location.assign("#dashboard");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Analysis History
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          View and reopen previous analyses
        </p>
      </div>

      {analysisHistory.length === 0 ? (
        <Card className="p-12">
          <div className="text-center">
            <History className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No History Yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Your analyzed processes will appear here
            </p>
            <Button onClick={() => (window.location.hash = "#upload")}>
              Start New Analysis
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {analysisHistory.map((analysis) => (
            <Card
              key={analysis.id}
              className="p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {analysis.processName}
                  </h3>
                  <div className="flex items-center gap-6 text-sm text-gray-600 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {new Date(analysis.timestamp).toLocaleDateString()}{" "}
                      {new Date(analysis.timestamp).toLocaleTimeString()}
                    </span>
                    <span>{analysis.metrics.totalSteps} steps</span>
                    <span className="text-red-600 dark:text-red-400 font-medium">
                      {analysis.metrics.bottlenecks} bottlenecks
                    </span>
                    <span>
                      {analysis.metrics.slaCompliance}% SLA compliance
                    </span>
                  </div>
                </div>
                <Button
                  onClick={() => handleReopen(analysis.id)}
                  variant="secondary"
                >
                  Reopen Analysis
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

// ==================== MAIN APP ====================
const App = () => {
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { darkMode, toggleDarkMode } = useStore();

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1) || "dashboard";
      setCurrentPage(hash);
    };

    window.addEventListener("hashchange", handleHashChange);
    handleHashChange();

    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const navigation = [
    { name: "Dashboard", icon: Activity, id: "dashboard" },
    { name: "Upload Data", icon: Upload, id: "upload" },
    { name: "Analyzer", icon: AlertTriangle, id: "analyzer" },
    { name: "History", icon: History, id: "history" },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case "upload":
        return <UploadPage />;
      case "analyzer":
        return <AnalyzerPage />;
      case "history":
        return <HistoryPage />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "w-64" : "w-20"
          } bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 flex flex-col`}
        >
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
              {sidebarOpen ? (
                <>
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
                    <Activity className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="font-bold text-gray-900 dark:text-white">
                      Bottleneck
                    </h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Detector
                    </p>
                  </div>
                </>
              ) : (
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center mx-auto">
                  <Activity className="w-6 h-6 text-white" />
                </div>
              )}
            </div>
          </div>

          <nav className="flex-1 p-4 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;

              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? "bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  } ${!sidebarOpen && "justify-center"}`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {sidebarOpen && (
                    <span className="font-medium">{item.name}</span>
                  )}
                </a>
              );
            })}
          </nav>

          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <Menu className="w-5 h-5" />
              {sidebarOpen && <span className="font-medium">Collapse</span>}
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top Bar */}
          <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Operational Bottleneck Detector
                </h1>
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={toggleDarkMode}
                  className="p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  {darkMode ? (
                    <Sun className="w-5 h-5" />
                  ) : (
                    <Moon className="w-5 h-5" />
                  )}
                </button>

                <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <Settings className="w-5 h-5 text-white" />
                </div>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 overflow-y-auto p-6">{renderPage()}</main>
        </div>
      </div>
    </div>
  );
};

export default App;
