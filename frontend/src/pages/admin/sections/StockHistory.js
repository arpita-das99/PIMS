import React, { useEffect, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  ArrowDownLeft,
  ArrowUpRight,
  ShieldAlert,
  ShoppingCart,
} from "lucide-react";
import "./StockHistory.css";
import { getStockHistory } from "../../../services/stockHistoryService";
import { toast } from "sonner";

const typeClasses = {
  "Stock In": "sh-badge-teal",
  "Stock Out": "sh-badge-red",
  Sold: "sh-badge-orange",
  Adjustment: "sh-badge-indigo",
};

const StockHistory = () => {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [stockHistory, setStockHistory] = useState([]);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const data = await getStockHistory();
        setStockHistory(data);
      } catch (error) {
        console.error(error);
        toast.error("Unable to load stock history. Please refresh and try again.");
      }
    };

    fetchLogs();
  }, []);

  const filtered = stockHistory.filter((item) => {
    const matchSearch = item.medicine?.name
      ?.toLowerCase()
      .includes(search.toLowerCase());
    const matchType = filterType === "All" || item.type === filterType;
    return matchSearch && matchType;
  });

  return (
    <div className="stock-history">
      {/* ── SECTION HEADER ── */}
      <div className="stock-history-header">
        <div>
          <p className="stock-history-sub">
            Real-time audit log of all workspace inventory mutations
          </p>
        </div>
      </div>

      {/* ── FILTER TOOLBAR MODULE ── */}
      <div className="stock-history-filters">
        <div className="sh-search-wrapper">
          <Search size={16} className="sh-search-icon" />
          <input
            className="sh-search"
            type="text"
            placeholder="Search auditing..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="sh-select-wrapper">
          <SlidersHorizontal size={14} className="sh-filter-icon" />
          <select
            className="sh-select"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="All">All Types</option>
            <option value="Stock In">Stock In (Additions)</option>
            <option value="Stock Out">Stock Out (Dispensations)</option>
            <option value="Sold">Sold</option>
            <option value="Adjustment">Adjustment (Discrepancies)</option>
          </select>
        </div>
      </div>

      {/* ── PREMIUM MUTATION AUDIT MATRIX ── */}
      <div className="sh-table-wrapper">
        <table className="sh-table">
          <thead>
            <tr>
              <th width="40">#</th>
              <th>Medicine Name</th>
              <th>Mutation Type</th>
              <th>Delta Quantity</th>
              <th>Executed By</th>
              <th>Batch ID</th>
              <th>Timestamp</th>
              <th>System Log Notes</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length > 0 ? (
              filtered.map((item, i) => (
                <tr key={item._id || item.id}>
                  <td className="td-muted">{i + 1}</td>
                  <td className="td-name">{item.medicine?.name}</td>
                  <td>
                    <span className={`sh-type-badge ${typeClasses[item.type]}`}>
                      {item.type === "Stock In" && (
                        <ArrowUpRight
                          size={12}
                          style={{ marginRight: "4px" }}
                        />
                      )}
                      {item.type === "Stock Out" && (
                        <ArrowDownLeft
                          size={12}
                          style={{ marginRight: "4px" }}
                        />
                      )}
                      {item.type === "Sold" && (
                        <ShoppingCart size={12} style={{ marginRight: "4px" }} />
                      )}
                      {item.type === "Adjustment" && (
                        <ShieldAlert size={12} style={{ marginRight: "4px" }} />
                      )}
                      {item.type}
                    </span>
                  </td>
                  <td
                    className={
                      item.type === "Stock Out" || item.type === "Sold"
                        ? "td-negative"
                        : "td-positive"
                    }
                  >
                    {item.type === "Stock Out" || item.type === "Sold" ? "-" : "+"}
                    {item.quantity} units
                  </td>
                  <td className="td-dark">{item.by}</td>
                  <td>
                    <span className="batch-pill">{item.batch}</span>
                  </td>
                  <td className="td-muted">
                    <span className="date-block">
                      {new Date(item.createdAt).toLocaleDateString("en-IN")}
                    </span>
                    <span className="time-block">
                      {new Date(item.createdAt).toLocaleTimeString("en-IN")}
                    </span>
                  </td>
                  <td className="td-note">{item.note}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="td-empty">
                  No computational logging nodes correspond with your filtering
                  metrics.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ── METRIC AUDIT LOG SHEET FOOTER ── */}
      <div className="sh-footer">
        <p className="sh-count">
          Showing <strong>{filtered.length}</strong> out of{" "}
          <strong>{stockHistory.length}</strong> real-time audit ledger
          sequences recorded.
        </p>
      </div>
    </div>
  );
};

export default StockHistory;
