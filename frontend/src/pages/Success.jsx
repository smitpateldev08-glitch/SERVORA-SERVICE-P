import { Link } from 'react-router-dom';

function Success() {
  return (
    <div className="text-center mt-20 p-10">
      <h1 className="text-4xl font-bold text-green-600">Booking Confirmed! ✅</h1>
      <p className="mt-4 text-gray-600">Aapki service schedule ho gayi hai.</p>
      <Link to="/" className="mt-6 inline-block bg-blue-600 text-white px-6 py-2 rounded-lg">
        Go to Home
      </Link>
    </div>
  );
}