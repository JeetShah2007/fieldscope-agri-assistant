import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed. Check your details and try again.");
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
        <p className="text-center text-soil-500 text-sm mb-8">Log in to diagnose your crops</p>

        <form onSubmit={handleSubmit} className="bg-white/60 border border-soil-300/40 rounded-card p-6 space-y-4">
          {error && (
            <p className="text-clay-700 text-sm bg-clay-100 border border-clay-500/30 rounded-card px-3 py-2">
              {error}
            </p>
          )}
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
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="text-center text-sm text-soil-500 mt-6">
          New here?{" "}
          <Link to="/register" className="text-moss-700 font-medium hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
