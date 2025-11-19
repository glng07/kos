'use client'

import React, { useState } from "react";
import axios from "axios";

export const api = axios.create({
  baseURL: "https://learn.smktelkom-mlg.sch.id/kos/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    "MakerID": "1",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

export default function RegisterPage(props: { onSuccess: (arg0: any) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("society");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError("");
  setLoading(true);

  try {
    const payload = { name, email, phone, password, role };
    const resp = await api.post("/register", payload);

    const data = resp?.data;
    const token = data?.token || data?.data?.token || null;

    if (token) localStorage.setItem("token", token);
    if (typeof props.onSuccess === "function") props.onSuccess(data);

    // Pastikan pesan yang ditampilkan selalu string
    const successMsg =
      typeof data?.message === "string"
        ? data.message
        : JSON.stringify(data, null, 2);

    alert(successMsg || "Registrasi berhasil!");
  } catch (err: any) {
    // Tangani berbagai kemungkinan struktur error
    let msg =
      err?.response?.data?.message ||
      err?.response?.data?.error ||
      err?.message ||
      "Terjadi kesalahan saat registrasi.";

    // Jika masih bukan string, ubah ke JSON agar bisa dibaca
    if (typeof msg !== "string") {
      msg = JSON.stringify(msg, null, 2);
    }

    setError(msg);
    alert(msg);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-emerald-50 p-6 relative overflow-hidden">
      {/* Dekorasi lembut */}
      <div className="absolute top-0 right-0 w-56 h-56 bg-green-100 rounded-full blur-3xl opacity-50 animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-emerald-100 rounded-full blur-3xl opacity-40"></div>

      <div className="relative w-full max-w-md bg-white/80 backdrop-blur-lg border border-green-100 shadow-lg rounded-3xl p-8">
        <h1 className="text-3xl font-semibold text-gray-900 mb-2 text-center">
          Daftar Akun 🌿
        </h1>
        <p className="text-gray-500 text-center mb-8">
          Isi data di bawah ini untuk membuat akun baru
        </p>

        <form onSubmit={handleSubmit} className="space-y-5 font-medium text-gray-800">
          <div>
            <label className="block text-sm mb-2 text-gray-700">Nama Lengkap</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="contoh: Dory Rizqullah"
              className="w-full border border-green-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-green-300 focus:border-green-300 bg-white/60 placeholder-gray-400 transition"
            />
          </div>

          <div>
            <label className="block text-sm mb-2 text-gray-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="contoh: dory@mail.com"
              className="w-full border border-green-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-green-300 focus:border-green-300 bg-white/60 placeholder-gray-400 transition"
            />
          </div>

          <div>
            <label className="block text-sm mb-2 text-gray-700">Nomor Telepon</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              placeholder="contoh: 081234567890"
              className="w-full border border-green-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-green-300 focus:border-green-300 bg-white/60 placeholder-gray-400 transition"
            />
          </div>

          <div>
            <label className="block text-sm mb-2 text-gray-700">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="minimal 6 karakter"
              className="w-full border border-green-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-green-300 focus:border-green-300 bg-white/60 placeholder-gray-400 transition"
            />
          </div>

          <div>
            <label className="block text-sm mb-2 text-gray-700">Pilih Peran Akun</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
              className="w-full border border-green-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-green-300 focus:border-green-300 bg-white/60 text-gray-800 transition"
            >
              <option value="society">society</option>
              <option value="owner">owner</option>
            </select>
          </div>

          {error && (
            <div className="text-sm font-medium text-red-600 bg-red-100 p-3 rounded-md text-center">
              {error}
            </div>
          )}

          <div>
            <button
              type="submit"
              className={`w-full py-3 rounded-xl text-lg font-semibold shadow-md transition-all duration-300 ${
                loading
                  ? "bg-green-100 text-green-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-green-200 to-emerald-100 hover:from-green-300 hover:to-emerald-200 text-green-800 active:scale-95"
              }`}
              disabled={loading}
            >
              {loading ? "Memproses..." : "Daftar Sekarang"}
            </button>
          </div>
        </form>

        <p className="text-center text-gray-500 text-sm mt-6">
          Sudah punya akun?{" "}
          <a href="/login" className="text-green-600 hover:underline font-medium">
            Masuk di sini
          </a>
        </p>
      </div>
    </div>
  );
}
