"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { stats, formatNumber, formatCompactNumber, topCountries } from "../data/country-data";

function useAnimatedNumber(baseValue: number, incrementRatePerSecond: number) {
  const [value, setValue] = useState(baseValue);
  const [displayRate, setDisplayRate] = useState(incrementRatePerSecond);

  useEffect(() => {
    const updatesPerSecond = 20;
    const baseIncrement = incrementRatePerSecond / updatesPerSecond;
    
    const interval = setInterval(() => {
      const variation = 0.7 + Math.random() * 0.6;
      const increment = Math.max(1, Math.floor(baseIncrement * variation));
      setValue((v) => v + increment);
      
      const rateVariation = 0.85 + Math.random() * 0.3;
      setDisplayRate(Math.floor(incrementRatePerSecond * rateVariation));
    }, 1000 / updatesPerSecond);

    return () => clearInterval(interval);
  }, [incrementRatePerSecond]);

  return { value, rate: displayRate };
}

function InfoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 7V11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="8" cy="5" r="0.75" fill="currentColor" />
    </svg>
  );
}

function PixelGridTransition({
  firstContent,
  secondContent,
  isActive,
  gridSize = 30,
  animationStepDuration = 0.3,
  className,
}: {
  firstContent: React.ReactNode;
  secondContent: React.ReactNode;
  isActive: boolean;
  gridSize?: number;
  animationStepDuration?: number;
  className?: string;
}) {
  const [showPixels, setShowPixels] = useState(false);
  const [animState, setAnimState] = useState<"idle" | "growing" | "shrinking">("idle");
  const hasActivatedRef = useRef(false);

  const pixels = useMemo(() => {
    const total = gridSize * gridSize;
    const result = [];
    for (let n = 0; n < total; n++) {
      const row = Math.floor(n / gridSize);
      const col = n % gridSize;
      const color = Math.random() > 0.85 ? "var(--ds-blue-800, #0070f3)" : "var(--ds-gray-200, #333)";
      result.push({ id: n, row, col, color });
    }
    return result;
  }, [gridSize]);

  const [shuffledOrder, setShuffledOrder] = useState<number[]>([]);

  useEffect(() => {
    if (!hasActivatedRef.current && !isActive) return;
    if (isActive) hasActivatedRef.current = true;

    const indices = pixels.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    setShuffledOrder(indices);

    setShowPixels(true);
    setAnimState("growing");

    const shrinkTimer = setTimeout(() => setAnimState("shrinking"), animationStepDuration * 1000);
    const hideTimer = setTimeout(() => {
      setShowPixels(false);
      setAnimState("idle");
    }, animationStepDuration * 2000);

    return () => {
      clearTimeout(shrinkTimer);
      clearTimeout(hideTimer);
    };
  }, [isActive, animationStepDuration, pixels]);

  const delayPerPixel = useMemo(() => animationStepDuration / pixels.length, [animationStepDuration, pixels.length]);
  const orderMap = useMemo(() => {
    const map = new Map<number, number>();
    shuffledOrder.forEach((idx, order) => map.set(idx, order));
    return map;
  }, [shuffledOrder]);

  return (
    <div className={`w-full overflow-hidden max-w-full relative ${className || ""}`}>
      <motion.div
        className="h-full"
        aria-hidden={isActive}
        initial={{ opacity: 1 }}
        animate={{ opacity: isActive ? 0 : 1 }}
        transition={{ duration: 0, delay: animationStepDuration }}
      >
        {firstContent}
      </motion.div>

      <motion.div
        className="absolute inset-0 w-full h-full z-[2] overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: isActive ? 1 : 0 }}
        transition={{ duration: 0, delay: animationStepDuration }}
        style={{ pointerEvents: isActive ? "auto" : "none" }}
        aria-hidden={!isActive}
      >
        {secondContent}
      </motion.div>

      <div
        className="absolute inset-0 w-full h-full pointer-events-none z-[3]"
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
        }}
      >
        <AnimatePresence>
          {showPixels &&
            pixels.map((pixel) => {
              const order = orderMap.get(pixel.id) ?? 0;
              return (
                <motion.div
                  key={pixel.id}
                  style={{
                    backgroundColor: pixel.color,
                    aspectRatio: "1 / 1",
                    gridArea: `${pixel.row + 1} / ${pixel.col + 1}`,
                  }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{
                    opacity: animState === "growing" ? 1 : 0,
                    scale: animState === "growing" ? 1 : 0,
                  }}
                  transition={{ duration: 0.01, delay: order * delayPerPixel }}
                />
              );
            })}
        </AnimatePresence>
      </div>
    </div>
  );
}

