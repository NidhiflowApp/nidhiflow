import React, { useMemo, useState, useContext, useRef, useEffect } from "react";
import "../../styles/mobileDashboard.css";
import "./mobileDashboard-redesign.css";
import { useNavigate } from "react-router-dom";
import authService from "../../services/authService";
import MobileIncomeExpenseDetails from "./MobileIncomeExpenseDetails";
import MonthlyExpenseTrend from "../charts/MonthlyExpenseTrend";
import apiClient from "../../services/apiClient";
import "../../styles/mobileIncomeExpense.css";
import "../../styles/mobilePageScroll.css";
import { ConfigContext } from "../../layouts/DashboardLayout";

const money = (value, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(Number(value || 0));

const percent = (value) =>
  Math.max(0, Math.min(100, Number(value || 0)));

function MobileDashboard({
  dashboardData,
  monthlyReport,
  planningConfig,
  selectedYear,
  selectedMonth,
  setSelectedYear,
  setSelectedMonth,
  last6Months,
  onAddIncome,
  onAddExpense,
  onDelete,
  refetchDashboard
}) {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedTransactionId, setSelectedTransactionId] = useState(null);
  const [monthlyExpenseTrend, setMonthlyExpenseTrend] = useState([]);

  const [monthPickerOpen, setMonthPickerOpen] = useState(false);
  const monthPickerRef = useRef(null);
  useEffect(() => {
    if (!monthPickerOpen) return;
    const handleOutside = (event) => {
      if (monthPickerRef.current && !monthPickerRef.current.contains(event.target)) setMonthPickerOpen(false);
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [monthPickerOpen]);

  // nf-expense-trend-fetch
  useEffect(() => {
    let cancelled = false;

    const loadExpenseTrend = async () => {
      try {
        const month = `${selectedYear}-${String(selectedMonth).padStart(2, "0")}`;
        const response = await apiClient.get(
          `/financial-insights?month=${month}`
        );

        const insights = response.data;
        const rawTrend = Array.isArray(insights?.monthlyTrend)
          ? insights.monthlyTrend
          : [];



        const byMonth = new Map(
          rawTrend.map(item => [
            `${item.year}-${String(item.month).padStart(2, "0")}`,
            Number(item.amount || 0)
          ])
        );

        const end = new Date(selectedYear, selectedMonth - 1, 1);
        const sixMonths = [];

        for (let offset = 5; offset >= 0; offset--) {
          const date = new Date(end.getFullYear(), end.getMonth() - offset, 1);
          const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

          sixMonths.push({
            month: date.toLocaleDateString("en-IN", { month: "short" }),
            amount: byMonth.get(key) || 0
          });
        }

        console.log("[NidhiFlow mobile] selected month:", month);
        console.log("[NidhiFlow mobile] mapped six months:", sixMonths);
        console.log("[NidhiFlow mobile] API URL:", `${process.env.REACT_APP_API_URL || "http://localhost:5000"}/api/financial-insights?month=${month}`);
        if (!cancelled) setMonthlyExpenseTrend(sixMonths);
      } catch (error) {
        console.error("Expense trend loading failed:", error);
        if (!cancelled) setMonthlyExpenseTrend([]);
      }
    };

    loadExpenseTrend();

    return () => {
      cancelled = true;
    };
  }, [selectedYear, selectedMonth]);
  const configContext = useContext(ConfigContext);

  const summary = monthlyReport?.summary || {};
  const income = Number(summary.totalIncome || 0);
  const expense = Number(summary.totalExpense || 0);
  const investment = Number(summary.totalInvestment || 0);
  const netSavings = Number(summary.netSavings || 0);
  const savingsRate = Number(summary.savingsRate || 0);
  const currency = planningConfig?.currency || "INR";

  const monthlyBudget = Number(planningConfig?.monthlyBudget || 0);
  const savingsGoal = Number(planningConfig?.savingsGoal || 0);
  const budgetUsed = monthlyBudget > 0 ? (expense / monthlyBudget) * 100 : 0;
  const goalProgress = savingsGoal > 0
    ? (Math.max(0, netSavings) / savingsGoal) * 100
    : 0;

  const monthLabel = new Date(selectedYear, selectedMonth - 1, 1)
    .toLocaleDateString("en-IN", { month: "short", year: "numeric" });

  const transactions = useMemo(() => {
    const all = dashboardData?.transactions || [];
    return all.filter((item) => {
      const date = new Date(item.date);
      return !Number.isNaN(date.getTime()) &&
        date.getMonth() + 1 === selectedMonth &&
        date.getFullYear() === selectedYear;
    }).sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [dashboardData, selectedMonth, selectedYear]);

  if (!monthlyReport) {
    return <div className="nf-loading">Preparing your financial overview...</div>;
  }

  const selectedTransaction = transactions.find(
    (item) => String(item._id || item.id) === String(selectedTransactionId)
  );

  const cycleMonth = (direction) => {
    const months = [...(last6Months || [])];
    if (!months.length) return;

    const current = months.findIndex(
      (item) => item.month === selectedMonth && item.year === selectedYear
    );
    const next = months[(current + direction + months.length) % months.length];

    if (next) {
      setSelectedYear(next.year);
      setSelectedMonth(next.month);
    }
  };

  const handleEdit = () => {
    if (!selectedTransaction) return;

    if (selectedTransaction.type === "Income") {
      onAddIncome?.(selectedTransaction);
    } else {
      onAddExpense?.(selectedTransaction);
    }
  };

  const categoryRows = (monthlyReport?.categorySplit?.expenseByCategory || [])
    .slice()
    .sort((a, b) => Number(b.total) - Number(a.total));

  const topCategoryRows = categoryRows.slice(0, 5);
  const categoryColors = [
    "#27d18b", "#ffb454", "#48b9ef", "#a35cff",
    "#ff6482", "#e4d94f", "#38d6c5", "#ff8f40",
    "#7f9cff", "#db70e8", "#a4d65e", "#f26eaf",
    "#5bc0eb", "#f7b267", "#9bdeac", "#c77dff"
  ];
  const donutCircumference = 2 * Math.PI * 34;
  const categoryTotal = categoryRows.reduce(
    (sum, item) => sum + Math.max(0, Number(item.total) || 0),
    0
  );
  const activeCategory = categoryRows.find(
    item => item.category === selectedCategory
  );

  return (
    <main className="nf-dashboard">
      <header className="nf-header">
        <img className="nf-brand-logo" src="/nidhiflow-logo-transparent.png" alt="NidhiFlow" />
        <div className="nf-header-quote">
          <span>Don't Save what is left after Spending.</span>
          <span>Spend what is left after Saving.</span>
        </div>
        <button
          className="nf-avatar"
          aria-label="Log out"
          title="Log out"
          onClick={() => {
            authService.logout();
            navigate("/login");
          }}
        >
          {(() => {
            const fullName = (localStorage.getItem("userName") || "User").trim();
            const parts = fullName.split(/\s+/).filter(Boolean);
            const first = (parts[0] || "U")[0].toUpperCase();
            const second = parts.length > 1
              ? parts[parts.length - 1][0].toUpperCase()
              : (parts[0] || "U")[1]?.toUpperCase() || "";
            return (
              <>
                <span className="nf-initial-first">{first}</span>
                <span className="nf-initial-second">{second}</span>
              </>
            );
          })()}
        </button>
      </header>

      {monthPickerOpen && (
  <button
    type="button"
    className="nf-month-backdrop"
    aria-label="Close month filter"
    onClick={() => setMonthPickerOpen(false)}
  />
)}
<div className="nf-month-switch nf-month-actions nf-premium-toolbar">
  <div className="nf-month-picker-wrap" ref={monthPickerRef}>
    <button className="nf-month-pill" aria-label="Choose month"
      onClick={() => setMonthPickerOpen((open) => !open)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>
      <span>{new Date(selectedYear, selectedMonth - 1, 1).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</span>
      <svg className="nf-month-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </button>
    {monthPickerOpen && (
      <div className="nf-month-dropdown">
        {(last6Months || []).slice(0, 6).map((item) => (
          <button key={`${item.year}-${item.month}`}
            className={item.month === selectedMonth && item.year === selectedYear ? "active" : ""}
            onClick={() => {
              setSelectedYear(item.year);
              setSelectedMonth(item.month);
              setMonthPickerOpen(false);
            }}>
            {new Date(item.year, item.month - 1, 1).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
          </button>
        ))}
      </div>
    )}
  </div>
  <div className="nf-month-action-icons">
    <button className="nf-toolbar-pill income" onClick={() => onAddIncome?.()} aria-label="Add income" title="Add income">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Income</span>
    </button>
    <button className="nf-toolbar-pill expense" onClick={() => onAddExpense?.()} aria-label="Add expense" title="Add expense">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg><span>Expense</span>
    </button>
    <button className="nf-toolbar-pill configuration" onClick={() => configContext?.openConfig?.()} aria-label="Configuration" title="Configuration">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.2h-2.6v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1A1.7 1.7 0 0 0 8 15a1.7 1.7 0 0 0-1.5-1H6.3v-2.6h.2A1.7 1.7 0 0 0 8 10a1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5v-.2H15v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2v2.6h-.2a1.7 1.7 0 0 0-1.5 1z"/></svg><span>Config</span>
    </button>
  </div>
</div><div className="nf-horizontal-overview">
<section className="nf-section nf-horizontal-balance">
  <div className="nf-section-heading">
    <div>
      <span className="nf-eyebrow">YOUR OVERVIEW</span>
      <h2>Net Balance</h2>
    </div>
  </div>
  <div className="nf-balance-card">
    <div className="nf-orb nf-orb-one" />
    <div className="nf-orb nf-orb-two" />
    <div className="nf-balance-content">
      <span className="nf-card-caption">MONTHLY NET BALANCE</span>
      <h2>{money(netSavings, currency)}</h2>
      <div className="nf-balance-foot">
        <span className={netSavings >= 0 ? "nf-positive" : "nf-negative"}>
          {netSavings >= 0 ? "+" : "-"} {savingsRate}% savings rate
        </span>
        <span>Income - spending - investments</span>
      </div>
    </div>
    <div className="nf-balance-ring">
      <div className="nf-ring-inner">
        <span>NET</span>
        <strong>{netSavings >= 0 ? "+" : "-"}</strong>
      </div>
    </div>
  </div>
</section>
<section className="nf-section">
        <div className="nf-section-heading">
          <div>
            <span className="nf-eyebrow">WHERE IT GOES</span>
            <h2>Spending categories</h2>
          </div>
          <span className="nf-muted">{categoryRows.length} categories</span>
        </div>

        <div className="nf-category-card nf-reference-category-card">
          {categoryRows.length ? <>
            <div
              className="nf-category-donut"
              style={{ position: "relative", padding: 0, overflow: "visible" }}
              aria-label="Expense category donut chart"
            >
              <svg
                viewBox="0 0 100 100"
                role="img"
                aria-label="Tap a segment to view category details"
                style={{ width: "100%", height: "100%", display: "block" }}
              >
                <circle
                  cx="50"
                  cy="50"
                  r="34"
                  fill="none"
                  stroke="#29243e"
                  strokeWidth="16"
                />
                {categoryRows.map((item, index) => {
                  const value = Math.max(0, Number(item.total) || 0);
                  const fraction = categoryTotal > 0 ? value / categoryTotal : 0;
                  const angleSpan = fraction * 360;
                  const gapAngle = Math.min(2, angleSpan * 0.12);
                  const startAngle = -90 + categoryRows
                    .slice(0, index)
                    .reduce((sum, row) => {
                      const rowValue = Math.max(0, Number(row.total) || 0);
                      return sum + (categoryTotal > 0 ? rowValue / categoryTotal * 360 : 0);
                    }, 0);

                  const arcStart = startAngle + gapAngle / 2;
                  const arcEnd = startAngle + angleSpan - gapAngle / 2;
                  const isSelected = selectedCategory === item.category;

                  if (angleSpan <= gapAngle) return null;

                  const point = angle => {
                    const radians = angle * Math.PI / 180;
                    return {
                      x: 50 + 34 * Math.cos(radians),
                      y: 50 + 34 * Math.sin(radians)
                    };
                  };

                  const p1 = point(arcStart);
                  const p2 = point(arcEnd);
                  const largeArc = (arcEnd - arcStart) > 180 ? 1 : 0;

                  const pathData = [
                    `M ${p1.x} ${p1.y}`,
                    `A 34 34 0 ${largeArc} 1 ${p2.x} ${p2.y}`
                  ].join(" ");

                  return (
                    <path
                      key={item.category}
                      d={pathData}
                      fill="none"
                      stroke={categoryColors[index % categoryColors.length]}
                      strokeWidth={isSelected ? 18 : 16}
                      strokeLinecap="butt"
                      vectorEffect="non-scaling-stroke"
                      style={{
                        cursor: "pointer",
                        transition: "stroke-width 140ms ease"
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`${item.category}: ${money(item.total, currency)}`}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedCategory(
                        isSelected ? null : item.category
                      )}
                      onKeyDown={event => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelectedCategory(isSelected ? null : item.category);
                        }
                      }}
                    />
                  );
                })}
              </svg>

              <div
                style={{
                  position: "absolute",
                  inset: "25%",
                  borderRadius: "50%",
                  background: "#15142a",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  padding: 3,
                  pointerEvents: "none",
                  overflow: "hidden"
                }}
              >
                <strong style={{ fontSize: activeCategory ? 9 : 10, lineHeight: 1.15, whiteSpace: "nowrap" }}>
                  {activeCategory
                    ? money(activeCategory.total, currency)
                    : money(expense, currency)}
                </strong>
                <small style={{
                  fontSize: 7,
                  lineHeight: 1.15,
                  marginTop: 3,
                  whiteSpace: "normal",
                  overflowWrap: "normal",
                  wordBreak: "normal",
                  textAlign: "center",
                  maxWidth: "100%"
                }}>
                  {activeCategory
                    ? activeCategory.category
                    : "Total"}
                </small>
              </div>
            </div>

            <div className="nf-category-legend">
              {topCategoryRows.map((item, index) => {

                return (
                  <button
                    type="button"
                    className="nf-category-row"
                    key={item.category}
                    onClick={() => setSelectedCategory(
                      selectedCategory === item.category ? null : item.category
                    )}
                    aria-pressed={selectedCategory === item.category}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      textAlign: "left",
                      background: "transparent",
                      border: 0,
                      cursor: "pointer"
                    }}
                  >
                    <span
                      className="nf-category-dot"
                      style={{
                        background: categoryColors[index % categoryColors.length],
                        flexShrink: 0
                      }}
                    />
                    <span
                      className="nf-category-label"
                      style={{
                        display: "flex",
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 6,
                        minWidth: 0,
                        flex: 1
                      }}
                    >
                      <span style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap"
                      }}>
                        {item.category}
                      </span>
                      <strong style={{ whiteSpace: "nowrap" }}>
                        {money(item.total, currency)}
                      </strong>
                    </span>
                  </button>
                );
              })}
            </div>
          </> : (
            <div className="nf-empty-state">No expense categories recorded this month yet.</div>
          )}
        </div>
      </section>
</div>

            <section className="nf-monthly-summary" aria-label="Monthly summary">
        <div className="nf-summary-title">MONTHLY SUMMARY</div>
        <div className="nf-summary-grid">
          <article className="nf-summary-item income nf-summary-mini-card">
            <div className="nf-summary-label">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14l5-5 5 5M12 9v10"/></svg>
              <span>Income</span>
            </div>
            <strong>{money(income, currency)}</strong>
          </article>
          <article className="nf-summary-item expense nf-summary-mini-card">
            <div className="nf-summary-label">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5M12 5v10"/></svg>
              <span>Expenses</span>
            </div>
            <strong>{money(expense, currency)}</strong>
          </article>
          <article className="nf-summary-item investment nf-summary-mini-card">
            <div className="nf-summary-label">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17l6-6 4 4 8-9M15 6h6v6"/></svg>
              <span>Investments</span>
            </div>
            <strong>{money(investment, currency)}</strong>
          </article>
        </div>
      </section>


            <section className="nf-expense-trend-card" aria-label="Six month expense trend">
        <div className="nf-expense-trend-heading">
          <span className="nf-eyebrow">SPENDING HISTORY</span>
          <h2>Spending Trends</h2>
          <span className="nf-expense-trend-period">6 months</span>
        </div>
        <div className="nf-expense-trend-chart">

          <MonthlyExpenseTrend data={monthlyExpenseTrend} />
        </div>
      </section>


      <nav className="nf-bottom-nav nf-reference-nav" aria-label="Main navigation">
        <button className="active" onClick={() => refetchDashboard?.()}>
          <span aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10.5L12 3l9 7.5V21h-6v-6H9v6H3z"/></svg></span><small>Home</small>
        </button>
        <button onClick={() => navigate("/recent-transactions")}>
          <span aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg></span><small>Activity</small>
        </button>
      </nav>
    </main>
  );
}

export default MobileDashboard;














