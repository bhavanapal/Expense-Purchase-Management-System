import { useEffect } from "react";

import {
  Wallet,
  ShoppingCart,
  CreditCard,
  Clock,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import { useDashboardStore } from "../stores/dashboard.store";
import StatCard from "../components/common/StatCard";
import PageHeader from "../components/common/PageHeader";
import { formatCurrency } from "../utils/format";

const COLORS = [
  "#2563eb",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#ef4444",
  "#06b6d4",
  "#64748b",
];

export default function Dashboard() {
  const { dashboard, loading, error, fetchDashboard } =
    useDashboardStore();

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  if (loading && !dashboard) {
    return <div className="p-10 text-center">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 p-5 text-red-600">
        {error}
        <button
          onClick={() => void fetchDashboard()}
          className="ml-3 underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!dashboard) {
    return <div>No dashboard data available.</div>;
  }

  const summary = dashboard.summary;

  const stats = [
    {
      title: "Total Expenses",
      amount: summary.totalExpenses,
      icon: Wallet,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Total Purchases",
      amount: summary.totalPurchases,
      icon: ShoppingCart,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Amount Paid",
      amount: summary.totalAmountPaid,
      icon: CreditCard,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Outstanding Payments",
      amount: summary.outstandingPayments,
      icon: Clock,
      color: "bg-orange-50 text-orange-600",
    },
  ];

  const paymentData = [
    { name: "Cash", value: summary.cashExpenses ?? 0 },
    { name: "Online", value: summary.onlineExpenses ?? 0 },
  ];

  const gstData = [
    { name: "GST Purchases", value: summary.gstPurchases ?? 0 },
    { name: "Non-GST Purchases", value: summary.nonGstPurchases ?? 0 },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Overview of your company financial performance."
        action={
          <button
            onClick={() => void fetchDashboard()}
            className="rounded-lg border bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50"
          >
            Refresh Data
          </button>
        }
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            {...stat}
            description="Live database summary"
          />
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="rounded-xl border bg-white p-5">
          <h2 className="mb-6 font-semibold text-slate-800">
            Monthly Expenses
          </h2>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dashboard.monthlyExpenses ?? []}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip
                formatter={(value) => formatCurrency(Number(value))}
              />
              <Bar
                dataKey="amount"
                fill="#2563eb"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <h2 className="mb-6 font-semibold text-slate-800">
            Expense Category Breakdown
          </h2>

          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={dashboard.expenseCategories ?? []}
                dataKey="amount"
                nameKey="category"
                outerRadius={100}
                label
              >
                {(dashboard.expenseCategories ?? []).map((_, index) => (
                  <Cell
                    key={index}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip
                formatter={(value) => formatCurrency(Number(value))}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="rounded-xl border bg-white p-5">
          <h2 className="mb-5 font-semibold">Cash vs Online Expenses</h2>

          <div className="space-y-5">
            {paymentData.map((item, index) => {
              const total = paymentData.reduce(
                (sum, current) => sum + current.value,
                0
              );

              const percentage = total
                ? (item.value / total) * 100
                : 0;

              return (
                <div key={item.name}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span>{item.name}</span>
                    <span className="font-semibold">
                      {formatCurrency(item.value)}
                    </span>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${
                        index === 0 ? "bg-blue-500" : "bg-emerald-500"
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <h2 className="mb-5 font-semibold">GST vs Non-GST Purchases</h2>

          <div className="space-y-5">
            {gstData.map((item, index) => {
              const total = gstData.reduce(
                (sum, current) => sum + current.value,
                0
              );

              const percentage = total
                ? (item.value / total) * 100
                : 0;

              return (
                <div key={item.name}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span>{item.name}</span>
                    <span className="font-semibold">
                      {formatCurrency(item.value)}
                    </span>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${
                        index === 0 ? "bg-purple-500" : "bg-orange-500"
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}