"use client";

import { useMemo, useState } from "react";
import type { HoldingInput, HoldingAnalysis } from "@/lib/types";
import { usePortfolioAnalysis } from "@/lib/api";
import clsx from "clsx";
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";

interface Props {
	portfolio: HoldingInput[];
	refreshMs?: number;
}

function inferCurrencyFromHolding(h: HoldingAnalysis | undefined): string {
	if (!h) return "USD";
	if (h.currency && h.currency.length >= 3) return h.currency;
	const sym = h.symbol.toUpperCase();
	const exch = (h.exchange || "").toUpperCase();
	if (sym.endsWith(".NS") || sym.endsWith(".BO")) return "INR";
	if (exch.includes("NSI") || exch.includes("NSE") || exch.includes("BSE")) return "INR";
	return "USD";
}

function formatCurrency(value: number | null | undefined, currencyCode: string) {
	if (value == null) return "-";
	try {
		return new Intl.NumberFormat(undefined, { style: "currency", currency: currencyCode, maximumFractionDigits: 2 }).format(value);
	} catch {
		return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
	}
}

function formatPercent(value: number | null | undefined) {
	if (value == null) return "-";
	return `${value.toFixed(2)}%`;
}

function formatCompact(num: number | null | undefined) {
	if (num == null) return "-";
	return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 2 }).format(num);
}

function computeSector(holding: HoldingAnalysis): string {
	if (holding.sector && holding.sector.trim().length > 0) return holding.sector;
	if (holding.industry && holding.industry.trim().length > 0) {
		const ind = holding.industry.toLowerCase();
		if (ind.includes("bank") || ind.includes("finance") || ind.includes("financial")) return "Financials";
		if (ind.includes("software") || ind.includes("technology") || ind.includes("tech")) return "Technology";
	}
	const sym = holding.symbol.toUpperCase();
	if (sym.includes("HDFC") || sym.includes("BAJFIN")) return "Financials";
	if (sym === "AAPL" || sym.includes("INFY") || sym.includes("TCS")) return "Technology";
	return "Unknown";
}

function ExchangeBadge({ value }: { value: string | null | undefined }) {
	if (!value) return <span className="inline-flex items-center rounded-md px-2 py-0.5 text-xs bg-gray-100 text-gray-700">-</span>;
	return (
		<span className="inline-flex items-center rounded-md px-2 py-0.5 text-xs bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-100">
			{value}
		</span>
	);
}

