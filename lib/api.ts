import axios from "axios";
import useSWR from "swr";
import type {
	ApiResponse,
	PortfolioAnalysisResponse,
	SectorResponse,
	HoldingInput,
} from "@/lib/types";

export interface StockSingleResponse extends ApiResponse<any> {}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001";

// Use Next.js rewrite proxy to avoid CORS in the browser
const http = axios.create({
	baseURL: "/proxy",
	headers: { "Content-Type": "application/json" },
	withCredentials: false,
});

const fetcher = (url: string) => http.get(url).then((r) => r.data);

export function getHealth() {
	// Call through proxy for consistency
	return http.get(`/health`).then((r) => r.data as ApiResponse<any>);
}

export function getStock(symbol: string) {
	return http
		.get(`/api/v1/stocks/${encodeURIComponent(symbol)}`)
		.then((r) => r.data as StockSingleResponse);
}

export function postPortfolioAnalyze(portfolio: HoldingInput[]) {
	return http
		.post(`/api/v1/stocks/portfolio/analyze`, { portfolio })
		.then((r) => r.data as PortfolioAnalysisResponse);
}

export function getSector(sector: string) {
	return http
		.get(`/api/v1/stocks/sector/${encodeURIComponent(sector)}`)
		.then((r) => r.data as SectorResponse);
}

export function usePortfolioAnalysis(portfolio: HoldingInput[] | null, refreshMs = 15000) {
	const key = portfolio && portfolio.length > 0 ? ["/api/v1/stocks/portfolio/analyze", portfolio] : null;
	const { data, error, isLoading, mutate } = useSWR(key, ([url, body]) => http.post(url, { portfolio: body }).then((r) => r.data), {
		refreshInterval: refreshMs,
		revalidateOnFocus: false,
	});
	return { data: data as PortfolioAnalysisResponse | undefined, error, isLoading, mutate };
}

export function useSector(sector: string | null, refreshMs = 60000) {
	const key = sector ? `/api/v1/stocks/sector/${encodeURIComponent(sector)}` : null;
	const { data, error, isLoading } = useSWR(key, fetcher, { refreshInterval: refreshMs, revalidateOnFocus: false });
	return { data: data as SectorResponse | undefined, error, isLoading };
}
