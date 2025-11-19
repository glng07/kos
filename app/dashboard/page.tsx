'use client'

import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useRouter } from 'next/navigation'

interface KosImage {
  id: number
  kos_id: number
  file: string
  created_at: string
  updated_at: string
}

interface KosFacility {
  id: number
  kos_id: number
  facility_name: string
  created_at: string
  updated_at: string
}

interface KosItem {
  id: number
  user_id: number
  name: string
  address: string
  price_per_month: string
  gender: string
  created_at: string
  updated_at: string
  kos_image?: KosImage[] | null
  kos_facilities?: KosFacility[] | null
}

export const api = axios.create({
  baseURL: 'https://learn.smktelkom-mlg.sch.id/kos/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    MakerID: '62',
  },
})

api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token')
      if (token) config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

export default function DashboardPage() {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [kosList, setKosList] = useState<KosItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const itemsPerPage = 5
  const maxPages = 10

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      alert('Kamu belum login, silakan login terlebih dahulu.')
      router.push('/login')
      return
    }
    fetchKos()
  }, [])

  const fetchKos = async (query = '') => {
    setLoading(true)
    setError('')
    try {
      const resp = await api.get(`/society/show_kos?search=${query}`)
      const data = resp?.data?.data || []
      setKosList(data.slice(0, itemsPerPage * maxPages))
      setCurrentPage(1)
    } catch (err: any) {
      console.error('error fetching kos:', err)
      setError('Gagal mengambil data kos')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    fetchKos(search)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    alert('Berhasil logout!')
    router.push('/login')
  }

  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentKos = kosList.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.min(
    Math.ceil(kosList.length / itemsPerPage),
    maxPages
  )

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-100 via-white to-green-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-3xl font-bold text-gray-800 tracking-tight">
            🏡 Dashboard Kos
          </h1>
          <button
            onClick={handleLogout}
            className="bg-green-200 hover:bg-green-300 text-gray-800 font-semibold px-5 py-2 rounded-xl shadow-sm transition-all duration-200 active:scale-95"
          >
            Logout
          </button>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex gap-3 mb-10">
          <input
            type="text"
            placeholder="Cari kos berdasarkan nama atau lokasi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 border border-green-200 rounded-xl px-5 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-300 shadow-sm"
          />
          <button
            type="submit"
            className="bg-green-200 hover:bg-green-300 text-gray-800 font-semibold px-6 rounded-xl transition-all active:scale-95 shadow-sm"
          >
            Cari
          </button>
        </form>

        {/* Loading / Error / Empty */}
        {loading && (
          <div className="text-center text-gray-600 font-medium">
            Memuat data kos...
          </div>
        )}
        {error && (
          <div className="text-center text-red-600 font-semibold bg-red-100 p-3 rounded-md mb-4">
            {error}
          </div>
        )}
        {!loading && !error && kosList.length === 0 && (
          <div className="text-center text-gray-500 font-semibold">
            Tidak ada data kos ditemukan
          </div>
        )}

        {/* List Kos */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {currentKos.map((item) => {
            const detailUrl = `/dashboard/detail/${item.id}`

            return (
              <div
                key={item.id}
                onClick={() => router.push(detailUrl)}
                className="bg-white/90 border border-green-100 rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer"
              >
                <div className="relative">
                  {item?.kos_image && item.kos_image.length > 0 && item.kos_image[0]?.file ? (
                    <img
                      src={`https://learn.smktelkom-mlg.sch.id/storage/${item.kos_image[0].file}`}
                      alt={item.name}
                      className="w-full h-48 object-cover"
                    />
                  ) : (
                    <div className="w-full h-48 bg-green-50 flex items-center justify-center text-gray-500 text-sm">
                      Gambar tidak tersedia
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <h2 className="text-lg font-bold text-gray-900 mb-1 capitalize">
                    {item.name}
                  </h2>
                  <p className="text-gray-600 text-sm mb-3">📍 {item.address}</p>

                  <div className="flex justify-between items-center">
                    <p className="text-green-700 font-semibold">
                      Rp{item.price_per_month} / bulan
                    </p>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        item.gender === 'all'
                          ? 'bg-green-100 text-green-700'
                          : item.gender === 'male'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-pink-100 text-pink-700'
                      }`}
                    >
                      {item.gender}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-10">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className={`px-5 py-2 rounded-xl font-semibold transition-all ${
                currentPage === 1
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  : 'bg-green-200 text-gray-800 hover:bg-green-300 active:scale-95 shadow-sm'
              }`}
            >
              Sebelumnya
            </button>

            <span className="text-gray-700 font-medium">
              Halaman {currentPage} dari {totalPages}
            </span>

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className={`px-5 py-2 rounded-xl font-semibold transition-all ${
                currentPage === totalPages
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  : 'bg-green-200 text-gray-800 hover:bg-green-300 active:scale-95 shadow-sm'
              }`}
            >
              Selanjutnya
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
