import { Link } from "react-router-dom";

function Unauthorised() {
  return (
    <div className="text-center mt-20">
      <h1 className="text-6xl font-bold text-red-600">403</h1>
      <h2 className="text-2xl mt-4">Access Denied!</h2>
      <p className="text-gray-500">Bhai, pehle signin toh kar lo.</p>
      <Link to="/signin" className="mt-6 inline-block text-blue-600 underline">
        signin Here
      </Link>
    </div>
  );
}
