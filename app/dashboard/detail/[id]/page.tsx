'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import axios from 'axios'

interface KosImage {
  id: number
  kos_id: number
  file: string
  created_at: string
  updated_at: string
}

interface KosDetail {
  id: number
  user_id: number
  name: string
  address: string
  price_per_month: string
  gender: string
  created_at: string
  updated_at: string
  kos_image: KosImage[]
}

interface Review {
  id: number
  review: string
  created_at: string
}

export default function DetailKosPage() {
  const { id } = useParams()
  const router = useRouter()
  const [kos, setKos] = useState<KosDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [review, setReview] = useState('')
  const [reviews, setReviews] = useState<Review[]>([])
  const [reviewMessage, setReviewMessage] = useState('')
  const [reviewLoading, setReviewLoading] = useState(false)

  // state untuk booking
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [bookingMessage, setBookingMessage] = useState('')
  const [bookingLoading, setBookingLoading] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('token')

    if (!token) {
      alert('Kamu belum login, silakan login terlebih dahulu.')
      router.push('/login')
      return
    }

    const fetchDetail = async () => {
      try {
        const res = await axios.get(
          `https://learn.smktelkom-mlg.sch.id/kos/api/society/detail_kos/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              MakerID: '62',
            },
          }
        )
        setKos(res.data.data)
      } catch (err) {
        console.error('Error mengambil detail kos:', err)
        setError('Gagal memuat detail kos.')
      } finally {
        setLoading(false)
      }
    }

    const fetchReviews = async () => {
      try {
        const res = await axios.get(
          `https://learn.smktelkom-mlg.sch.id/kos/api/society/reviews/${id}`,
          {
            headers: { MakerID: '62' },
          }
        )
        setReviews(res.data.data || [])
      } catch (err) {
        console.error('Gagal memuat review:', err)
        setReviews([])
      }
    }

    fetchDetail()
    fetchReviews()
  }, [id, router])

  const handleReview = async () => {
    if (!review.trim()) {
      alert('Review tidak boleh kosong!')
      return
    }

    const token = localStorage.getItem('token')
    if (!token) {
      alert('Kamu belum login!')
      router.push('/login')
      return
    }

    try {
      setReviewLoading(true)
      setReviewMessage('')

      await axios.post(
        `https://learn.smktelkom-mlg.sch.id/kos/api/society/store_reviews/${id}`,
        { review },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            MakerID: '1',
          },
        }
      )

      setReviewMessage('✅ Review kamu berhasil dikirim!')
      setReviews((prev) => [
        ...prev,
        { id: Date.now(), review, created_at: new Date().toISOString() },
      ])
      setReview('')
    } catch (err: any) {
      console.error('Error kirim review:', err.response?.data || err)
      setReviewMessage('❌ Gagal mengirim review.')
    } finally {
      setReviewLoading(false)
    }
  }

  // 🔹 Fungsi handleBooking
  const handleBooking = async () => {
    if (!checkIn || !checkOut) {
      alert('Tanggal masuk dan keluar harus diisi!')
      return
    }

    const token = localStorage.getItem('token')
    if (!token) {
      alert('Kamu belum login!')
      router.push('/login')
      return
    }

    try {
      setBookingLoading(true)
      setBookingMessage('')

      const payload = { check_in: checkIn, check_out: checkOut }

      const res = await axios.post(
        `https://learn.smktelkom-mlg.sch.id/kos/api/society/book/${id}`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            MakerID: '1',
          },
        }
      )

      const msg =
        res.data?.message ||
        '✅ Booking berhasil! Silakan tunggu konfirmasi dari pemilik kos.'
      setBookingMessage(msg)
      alert(msg)
      setCheckIn('')
      setCheckOut('')
    } catch (err: any) {
      console.error('Error booking:', err.response?.data || err)
      const errMsg =
        err?.response?.data?.message ||
        '❌ Gagal melakukan booking, coba lagi nanti.'
      setBookingMessage(errMsg)
      alert(errMsg)
    } finally {
      setBookingLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600">
        Memuat detail kos...
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col gap-4 items-center justify-center text-red-600 font-semibold">
        {error}
        <button
          onClick={() => router.push('/dashboard')}
          className="bg-emerald-400 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-medium transition-all active:scale-95"
        >
          Kembali ke dashboard
        </button>
      </div>
    )
  }

  if (!kos) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Data kos tidak ditemukan
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 via-white to-emerald-50 p-6">
      <div className="max-w-4xl mx-auto bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-green-100">
        {/* header */}
        <div className="flex justify-between items-center px-6 py-5 border-b border-green-200 bg-gradient-to-r from-green-100 to-emerald-50">
          <h1 className="text-2xl font-bold text-emerald-700 capitalize">
            Detail Kos: {kos.name}
          </h1>
          <button
            onClick={() => router.push('/dashboard')}
            className="bg-emerald-400 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl font-semibold shadow-sm transition-all active:scale-95"
          >
            ← Kembali
          </button>
        </div>

        {/* gambar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-6 bg-green-50/50">
          {kos.kos_image && kos.kos_image.length > 0 ? (
            kos.kos_image.slice(0, 3).map((img) => (
              <img
                key={img.id}
                src={`https://learn.smktelkom-mlg.sch.id/storage/${img.file}`}
                alt={kos.name}
                className="w-full h-64 object-cover rounded-xl border border-green-100 shadow-sm"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    'https://upload.wikimedia.org/wikipedia/commons/6/65/No-Image-Placeholder.svg'
                }}
              />
            ))
          ) : (
            <div className="col-span-full flex items-center justify-center text-gray-500 h-64 bg-green-50 rounded-xl">
              Tidak ada gambar
            </div>
          )}
        </div>

        {/* detail info + review + booking */}
        <div className="px-6 pb-8 space-y-6 bg-white/70">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 text-gray-700 font-medium">
            <p>
              <span className="font-semibold text-emerald-700">Alamat:</span> {kos.address}
            </p>
            <p>
              <span className="font-semibold text-emerald-700">Harga per bulan:</span>{' '}
              Rp{kos.price_per_month}
            </p>
            <p className="capitalize">
              <span className="font-semibold text-emerald-700">Jenis kos:</span>{' '}
              {kos.gender === 'all'
                ? 'Campur'
                : kos.gender === 'male'
                ? 'Putra'
                : 'Putri'}
            </p>
            <p>
              <span className="font-semibold text-emerald-700">Dibuat pada:</span>{' '}
              {new Date(kos.created_at).toLocaleDateString('id-ID')}
            </p>
          </div>

          {/* form review */}
          <div className="border-t pt-6 bg-green-50/60 rounded-2xl p-5 border border-green-100 shadow-sm">
            <h2 className="text-2xl font-extrabold text-emerald-700 mb-4 tracking-tight">
              ✍️ Beri Review Kamu
            </h2>
            <textarea
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="Tulis pendapatmu tentang kos ini..."
              className="w-full border-2 border-green-300 rounded-2xl p-5 text-gray-900 text-lg font-medium resize-none focus:ring-4 focus:ring-emerald-400 focus:outline-none shadow-sm"
              rows={5}
            />
            <button
              onClick={handleReview}
              disabled={reviewLoading}
              className={`mt-5 px-7 py-4 rounded-2xl font-semibold text-white text-lg transition-all shadow-md ${
                reviewLoading
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-emerald-400 hover:bg-emerald-500 active:scale-95'
              }`}
            >
              {reviewLoading ? 'Mengirim...' : '💬 Kirim Review'}
            </button>

            {reviewMessage && (
              <p className="mt-4 text-emerald-700 font-bold text-lg tracking-tight">
                {reviewMessage}
              </p>
            )}
          </div>

          {/* daftar review */}
          <div className="pt-6 border-t border-green-200">
            <h3 className="text-xl font-bold text-emerald-700 mb-3">
              💭 Ulasan Pengguna
            </h3>
            {reviews.length > 0 ? (
              <div className="space-y-3">
                {reviews.map((r) => (
                  <div
                    key={r.id}
                    className="p-4 bg-green-50 border border-green-200 rounded-xl shadow-sm"
                  >
                    <p className="text-gray-900 font-semibold text-lg leading-snug">
                      {r.review}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(r.created_at).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 italic">Belum ada review</p>
            )}
          </div>

          {/* 🔹 Form Booking Kos */}
          <div className="pt-8 border-t border-green-200 bg-green-50/60 rounded-2xl p-6 shadow-sm">
            <h2 className="text-2xl font-extrabold text-emerald-700 mb-5 tracking-tight">
              🏡 Booking Kos Ini
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Tanggal Masuk
                </label>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full border border-green-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Tanggal Keluar
                </label>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full border border-green-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-400 focus:outline-none"
                />
              </div>
            </div>

            <button
              onClick={handleBooking}
              disabled={bookingLoading}
              className={`mt-6 w-full py-4 rounded-2xl font-semibold text-lg transition-all shadow-md ${
                bookingLoading
                  ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                  : 'bg-emerald-400 hover:bg-emerald-500 text-white active:scale-95'
              }`}
            >
              {bookingLoading ? 'Memproses...' : '✅ Booking Sekarang'}
            </button>

            {bookingMessage && (
              <p className="mt-4 text-center text-emerald-700 font-bold text-lg tracking-tight">
                {bookingMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
