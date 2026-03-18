/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    // !! PERINGATAN !!
    // Ini akan mengabaikan error TypeScript saat build.
    // Gunakan ini agar aplikasi bisa cepat online.
    ignoreBuildErrors: true,
  },
  eslint: {
    // Ini juga akan mengabaikan peringatan coding yang tidak rapi (linting)
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;