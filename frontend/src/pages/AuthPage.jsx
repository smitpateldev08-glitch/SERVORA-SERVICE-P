import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebaseConfig";

function AuthPage() {
  const handlesignin = async (e) => {
    e.preventDefault();
    // Email aur Password logic yahan aayega
    try {
      await signInWithEmailAndPassword(auth, email, password);
      alert("signin Successful!");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-10 p-6 border rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold mb-4">signin to servora</h2>
      <form onSubmit={handlesignin} className="flex flex-col gap-4">
        <input
          type="email"
          placeholder="Email"
          className="border p-2 rounded"
        />
        <input
          type="password"
          placeholder="Password"
          className="border p-2 rounded"
        />
        <button className="bg-blue-600 text-white p-2 rounded">signin</button>
      </form>
    </div>
  );
}
