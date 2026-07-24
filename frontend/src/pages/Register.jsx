import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(name, email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed. Try a different email.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-parchment px-4">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-3xl font-semibold text-moss-900 text-center mb-1">
          Field<span className="text-wheat-700">Scope</span>
        </h1>
        <p className="text-center text-soil-500 text-sm mb-8">Create your farmer account</p>

        <form onSubmit={handleSubmit} className="bg-white/60 border border-soil-300/40 rounded-card p-6 space-y-4">
          {error && (
            <p className="text-clay-700 text-sm bg-clay-100 border border-clay-500/30 rounded-card px-3 py-2">
              {error}
            </p>
          )}
          <div>
            <label className="block text-sm font-medium text-soil-700 mb-1">Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-card border border-soil-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-moss-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-soil-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-card border border-soil-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-moss-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-soil-700 mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-card border border-soil-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-moss-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-moss-700 text-white font-medium py-2.5 rounded-card hover:bg-moss-900 transition-colors disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-center text-sm text-soil-500 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-moss-700 font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
