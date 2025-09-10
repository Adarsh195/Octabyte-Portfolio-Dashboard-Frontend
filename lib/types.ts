export type StockSymbol = string;

export interface StockData {
	symbol: StockSymbol;
	longName: string | null;
	exchange: string | null;
	currency: string | null;
	currentPrice: number | null;
	previousClose: number | null;
	change: number | null;
	changePercent: number | null;
	high: number | null;
	low: number | null;
	open: number | null;
	marketCap: number | null;
	volume: number | null;
	avgVolume: number | null;
	peRatio: number | null;
	priceToSales: number | null;
	priceToBook: number | null;
	pegRatio: number | null;
	revenue: number | null;
	ebitda: number | null;
	ebitdaMargin: number | null;
	netIncome: number | null;
	netIncomeMargin: number | null;
	operatingCashflow: number | null;
	freeCashflow: number | null;
	cfoToEbitda: number | null;
	cfoToPat: number | null;
	totalDebt: number | null;
	totalEquity: number | null;
	debtToEquity: number | null;
	bookValue: number | null;
	latestEarnings: string | null;
	earningsGrowth: number | null;
	revenueGrowth: number | null;
	sector: string | null;
	industry: string | null;
	lastUpdated: string | null;
	lastTradeTime?: string | null;
}

export interface ApiResponse<T> {
	success: boolean;
	message: string;
	data: T;
	error?: string | null;
}

export interface HoldingInput {
	symbol: StockSymbol;
	purchasePrice: number;
	quantity: number;
}

export interface HoldingAnalysis extends StockData {
	purchasePrice: number;
	quantity: number;
	investment: number;
	currentValue: number | null;
	gainLoss: number | null;
	gainLossPercent: number | null;
}

export interface PortfolioSummary {
	totalHoldings: number;
	successfulHoldings: number;
	totalInvestment: number;
	totalCurrentValue: number;
	totalGainLoss: number;
	totalGainLossPercent: number;
	lastUpdated: string;
}

export interface PortfolioHoldingItem {
	success: boolean;
	data?: HoldingAnalysis;
	error?: string | null;
}

export interface PortfolioAnalysisData {
	summary: PortfolioSummary;
	holdings: PortfolioHoldingItem[];
}

export type PortfolioAnalysisResponse = ApiResponse<PortfolioAnalysisData>;

export interface SectorStockBrief {
	symbol: string;
	changePercent: number;
	currentPrice: number;
}

export interface SectorData {
	sector: string;
	totalStocks: number;
	averagePe: number | null;
	totalMarketCap: number | null;
	topGainers: SectorStockBrief[];
	topLosers: SectorStockBrief[];
}

export type SectorResponse = ApiResponse<SectorData>;