function StatCard({
  title,
  baseValue,
  incrementRate,
  children,
  infoContent,
  href,
  className,
}: {
  title: string;
  baseValue?: number;
  incrementRate?: number;
  children?: React.ReactNode;
  infoContent?: string;
  href?: string;
  className?: string;
}) {
  const [showInfo, setShowInfo] = useState(false);
  const { value } = useAnimatedNumber(baseValue || 0, incrementRate || 0);
  
  const statsContent = (
    <div className="bg-gray-alpha-100 p-3 md:p-4 w-full min-h-[100px] h-full">
      <div className="space-y-2">
        <h2 className="my-0 font-mono font-medium text-sm tracking-tight uppercase text-gray-1000 pr-6">
          {title}
        </h2>
        {baseValue !== undefined && (
          <div className="text-3xl md:text-4xl tracking-normal font-mono tabular-nums">
            {formatNumber(value)}
          </div>
        )}
        {children}
      </div>
    </div>
  );

  const infoContentView = (
    <div className="bg-gray-alpha-100 p-4 md:p-6 w-full h-full overflow-y-auto no-scrollbar flex flex-col gap-y-2">
      {href ? (
        <a
          href={href}
          tabIndex={showInfo ? 0 : -1}
          className="my-0 font-mono font-medium text-sm tracking-tight uppercase text-gray-1000 hover:underline underline-offset-2 inline-flex gap-x-0.5 items-center w-fit shrink-0"
        >
          {title}
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            <path fillRule="evenodd" clipRule="evenodd" d="M6.75011 4H6.00011V5.5H6.75011H9.43945L5.46978 9.46967L4.93945 10L6.00011 11.0607L6.53044 10.5303L10.499 6.56182V9.25V10H11.999V9.25V5C11.999 4.44772 11.5512 4 10.999 4H6.75011Z" />
          </svg>
        </a>
      ) : (
        <span className="my-0 font-mono font-medium text-sm tracking-tight uppercase text-gray-1000 shrink-0">
          {title}
        </span>
      )}
      <span className="tracking-tight text-sm text-gray-900 leading-relaxed line-clamp-6">
        {infoContent}
      </span>
    </div>
  );
  
  return (
    <div className={`relative group rounded-md overflow-hidden ${className || ""}`}>
      <PixelGridTransition
        firstContent={statsContent}
        secondContent={infoContentView}
        isActive={showInfo}
        gridSize={30}
        animationStepDuration={0.3}
        className="h-full"
      />
      {infoContent && (
        <div className={`absolute top-2 right-2 transition-opacity duration-150 z-[20] isolate ${showInfo ? "opacity-100" : "opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"}`}>
          <button
            aria-label={`Learn more about ${title}`}
            type="button"
            onClick={() => setShowInfo(!showInfo)}
            className="p-1 m-0 bg-transparent text-gray-alpha-600 md:text-gray-900 border-none md:border md:border-solid border-gray-alpha-400 hover:text-gray-1000 hover:bg-gray-alpha-200 transition-colors duration-150 flex items-center justify-center outline-none focus-visible:ring cursor-pointer"
          >
            <InfoIcon />
          </button>
        </div>
      )}
    </div>
  );
}

