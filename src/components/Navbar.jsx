import React from "react";
import { supabase } from "../supabaseClient";

export default function Navbar({ userEmail, onLogout }) {
  return (
    <nav className="bg-white shadow-md py-3 px-6 flex justify-between items-center">
      <h1 className="text-2xl font-bold text-indigo-600">yt_auto</h1>
      <div className="flex items-center gap-4">
        <span className="text-gray-700 text-sm">{userEmail}</span>
        <button
          onClick={async () => {
            await supabase.auth.signOut();
            onLogout();
          }}
          className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition"
        >
          Logout
        </button>
      </div>
    </nav>
  );
} 