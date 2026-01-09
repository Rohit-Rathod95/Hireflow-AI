"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseServer";
import { useRouter } from "next/navigation";

export default function CreateJobPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const router = useRouter();

  const handleCreate = async () => {
    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      alert("Not logged in");
      return;
    }

    const { error } = await supabase.from("jobs").insert({
      title,
      description,
      created_by: userData.user.id,
    });

    if (error) {
      alert(error.message);
    } else {
      alert("Job created!");
      router.push("/dashboard");
    }
  };

  return (
    <div className="p-10 max-w-2xl">
      <h1 className="text-2xl font-bold mb-4">Create Job</h1>

      <input
        className="border p-2 w-full mb-4"
        placeholder="Job Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <textarea
        className="border p-2 w-full mb-4 h-40"
        placeholder="Job Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <button className="bg-black text-white px-6 py-2" onClick={handleCreate}>
        Create Job
      </button>
    </div>
  );
}