function MetricRow({ label, baseValue, incrementRate, showRate = false }: { label: string; baseValue: number; incrementRate: number; showRate?: boolean }) {
  const { value, rate } = useAnimatedNumber(baseValue, incrementRate);
  
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-3">
      <h3 className="m-0 font-mono font-normal text-sm text-gray-900 uppercase">
        {label}
      </h3>
      <div className="flex items-center gap-3 md:gap-4 text-right">
        <div className="text-gray-1000 text-sm font-mono tabular-nums">
          {formatNumber(value)}
        </div>
        {showRate && (
          <div className="w-16 text-gray-900 text-right text-sm font-mono tabular-nums">
            <span>{formatNumber(rate)}</span>
            <span aria-label="per second">/s</span>
          </div>
        )}
      </div>
    </li>
  );
}

export function TotalRequests() {
  const { value, rate } = useAnimatedNumber(stats.totalRequests, 450000);
  
  return (
    <div className="space-y-3">
      <h2 className="my-0 font-sans font-bold text-xs tracking-wider uppercase text-gray-500">
        Total requests
      </h2>
      <div className="text-4xl md:text-5xl tracking-tight font-mono tabular-nums text-gray-900 font-bold">
        {formatCompactNumber(value)}
      </div>
      <div className="flex items-center gap-2 text-xs font-mono tabular-nums bg-green-100/50 w-fit px-2 py-1 rounded-full border border-green-200">
        <span className="text-green-700 font-bold">▲ {formatNumber(rate)}/s</span>
        <span className="text-green-800/70 uppercase tracking-wide text-[10px]">Live</span>
      </div>
    </div>
  );
}

function CountryRow({ country, incrementRate }: { country: typeof topCountries[0]; incrementRate: number }) {
  const { value, rate } = useAnimatedNumber(country.requests, incrementRate);
  
  return (
    <li className="flex items-center w-full md:w-fit justify-between md:justify-start">
      <span aria-hidden="true" className="inline-block translate-y-[-2px] translate-x-[2px]">
        <span style={{ color: country.color, opacity: 1 }}>■</span>
      </span>
      <div className="text-left">
        <h3
          className="inline-block my-0 font-medium text-[16px]"
          style={{ color: country.color }}
        >
          &nbsp;{country.code}
        </h3>
      </div>
      <div className="w-[16ch] text-right">
        <span className="inline-flex tabular-nums font-mono font-medium text-gray-800">{formatCompactNumber(value)}</span>
      </div>
      <div className="w-[10ch] ml-auto text-right text-gray-500 text-xs">
        <span>{formatCompactNumber(rate)}/s</span>
      </div>
    </li>
  );
}

export function TopCountries({ limit = 7 }: { limit?: number }) {
  const incrementRates = [160000, 24000, 19000, 17000, 15000, 15000, 14000];
  
  return (
    <div className="space-y-3">
      <h2 className="my-0 font-sans font-bold text-xs tracking-wider uppercase text-gray-500">
        Top Protected Regions
      </h2>
      <ul className="list-none pl-0 space-y-1">
        {topCountries.slice(0, limit).map((country, index) => (
          <CountryRow 
            key={country.code} 
            country={country} 
            incrementRate={incrementRates[index] || 10000} 
          />
        ))}
      </ul>
    </div>
  );
}

export function RegionCount() {
  return (
    <div className="flex items-center w-full md:w-fit justify-between md:justify-start mt-2">
      <span aria-hidden="true" className="inline-block translate-y-[-2px] translate-x-[2px]">
        <span className="text-[10px]">▲</span>
      </span>
      <div className="text-left">
        <span className="inline-block my-0 font-medium text-[16px] text-gray-900">&nbsp;19</span>
        <span className="font-medium text-[16px] text-gray-900 tracking-tight">&nbsp;Vercel Regions</span>
      </div>
    </div>
  );
}

