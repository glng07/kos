'use client'

import { useForm, SubmitHandler } from 'react-hook-form'
import axios from 'axios'
import { useRouter } from 'next/navigation'
import Cookies from 'js-cookie'
import { FcGoogle } from 'react-icons/fc'

interface LoginFormInputs {
  email: string
  password: string
}

export default function LoginPage() {
  const router = useRouter()
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LoginFormInputs>()

  const onSubmit: SubmitHandler<LoginFormInputs> = async (data) => {
    try {
      const res = await axios.post(
        'https://learn.smktelkom-mlg.sch.id/kos/api/login',
        data,
        {
          headers: {
            MakerID: '62',
            'Content-Type': 'application/json',
          },
        }
      )

      const token =
        res.data?.token || res.data?.access_token || res.data?.data?.token

      if (token) {
        Cookies.set('token', token, { expires: 7 })
        localStorage.setItem('token', token)
        alert('Login berhasil!')
        router.push('/dashboard')
      } else {
        alert('Token tidak ditemukan dalam respons API')
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const msg =
          err.response?.data?.message ||
          err.response?.data?.error ||
          'Terjadi kesalahan saat login'
        alert(msg)
      } else {
        alert('Terjadi kesalahan saat login')
      }
    }
  }

  const handleGoogleLogin = async () => {
    alert('Login dengan Google belum diaktifkan di API ini.')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-emerald-50 p-6 relative overflow-hidden">
      {/* Dekorasi lembut */}
      <div className="absolute top-0 right-0 w-60 h-60 bg-green-100 rounded-full blur-3xl opacity-50 animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-emerald-100 rounded-full blur-3xl opacity-40"></div>

      <div className="relative w-full max-w-md bg-white/80 backdrop-blur-lg border border-green-100 shadow-lg rounded-3xl p-8 z-10">
        <h1 className="text-3xl font-semibold mb-2 text-center text-gray-900">
          Selamat Datang 🌿
        </h1>
        <p className="text-gray-500 text-center mb-8">
          Masuk ke akun Anda untuk melanjutkan
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-gray-700 font-medium mb-2 text-sm">
              Email
            </label>
            <input
              {...register('email', { required: true })}
              type="email"
              placeholder="contoh: dory@mail.com"
              className="w-full border border-green-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-300 focus:border-green-300 bg-white/60 text-gray-900 placeholder-gray-400 transition"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2 text-sm">
              Password
            </label>
            <input
              {...register('password', { required: true })}
              type="password"
              placeholder="Masukkan password anda"
              className="w-full border border-green-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-300 focus:border-green-300 bg-white/60 text-gray-900 placeholder-gray-400 transition"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-3 rounded-xl font-semibold text-base shadow-md transition-all duration-300 ${
              isSubmitting
                ? 'bg-green-100 text-green-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-green-200 to-emerald-100 hover:from-green-300 hover:to-emerald-200 text-green-800 active:scale-95'
            }`}
          >
            {isSubmitting ? 'Memproses...' : 'Masuk Sekarang'}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="flex-grow border-t border-green-200"></div>
          <span className="text-gray-500 text-sm font-medium">atau</span>
          <div className="flex-grow border-t border-green-200"></div>
        </div>

        <button
          onClick={handleGoogleLogin}
          className="w-full border border-green-200 py-3 rounded-xl font-medium text-green-800 bg-white/70 hover:bg-green-50 transition flex items-center justify-center gap-2 shadow-sm"
        >
          <FcGoogle className="text-2xl" />
          <span className="text-base">Masuk dengan Google</span>
        </button>

        <p className="text-center text-gray-600 text-sm mt-6">
          Belum punya akun?{' '}
          <a
            href="/register"
            className="text-green-600 hover:underline font-medium"
          >
            Daftar di sini
          </a>
        </p>
      </div>
    </div>
  )
}
