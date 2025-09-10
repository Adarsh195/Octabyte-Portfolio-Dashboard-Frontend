"use client";

import { useEffect, useState } from "react";
import PortfolioTable from "@/components/PortfolioTable";
import type { HoldingInput } from "@/lib/types";

export default function Home() {
	const [portfolio, setPortfolio] = useState<HoldingInput[]>([
		// India (NSE)
		{ symbol: "HDFCBANK.NS", purchasePrice: 1490, quantity: 50 },
		{ symbol: "RELIANCE.NS", purchasePrice: 2500, quantity: 20 },
		{ symbol: "TCS.NS", purchasePrice: 3600, quantity: 10 },
		{ symbol: "INFY.NS", purchasePrice: 1400, quantity: 15 },
		{ symbol: "ITC.NS", purchasePrice: 450, quantity: 100 },
		{ symbol: "BAJFINANCE.NS", purchasePrice: 6500, quantity: 5 },
		{ symbol: "ICICIBANK.NS", purchasePrice: 1000, quantity: 30 },
		{ symbol: "KOTAKBANK.NS", purchasePrice: 1750, quantity: 12 },
		{ symbol: "LT.NS", purchasePrice: 3200, quantity: 8 },
		{ symbol: "HINDUNILVR.NS", purchasePrice: 2400, quantity: 10 },
		{ symbol: "SBIN.NS", purchasePrice: 700, quantity: 40 },
		{ symbol: "AXISBANK.NS", purchasePrice: 1050, quantity: 25 },
		{ symbol: "BHARTIARTL.NS", purchasePrice: 980, quantity: 20 },
		{ symbol: "ASIANPAINT.NS", purchasePrice: 3100, quantity: 6 },
		{ symbol: "MARUTI.NS", purchasePrice: 10000, quantity: 3 },
		{ symbol: "SUNPHARMA.NS", purchasePrice: 1200, quantity: 12 },
		{ symbol: "TITAN.NS", purchasePrice: 3400, quantity: 4 },
		{ symbol: "WIPRO.NS", purchasePrice: 450, quantity: 60 },
		{ symbol: "TECHM.NS", purchasePrice: 1300, quantity: 10 },
		{ symbol: "ULTRACEMCO.NS", purchasePrice: 9500, quantity: 2 },
		// US
		{ symbol: "AAPL", purchasePrice: 200, quantity: 5 },
		{ symbol: "MSFT", purchasePrice: 350, quantity: 4 },
		{ symbol: "GOOGL", purchasePrice: 140, quantity: 6 },
		{ symbol: "AMZN", purchasePrice: 120, quantity: 7 },
		{ symbol: "NVDA", purchasePrice: 700, quantity: 2 },
	]);
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);

	return (
		<div className="min-h-screen p-6 md:p-10 space-y-6">
			<header className="flex items-center justify-between">
				<h1 className="text-2xl font-bold">Portfolio Dashboard</h1>
				<div className="text-sm text-gray-600">Auto-refreshes every 15s</div>
			</header>

			<section className="space-y-3">
				<div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
					<p className="text-sm text-gray-700">Demo data is preloaded. Portfolio editing UI is coming soon.</p>
				</div>
				{mounted ? <PortfolioTable portfolio={portfolio} refreshMs={15000} /> : null}
			</section>
		</div>
	);
}
