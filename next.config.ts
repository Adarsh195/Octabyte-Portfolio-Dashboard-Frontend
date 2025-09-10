import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	async rewrites() {
		const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001";
		return [
			{
				source: "/proxy/:path*",
				destination: `${API_BASE}/:path*`,
			},
		];
	},
	outputFileTracingRoot: process.cwd(),
};

export default nextConfig;
