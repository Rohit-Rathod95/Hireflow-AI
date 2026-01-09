"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleSignup = async () => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) alert(error.message);
    else router.push("/dashboard");
  };

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="w-96 p-6 border rounded">
        <h1 className="text-xl mb-4">Signup</h1>
        <input className="border p-2 w-full mb-3" placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
        <input className="border p-2 w-full mb-3" type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} />
        <button className="bg-black text-white w-full p-2" onClick={handleSignup}>Create Account</button>
      </div>
    </div>
  );
}
