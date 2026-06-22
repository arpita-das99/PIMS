import React, { useEffect, useState } from "react";
import "./SalesHistory.css";
import { getBills } from "../../../services/billService";
import { toast } from "sonner";

const SalesHistory = () => {
  const [bills, setBills] = useState([]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await getBills();
        setBills(data);
      } catch (error) {
        console.error(error);
        toast.error("Unable to load sales history. Please refresh and try again.");
      }
    };

    fetchOrders();
  }, []);

  return (
    <div className="sales-history">
      <div className="sales-header">
        <div>
          <h2 className="sales-title">Sales History</h2>
          <p className="sales-subtitle">Monitor completed sales and invoices</p>
        </div>
      </div>

      <div className="sales-table-wrapper">
        <table className="sales-table">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Customer</th>
              <th>Item</th>
              <th>Amount</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            {bills.map((bill) => (
              <tr key={bill._id}>
                <td>#{bill.billNumber || bill.orderId}</td>
                <td>{bill.customer}</td>
                <td>{bill.medicine?.name || "Unknown"}</td>
                <td>{bill.totalAmount}</td>
                <td>{new Date(bill.createdAt).toLocaleDateString("en-IN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SalesHistory;