function SectorTable({ items, totalInvestmentAll }: { items: HoldingAnalysis[]; totalInvestmentAll: number }) {
	const columnHelper = useMemo(() => createColumnHelper<HoldingAnalysis>(), []);
	const columns = useMemo(
		() => [
			columnHelper.display({
				id: "rowIndex",
				header: "No",
				cell: (info) => <span className="text-gray-500 tabular-nums">{info.row.index + 1}</span>,
			}),
			columnHelper.accessor((row) => row.longName || row.symbol, {
				id: "particulars",
				header: "Particulars",
				cell: (info) => (
					<div className="flex flex-col">
						<span className="font-medium text-gray-900">{info.getValue()}</span>
						<span className="text-xs text-gray-500">{info.row.original.symbol} · {info.row.original.exchange}</span>
					</div>
				),
			}),
			columnHelper.accessor("purchasePrice", {
				header: "Purchase Price",
				cell: ({ getValue, row }) => <span className="tabular-nums text-gray-900">{formatCurrency(getValue(), inferCurrencyFromHolding(row.original))}</span>,
			}),
			columnHelper.accessor("quantity", {
				header: "Qty",
				cell: ({ getValue }) => <span className="tabular-nums text-gray-900">{getValue().toLocaleString()}</span>,
			}),
			columnHelper.accessor("investment", {
				header: "Investment",
				cell: ({ getValue, row }) => <span className="tabular-nums text-gray-900">{formatCurrency(getValue(), inferCurrencyFromHolding(row.original))}</span>,
			}),
			columnHelper.accessor("investment", {
				id: "portfolioPct",
				header: "Portfolio %",
				cell: ({ getValue }) => {
					const pct = totalInvestmentAll > 0 ? (getValue() / totalInvestmentAll) * 100 : 0;
					return <span className="tabular-nums text-gray-900">{pct.toFixed(2)}%</span>;
				},
			}),
			columnHelper.accessor("exchange", {
				header: "NSE/BSE",
				cell: ({ getValue }) => <ExchangeBadge value={getValue()} />,
			}),
			columnHelper.accessor("currentPrice", {
				header: "CMP",
				cell: ({ getValue, row }) => <span className="tabular-nums text-gray-900">{formatCurrency(getValue(), inferCurrencyFromHolding(row.original))}</span>,
			}),
			columnHelper.accessor("currentValue", {
				header: "Present Value",
				cell: ({ getValue, row }) => <span className="tabular-nums text-gray-900">{formatCurrency(getValue(), inferCurrencyFromHolding(row.original))}</span>,
			}),
			columnHelper.accessor("gainLoss", {
				header: "Gain/Loss",
				cell: ({ getValue, row }) => {
					const val = getValue();
					const isGain = (val ?? 0) >= 0;
					return <span className={clsx("tabular-nums font-medium", isGain ? "text-green-600" : "text-red-600")}>{formatCurrency(val, inferCurrencyFromHolding(row.original))}</span>;
				},
			}),
			columnHelper.accessor("gainLossPercent", {
				header: "Gain/Loss %",
				cell: ({ getValue }) => <span className="tabular-nums text-gray-900">{formatPercent(getValue())}</span>,
			}),
			// Valuation & trading
			columnHelper.accessor("marketCap", {
				header: "Market Cap",
				cell: ({ getValue }) => <span className="tabular-nums">{formatCompact(getValue())}</span>,
			}),
			columnHelper.accessor("volume", {
				header: "Volume",
				cell: ({ getValue }) => <span className="tabular-nums">{formatCompact(getValue())}</span>,
			}),
			columnHelper.accessor("avgVolume", {
				header: "Avg Volume",
				cell: ({ getValue }) => <span className="tabular-nums">{formatCompact(getValue())}</span>,
			}),
			columnHelper.accessor("peRatio", {
				header: "P/E",
				cell: ({ getValue }) => <span className="tabular-nums">{getValue() ?? "-"}</span>,
			}),
			columnHelper.accessor("priceToSales", {
				header: "P/S",
				cell: ({ getValue }) => <span className="tabular-nums">{getValue() ?? "-"}</span>,
			}),
			columnHelper.accessor("priceToBook", {
				header: "P/B",
				cell: ({ getValue }) => <span className="tabular-nums">{getValue() ?? "-"}</span>,
			}),
			columnHelper.accessor("pegRatio", {
				header: "PEG",
				cell: ({ getValue }) => <span className="tabular-nums">{getValue() ?? "-"}</span>,
			}),
			// Fundamentals
			columnHelper.accessor("revenue", {
				header: "Revenue (TTM)",
				cell: ({ getValue }) => <span className="tabular-nums">{formatCompact(getValue())}</span>,
			}),
			columnHelper.accessor("ebitda", {
				header: "EBITDA (TTM)",
				cell: ({ getValue }) => <span className="tabular-nums">{formatCompact(getValue())}</span>,
			}),
			columnHelper.accessor("ebitdaMargin", {
				header: "EBITDA %",
				cell: ({ getValue }) => <span className="tabular-nums">{getValue() == null ? "-" : `${getValue().toFixed(2)}%`}</span>,
			}),
			columnHelper.accessor("netIncome", {
				header: "PAT (TTM)",
				cell: ({ getValue }) => <span className="tabular-nums">{formatCompact(getValue())}</span>,
			}),
			columnHelper.accessor("netIncomeMargin", {
				header: "PAT %",
				cell: ({ getValue }) => <span className="tabular-nums">{getValue() == null ? "-" : `${getValue().toFixed(2)}%`}</span>,
			}),
			columnHelper.accessor("operatingCashflow", {
				header: "CFO",
				cell: ({ getValue }) => <span className="tabular-nums">{formatCompact(getValue())}</span>,
			}),
			columnHelper.accessor("freeCashflow", {
				header: "FCF",
				cell: ({ getValue }) => <span className="tabular-nums">{formatCompact(getValue())}</span>,
			}),
			columnHelper.accessor("cfoToEbitda", {
				header: "CFO/EBITDA",
				cell: ({ getValue }) => <span className="tabular-nums">{getValue() == null ? "-" : getValue().toFixed(2)}</span>,
			}),
			columnHelper.accessor("cfoToPat", {
				header: "CFO/PAT",
				cell: ({ getValue }) => <span className="tabular-nums">{getValue() == null ? "-" : getValue().toFixed(2)}</span>,
			}),
			columnHelper.accessor("totalDebt", {
				header: "Debt",
				cell: ({ getValue }) => <span className="tabular-nums">{formatCompact(getValue())}</span>,
			}),
			columnHelper.accessor("bookValue", {
				header: "Book Value",
				cell: ({ getValue }) => <span className="tabular-nums">{formatCompact(getValue())}</span>,
			}),
			columnHelper.accessor("debtToEquity", {
				header: "Debt/Equity",
				cell: ({ getValue }) => <span className="tabular-nums">{getValue() == null ? "-" : getValue().toFixed(2)}</span>,
			}),
			// Growth & earnings
			columnHelper.accessor("latestEarnings", {
				header: "Latest Earnings",
				cell: ({ getValue }) => <span className="tabular-nums">{getValue() ?? "-"}</span>,
			}),
			columnHelper.accessor("earningsGrowth", {
				header: "Earnings Growth",
				cell: ({ getValue }) => <span className="tabular-nums">{getValue() == null ? "-" : `${(getValue() * 100).toFixed(2)}%`}</span>,
			}),
			columnHelper.accessor("revenueGrowth", {
				header: "Revenue Growth",
				cell: ({ getValue }) => <span className="tabular-nums">{getValue() == null ? "-" : `${(getValue() * 100).toFixed(2)}%`}</span>,
			}),
		],
		[columnHelper, totalInvestmentAll]
	);

	const table = useReactTable({ data: items, columns, getCoreRowModel: getCoreRowModel() });

	return (
		<div className="overflow-x-auto rounded-lg border border-gray-100 bg-white shadow-sm">
			<table className="min-w-full text-sm">
				<thead className="bg-gray-50">
					{table.getHeaderGroups().map((headerGroup) => (
						<tr key={headerGroup.id}>
							{headerGroup.headers.map((header) => (
								<th key={header.id} className="px-3 py-2 text-left font-semibold text-gray-700">{header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}</th>
							))}
						</tr>
					))}
				</thead>
				<tbody>
					{table.getRowModel().rows.map((row, idx) => (
						<tr key={row.id} className={clsx("transition-colors", idx % 2 === 0 ? "bg-white" : "bg-gray-50/60", "hover:bg-blue-50/40") }>
							{row.getVisibleCells().map((cell) => (
								<td key={cell.id} className="px-3 py-2 align-top">
									{flexRender(cell.column.columnDef.cell, cell.getContext())}
								</td>)
								)}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

export default function PortfolioTable({ portfolio, refreshMs = 15000 }: Props) {
	const { data, error, isLoading, mutate } = usePortfolioAnalysis(portfolio, refreshMs);
	const [query, setQuery] = useState("");

	const rows: HoldingAnalysis[] = useMemo(() => {
		const list = (data?.data?.holdings || [])
			.map((h) => (h.success && h.data ? h.data : null))
			.filter(Boolean) as HoldingAnalysis[];
		return list;
	}, [data]);

	const filteredRows = useMemo(() => {
		if (!query) return rows;
		const q = query.toLowerCase();
		return rows.filter((r) => (r.longName || "").toLowerCase().includes(q) || r.symbol.toLowerCase().includes(q));
	}, [rows, query]);

	const totalInvestmentAll = useMemo(() => filteredRows.reduce((s, x) => s + (x.investment ?? 0), 0), [filteredRows]);

	const groups = useMemo(() => {
		const map = new Map<string, HoldingAnalysis[]>();
		for (const h of filteredRows) {
			const sector = computeSector(h);
			if (!map.has(sector)) map.set(sector, []);
			map.get(sector)!.push(h);
		}
		return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
	}, [filteredRows]);

	if (error) {
		return <div className="text-red-600">Failed to load portfolio: {String(error)}</div>;
	}

	return (
		<div className="w-full space-y-6">
			<div className="flex items-center justify-between gap-3">
				<input
					type="text"
					placeholder="Search by name or symbol"
					value={query}
					onChange={(e) => setQuery(e.target.value)}
					className="w-full md:w-72 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100"
				/>
				<button
					onClick={() => mutate()}
					className="inline-flex items-center rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 shadow-sm hover:bg-gray-50 active:bg-gray-100"
				>
					Refresh
				</button>
			</div>

			{isLoading ? <div className="text-sm text-gray-500">Loading...</div> : null}
			{groups.map(([sector, items]) => {
				const currency = inferCurrencyFromHolding(items[0]);
				const totalInvestment = items.reduce((s, x) => s + (x.investment ?? 0), 0);
				const totalPresent = items.reduce((s, x) => s + (x.currentValue ?? 0), 0);
				const totalGain = totalPresent - totalInvestment;
				return (
					<details key={sector} open className="space-y-3">
						<summary className="flex cursor-pointer list-none items-center justify-between rounded-lg bg-white px-2 py-2 hover:bg-gray-50">
							<h3 className="text-base font-semibold text-gray-900">{sector}</h3>
							<div className="flex flex-wrap gap-3 text-sm">
								<div className="rounded-md bg-gray-50 px-2.5 py-1">
									<span className="text-gray-500">Investment: </span>
									<span className="font-medium tabular-nums text-gray-900">{formatCurrency(totalInvestment, currency)}</span>
								</div>
								<div className="rounded-md bg-gray-50 px-2.5 py-1">
									<span className="text-gray-500">Present: </span>
									<span className="font-medium tabular-nums text-gray-900">{formatCurrency(totalPresent, currency)}</span>
								</div>
								<div className={clsx("rounded-md px-2.5 py-1", totalGain >= 0 ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700") }>
									<span className="text-gray-500">P/L: </span>
									<span className="font-semibold tabular-nums">{formatCurrency(totalGain, currency)}</span>
								</div>
							</div>
						</summary>
						<SectorTable items={items} totalInvestmentAll={totalInvestmentAll} />
					</details>
				);
			})}
		</div>
	);
}
