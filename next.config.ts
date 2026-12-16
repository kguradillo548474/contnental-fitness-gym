import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Public client configuration for this standalone deployment.
  // A new build can use a different project via the Vercel environment.
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL ||
      "https://pzfuyndqfelzwoqbpeyh.supabase.co",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      "sb_publishable_5rOvAP8__OVKhb71VeHjwA_SP3I2uo3",
  },
  images: {
    qualities: [75, 80, 85],
  },
};

export default nextConfig;
