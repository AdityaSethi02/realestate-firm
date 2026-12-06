import type { NextConfig } from "next";

function supabaseHostname() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || url.includes("YOUR_")) return null;
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}

const supabaseHost = supabaseHostname();

const nextConfig: NextConfig = {
  // Server mode required for API routes, auth, and admin
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      ...(supabaseHost
        ? [
            {
              protocol: "https" as const,
              hostname: supabaseHost,
              pathname: "/storage/v1/object/public/property-images/**",
            },
          ]
        : []),
    ],
  },
  reactCompiler: true,
  allowedDevOrigins: ["192.168.1.10", "192.168.1.11"],
};

export default nextConfig;
