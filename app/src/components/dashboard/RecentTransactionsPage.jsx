import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import MobileIncomeExpenseDetails from "./MobileIncomeExpenseDetails";
import "../../styles/mobileIncomeExpense.css";
import "./mobileDashboard-redesign.css";

export default function RecentTransactionsPage({
  dashboardData,
  selectedYear,
  selectedMonth,
  setSelectedYear,
  setSelectedMonth,
  last6Months,
  onAddIncome,
  onAddExpense,
  onDelete
}) {
  const navigate = useNavigate();
  const [typeFilter, setTypeFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  const transactions = useMemo(() => {
    return (dashboardData?.transactions || [])
      .filter(item => {
        const date = new Date(item.date);
        return !Number.isNaN(date.getTime()) &&
          date.getMonth() + 1 === selectedMonth &&
          date.getFullYear() === selectedYear;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [dashboardData, selectedMonth, selectedYear]);

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return transactions.filter(item => {
      const matchesType =
        typeFilter === "All" || item.type === typeFilter;

      const searchable = [
        item.description,
        item.category,
        item.type,
        item.paidBy,
        item.paymentMode
      ].join(" ").toLowerCase();

      return matchesType && (!query || searchable.includes(query));
    });
  }, [transactions, typeFilter, search]);

  const selected = transactions.find(
    item => String(item._id || item.id) === String(selectedId)
  );

  const handleEdit = () => {
    if (!selected) return;

    if (selected.type === "Income") {
      onAddIncome?.(selected);
    } else {
      onAddExpense?.(selected);
    }
  };

  return (
    <main className="nf-dashboard nf-activity-page">
      <header className="nf-header">
        <button className="nf-avatar" onClick={() => navigate("/personal-budget")}
          aria-label="Back to dashboard">
          ←
        </button>
        <div className="nf-header-quote">
          <span>ACTIVITY</span>
          <span>Your transaction history</span>
        </div>
      </header>

      <section className="nf-section nf-activity-content">
        <div className="nf-section-heading">
          <div>
            <span className="nf-eyebrow">MONEY MOVEMENT</span>
            <h2>Transactions</h2>
          </div>
          <span className="nf-muted">{filteredTransactions.length} entries</span>
        </div>

        <div className="nf-activity-filters">
          <label>
            <span>Month</span>
            <select
              value={`${selectedYear}-${selectedMonth}`}
              onChange={event => {
                const [year, month] = event.target.value.split("-").map(Number);
                setSelectedYear(year);
                setSelectedMonth(month);
                setSelectedId(null);
              }}
            >
              {last6Months.map(item => (
                <option
                  key={`${item.year}-${item.month}`}
                  value={`${item.year}-${item.month}`}
                >
                  {item.label} {item.year}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span>Type</span>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
              <option>All</option>
              <option>Income</option>
              <option>Expense</option>
              <option>Investment</option>
            </select>
          </label>

          <input
            type="search"
            placeholder="Search transactions..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            aria-label="Search transactions"
          />
        </div>

        <div className="nf-transaction-panel">
          {filteredTransactions.length ? (
            <MobileIncomeExpenseDetails
              transactions={filteredTransactions}
              onSelect={setSelectedId}
            />
          ) : (
            <div className="mobile-empty">No transactions found.</div>
          )}

          {selected && (
            <div className="nf-selected-actions">
              <button onClick={handleEdit}>Edit selected</button>
              <button
                className="delete"
                onClick={() => {
                  onDelete?.([selectedId]);
                  setSelectedId(null);
                }}
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </section>

      <nav className="nf-bottom-nav nf-reference-nav" aria-label="Main navigation">
        <button onClick={() => navigate("/personal-budget")}>
          <span aria-hidden="true">⌂</span><small>Home</small>
        </button>
        <button className="active">
          <span aria-hidden="true">⌁</span><small>Activity</small>
        </button>
      </nav>
    </main>
  );
}