export function StatsGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
      <div className="flex flex-col gap-2">
        <StatCard
          title="Threats Blocked"
          baseValue={stats.firewallActions.systemBlocks + stats.firewallActions.customWafBlocks}
          incrementRate={1200}
          infoContent="The total number of requests explicitly blocked by the Web Application Firewall."
          href="https://vercel.com/docs/security"
          className="flex-1 bg-white shadow-sm border border-gray-200"
        >
          <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-gray-100">
            <div>
              <div className="text-xs uppercase tracking-wider text-gray-500 mb-1">DDoS Mitigation</div>
              <div className="text-lg font-mono font-bold text-gray-900">
                  {formatCompactNumber(stats.firewallActions.systemBlocks)}
              </div>
            </div>
             <div>
              <div className="text-xs uppercase tracking-wider text-gray-500 mb-1">Custom Rules</div>
              <div className="text-lg font-mono font-bold text-gray-900">
                  {formatCompactNumber(stats.firewallActions.customWafBlocks)}
              </div>
            </div>
          </div>
        </StatCard>
        <StatCard
          title="AI Gateway"
          infoContent="A unified interface for AI model requests with caching and rate limiting."
          href="https://vercel.com/docs/ai"
          className="flex-1"
        >
          <ul className="space-y-0.5 list-none pl-0 mt-1">
            <MetricRow label="Requests" baseValue={stats.aiGatewayRequests} incrementRate={95} />
          </ul>
           <div className="mt-2 pt-2 border-t border-gray-100">
              <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-0.5">Cache Hit Rate</div>
              <div className="text-base font-mono font-bold text-blue-600">84.2%</div>
            </div>
        </StatCard>
      </div>

      <div className="flex flex-col gap-2">
        <StatCard
          title="Firewall actions"
          baseValue={stats.firewallActions.total}
          incrementRate={29000}
          infoContent="Vercel Firewall protects your applications from malicious traffic with automatic DDoS protection, bot management, and custom WAF rules."
          href="https://vercel.com/docs/security"
          className="flex-1"
        >
          <ul className="space-y-0.5 list-none pl-0 mt-2">
            <MetricRow
              label="System blocks"
              baseValue={stats.firewallActions.systemBlocks}
              incrementRate={5400}
              showRate
            />
            <MetricRow
              label="System challenges"
              baseValue={stats.firewallActions.systemChallenges}
              incrementRate={12300}
              showRate
            />
            <MetricRow
              label="Custom WAF blocks"
              baseValue={stats.firewallActions.customWafBlocks}
              incrementRate={1270}
              showRate
            />
          </ul>
        </StatCard>
      </div>

      <div className="flex flex-col gap-1.5">
        <StatCard
          title="Bot Management"
          infoContent="Bot Management identifies and blocks malicious automated traffic while allowing legitimate bots through."
          href="https://vercel.com/docs/security/bot-protection"
          className="flex-1"
        >
          <ul className="space-y-1 list-none pl-0 mt-2">
            <MetricRow label="Bots blocked" baseValue={stats.botManagement.botsBlocked} incrementRate={1600} />
            <MetricRow
              label="Humans verified"
              baseValue={stats.botManagement.humansVerified}
              incrementRate={9300}
            />
          </ul>
          <div className="mt-2 pt-2 border-t border-gray-100">
              <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-0.5">Bot Traffic Rate</div>
              <div className="text-base font-mono font-bold text-orange-600">
                  {((stats.botManagement.botsBlocked / (stats.botManagement.botsBlocked + stats.botManagement.humansVerified)) * 100).toFixed(1)}%
              </div>
            </div>
        </StatCard>
        <StatCard
          title="Edge Cache"
          baseValue={stats.cacheHits}
          incrementRate={5000}
          infoContent="Requests served directly from the Edge Network cache."
          href="https://vercel.com/docs/edge-network/caching"
          className="flex-1 bg-white shadow-sm border border-gray-200"
        >
           <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-gray-100">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-0.5">Hit Ratio</div>
              <div className="text-base font-mono font-bold text-green-600">92.4%</div>
            </div>
             <div>
              <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-0.5">DDoS Mitigation</div>
              <div className="text-base font-mono font-bold text-blue-600">~41ms</div>
            </div>
          </div>
        </StatCard>
      </div>
    </div>
  );
}
