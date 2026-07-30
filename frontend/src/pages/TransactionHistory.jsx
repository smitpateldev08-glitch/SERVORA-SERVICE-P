import React, { useEffect, useState } from 'react';
import API from '../services/api';

export default function TransactionHistory() {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    API.get('/payment/my-transactions').then((res) => setTransactions(res.data.transactions));
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Payment History</h2>
      {transactions.map((t) => (
        <div key={t._id} className="bg-white p-4 mb-3 rounded-xl border flex justify-between">
          <div>
            <p className="font-bold">Txn: {t.paymentId}</p>
            <p className="text-sm text-gray-500">{new Date(t.createdAt).toLocaleDateString()}</p>
          </div>
          <p className="font-bold text-lg">₹{t.amount}</p>
        </div>
      ))}
    </div>
  );
}