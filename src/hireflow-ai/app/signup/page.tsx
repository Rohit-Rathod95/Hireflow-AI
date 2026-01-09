"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient"; // ✅ Use client version
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignup = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        alert(error.message);
      } else {
        alert("Check your email to confirm your account!");
        router.push("/login"); // Redirect to login after signup
      }
    } catch (err) {
      console.error("Signup error:", err);
      alert("Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="w-96 p-6 border rounded">
        <h1 className="text-xl mb-4">Signup</h1>
        <input 
          className="border p-2 w-full mb-3" 
          placeholder="Email" 
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)} 
        />
        <input 
          className="border p-2 w-full mb-3" 
          type="password" 
          placeholder="Password" 
          value={password}
          onChange={(e) => setPassword(e.target.value)} 
        />
        <button 
          className="bg-black text-white w-full p-2 disabled:opacity-50" 
          onClick={handleSignup}
          disabled={loading}
        >
          {loading ? "Creating..." : "Create Account"}
        </button>
        <p className="text-center mt-4 text-sm">
          Already have an account?{" "}
          <a href="/login" className="text-blue-600 underline">
            Login
          </a>
        </p>
      </div>
    </div>
  );
}