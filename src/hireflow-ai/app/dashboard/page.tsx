"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.push("/login");
      } else {
        setUser(session.user);
      }
      
      setLoading(false);
    };

    checkUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.push("/login");
      } else {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">HireFlow AI</h1>
          <div className="flex gap-4 items-center">
            <span className="text-sm text-gray-600">{user?.email}</span>
            <button
              onClick={handleLogout}
              className="text-sm text-red-600 hover:underline"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-10">
        <h2 className="text-3xl font-bold mb-8">Dashboard</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Upload Resume Card */}
          <Link href="/dashboard/upload">
            <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer border">
              <h3 className="text-xl font-semibold mb-2">📄 Upload Resume</h3>
              <p className="text-gray-600">Upload and parse candidate resumes with AI</p>
            </div>
          </Link>

          {/* Create Job Card */}
          <Link href="/dashboard/jobs/create">
            <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer border">
              <h3 className="text-xl font-semibold mb-2">💼 Create Job</h3>
              <p className="text-gray-600">Post a new job opening</p>
            </div>
          </Link>

          {/* View Jobs Card */}
          <Link href="/dashboard/jobs">
            <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer border">
              <h3 className="text-xl font-semibold mb-2">📋 View Jobs</h3>
              <p className="text-gray-600">Manage your job postings</p>
            </div>
          </Link>

          {/* View Candidates Card */}
          <Link href="/dashboard/candidates">
            <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer border">
              <h3 className="text-xl font-semibold mb-2">👥 View Candidates</h3>
              <p className="text-gray-600">Browse uploaded candidates</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}