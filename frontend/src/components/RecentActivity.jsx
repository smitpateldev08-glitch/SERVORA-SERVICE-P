const RecentActivity = () => {
  const acts = ["Service Completed: AC Repair", "New Booking: Gardening", "Payment Received: ₹500"];
  return (
    <div className="bg-white p-5 rounded-xl border border-gray-200">
      <h2 className="font-bold mb-3">Recent Activity</h2>
      {acts.map((a, i) => <p key={i} className="text-sm py-1 border-b text-gray-600">{a}</p>)}
    </div>
  );
};
export default RecentActivity;