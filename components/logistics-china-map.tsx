"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  useMapContext,
} from "react-simple-maps";

const GEO_URL = "/geo/countries-110m.json";

const THAILAND_ORIGIN: [number, number] = [100.5, 13.75];
const CHINA_ID = 156;
const THAILAND_ID = 764;
const NEIGHBOR_IDS = new Set([104, 116, 418, 704, 356, 496, 768, 458]);

const BRAND_BLUE = "#002D52";
// PREMIUM BLACK GRADIENT
const GRADIENT_START = "#333333"; // Soft Black / Dark Gray
const GRADIENT_END = "#000000";   // Solid Black

type MapDestination = {
  city: string;
  coords: [number, number];
};

type CountryLabels = {
  china: string;
  thailand: string;
};

type Props = {
  destinations: MapDestination[];
  originLabel: string;
  countryLabels: CountryLabels;
};

/**
 * Sub-component to handle custom curved paths using the map projection context.
 */
function CurvedRoutes({ destinations, isInView, lineDrawDuration }: { 
  destinations: MapDestination[], 
  isInView: boolean,
  lineDrawDuration: number 
}) {
  const { projection } = useMapContext();
  
  return (
    <>
      {destinations.map((dest, i) => {
        const start = projection(THAILAND_ORIGIN);
        const end = projection(dest.coords);
        
        if (!start || !end) return null;

        const midX = (start[0] + end[0]) / 2;
        const midY = (start[1] + end[1]) / 2;
        
        // Increased curveFactor for a more cinematic, premium "flight path" arc
        // Alternating curve direction for an organic, artistic feel
        const curveFactor = i % 2 === 0 ? 0.38 : -0.32; 
        const dx = end[0] - start[0];
        const dy = end[1] - start[1];
        const cx = midX - dy * curveFactor;
        const cy = midY + dx * curveFactor;

        const pathData = `M ${start[0]} ${start[1]} Q ${cx} ${cy} ${end[0]} ${end[1]}`;

        return (
          <g key={`route-group-${dest.city}-${i}`}>
            {/* Base drawn path */}
            <path
              d={pathData}
              stroke={`url(#grad-${i})`}
              strokeWidth={2.5}
              strokeLinecap="round"
              fill="none"
              style={{
                opacity: isInView ? 0.85 : 0,
                strokeDasharray: "750",
                strokeDashoffset: isInView ? "0" : "750",
                animation: isInView 
                  ? `line-draw ${lineDrawDuration}ms cubic-bezier(0.45, 0.05, 0.55, 0.95) forwards`
                  : "none",
                transition: "opacity 1.2s ease-in-out"
              }}
            />
            {/* Continuous flow path (White dashes moving over the dark path) */}
            <path
              d={pathData}
              stroke="white"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeDasharray="4, 16"
              fill="none"
              style={{
                opacity: 0,
                animation: isInView 
                  ? `line-flow 2.5s linear infinite, fade-in 1.2s ease-out forwards ${lineDrawDuration}ms`
                  : "none",
                filter: "drop-shadow(0 0 2px rgba(255,255,255,0.3))"
              }}
            />
          </g>
        );
      })}
    </>
  );
}

export function LogisticsChinaMap({ destinations, originLabel, countryLabels }: Props) {
  const [isInView, setIsInView] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [hoveredCountry, setHoveredCountry] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const LINE_DRAW_DURATION = 5000; // Even slower, ultra-cinematic pace

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setIsInView(true);
          setHasAnimated(true);
        }
      },
      { threshold: 0.2 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [hasAnimated]);

  return (
    <div ref={containerRef} className="relative overflow-hidden border-2 border-[#002D52] bg-[#f8fafc] shadow-[0_32px_64px_rgba(0,45,82,0.14)]">
      <div className="relative overflow-hidden">
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{ center: [108, 28], scale: 850 }}
          style={{ width: "100%", height: "auto" }}
          viewBox="0 0 800 750"
        >
          <defs>
            <pattern id="chinaFlag" x="0" y="0" width="800" height="600" patternUnits="userSpaceOnUse">
              <rect width="800" height="600" fill="#ee1c25" />
              {/* Large Star */}
              <g transform="translate(100, 100) scale(3.5)">
                <path d="M0,-10 L2.35,-3.25 L9.51,-3.09 L3.82,1.12 L5.88,8.09 L0,3.82 L-5.88,8.09 L-3.82,1.12 L-9.51,-3.09 L-2.35,-3.25 Z" fill="#ffff00" />
              </g>
              {/* Small Stars */}
              <g transform="translate(200, 40) rotate(-31.3) scale(1.2)">
                <path d="M0,-10 L2.35,-3.25 L9.51,-3.09 L3.82,1.12 L5.88,8.09 L0,3.82 L-5.88,8.09 L-3.82,1.12 L-9.51,-3.09 L-2.35,-3.25 Z" fill="#ffff00" />
              </g>
              <g transform="translate(240, 80) rotate(-9.5) scale(1.2)">
                <path d="M0,-10 L2.35,-3.25 L9.51,-3.09 L3.82,1.12 L5.88,8.09 L0,3.82 L-5.88,8.09 L-3.82,1.12 L-9.51,-3.09 L-2.35,-3.25 Z" fill="#ffff00" />
              </g>
              <g transform="translate(240, 140) rotate(20.8) scale(1.2)">
                <path d="M0,-10 L2.35,-3.25 L9.51,-3.09 L3.82,1.12 L5.88,8.09 L0,3.82 L-5.88,8.09 L-3.82,1.12 L-9.51,-3.09 L-2.35,-3.25 Z" fill="#ffff00" />
              </g>
              <g transform="translate(200, 185) rotate(45) scale(1.2)">
                <path d="M0,-10 L2.35,-3.25 L9.51,-3.09 L3.82,1.12 L5.88,8.09 L0,3.82 L-5.88,8.09 L-3.82,1.12 L-9.51,-3.09 L-2.35,-3.25 Z" fill="#ffff00" />
              </g>
            </pattern>
            <pattern id="thailandFlag" x="0" y="0" width="1" height="1" patternUnits="objectBoundingBox" patternContentUnits="objectBoundingBox">
              {/* Premium Thailand Flag - Single Flag Mapped to Country Bounds (1:1:2:1:1 ratio) */}
              <rect width="1" height="0.1666" fill="#A51931" />
              <rect y="0.1666" width="1" height="0.1666" fill="#F4F5F8" />
              <rect y="0.3332" width="1" height="0.3334" fill="#2D2A4A" />
              <rect y="0.6666" width="1" height="0.1666" fill="#F4F5F8" />
              <rect y="0.8332" width="1" height="0.1668" fill="#A51931" />
            </pattern>

            {/* DYNAMIC GRADIENTS PER ROUTE */}
            {destinations.map((dest, i) => (
              <linearGradient key={`grad-${i}`} id={`grad-${i}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={GRADIENT_START} />
                <stop offset="100%" stopColor={GRADIENT_END} />
              </linearGradient>
            ))}

            <style>{`
              @keyframes line-draw {
                from { stroke-dashoffset: 750; }
                to { stroke-dashoffset: 0; }
              }
              @keyframes line-flow {
                from { stroke-dashoffset: 16; }
                to { stroke-dashoffset: 0; }
              }
              @keyframes fade-in {
                from { opacity: 0; }
                to { opacity: 0.45; }
              }
              @keyframes node-pulse {
                0% { opacity: 0.3; transform: scale(0.8); }
                50% { opacity: 0.6; transform: scale(1.4); }
                100% { opacity: 0.3; transform: scale(0.8); }
              }
              @keyframes marker-pop {
                0% { opacity: 0; transform: scale(0); }
                70% { opacity: 1; transform: scale(1.1); }
                100% { opacity: 1; transform: scale(1); }
              }
              @keyframes pointer-slide {
                from { stroke-dashoffset: 40; opacity: 0; }
                to { stroke-dashoffset: 0; opacity: 1; }
              }
              @keyframes label-appear {
                from { opacity: 0; transform: translateY(10px) scale(0.95); }
                to { opacity: 1; transform: translateY(0) scale(1); }
              }
              @keyframes logistics-marker-pulse {
                0% { transform: scale(0.9); opacity: 0.7; }
                50% { transform: scale(1.2); opacity: 0.3; }
                100% { transform: scale(0.9); opacity: 0.7; }
              }
            `}</style>
          </defs>

          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const geoId = +geo.id;
                const isChina = geoId === CHINA_ID;
                const isThailand = geoId === THAILAND_ID;
                const isNeighbor = NEIGHBOR_IDS.has(geoId);
                const isHovered = hoveredCountry === geoId;

                return (
                  <React.Fragment key={geo.rsmKey}>
                    <Geography
                      geography={geo}
                      onMouseEnter={() => setHoveredCountry(geoId)}
                      onMouseLeave={() => setHoveredCountry(null)}
                      fill={
                        isChina || isThailand
                          ? "#94a3b8"
                          : isNeighbor
                          ? "#cbd5e1"
                          : "#e2e8f0"
                      }
                      stroke={isChina || isThailand ? "#003358" : BRAND_BLUE}
                      strokeWidth={isChina || isThailand ? 1 : 0.2}
                      strokeOpacity={isChina || isThailand ? 0.7 : 0.15}
                      style={{
                        default: { outline: "none", transition: "fill 0.4s, stroke-opacity 0.4s" },
                        hover: { outline: "none", fill: "#94a3b8" },
                      }}
                    />
                    {(isChina || isThailand) && (
                      <Geography
                        geography={geo}
                        fill={isChina ? "url(#chinaFlag)" : "url(#thailandFlag)"}
                        fillOpacity={isHovered ? 0.35 : 0}
                        style={{
                          default: { outline: "none", pointerEvents: "none", transition: "fill-opacity 0.4s" },
                        }}
                      />
                    )}
                  </React.Fragment>
                );
              })
            }
          </Geographies>

          {/* LAYER 1: BOTTOM - All Route Lines with Curves (Safe Sub-component) */}
          <CurvedRoutes 
            destinations={destinations} 
            isInView={isInView} 
            lineDrawDuration={LINE_DRAW_DURATION} 
          />

          {/* LAYER 2: TOP - All Markers and Labels */}
          {destinations.map((dest, i) => {
            const cityName = dest.city.toUpperCase();
            
            // Determine offset based on city for a cleaner layout
            const isLeft = cityName === "ฉงชิ่ง" || cityName === "CHONGQING" || cityName === "เหอหนาน" || cityName === "HENAN";
            const isDown = cityName === "นานซา" || cityName === "NANSHA";
            const isTop = cityName === "ปักกิ่ง" || cityName === "BEIJING";

            const labelOffset = { 
              x: isLeft ? -95 : 15, 
              y: isDown ? 24 : isTop ? -44 : -10 
            }; 

            // Precise pointer calculation to touch the edge of the label box
            // Beijing (isTop) needs to touch bottom. Nansha (isDown) needs to touch top.
            // Box is 80x20 with rx=10. We move px2 further in to hit the flat part.
            const px2 = isLeft ? -25 : 25;
            const py2 = isDown ? 24 : isTop ? -24 : 0;

            return (
              <React.Fragment key={`marker-${dest.city}-${i}`}>
                {isInView && (
                  <Marker coordinates={dest.coords}>
                    <g style={{ 
                      opacity: 0, 
                      animation: `marker-pop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards ${LINE_DRAW_DURATION - 800}ms` 
                    }}>
                      {/* Outer Pulse */}
                      <circle
                        r={12}
                        fill={GRADIENT_START}
                        style={{ 
                          opacity: 0.3,
                          animation: "node-pulse 2s ease-in-out infinite" 
                        }}
                      />
                      {/* Main Node */}
                      <circle r={5} fill={GRADIENT_START} stroke="white" strokeWidth={2} />
                      
                      {/* Pointer Line - Smoother draw */}
                      <line 
                        x1={0} y1={0} x2={px2} y2={py2}
                        stroke={GRADIENT_START}
                        strokeWidth={1.5}
                        strokeDasharray="40"
                        strokeDashoffset="40"
                        style={{ 
                          animation: `pointer-slide 0.5s ease-out forwards ${LINE_DRAW_DURATION - 400}ms` 
                        }}
                      />

                      {/* Label Box - Premium slide/fade */}
                      <g style={{ 
                        opacity: 0,
                        animation: `label-appear 0.6s cubic-bezier(0.23, 1, 0.32, 1) forwards ${LINE_DRAW_DURATION - 200}ms` 
                      }}>
                        <rect 
                          x={labelOffset.x} y={labelOffset.y} width={80} height={20} rx={10}
                          fill="white"
                          style={{ filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.12))" }}
                        />
                        <text
                          x={labelOffset.x + 40}
                          y={labelOffset.y + 13.5}
                          textAnchor="middle"
                          fill="#000000"
                          fontSize={9.5}
                          fontWeight="900"
                          style={{ 
                            fontFamily: "var(--font-montserrat), sans-serif", 
                            pointerEvents: "none",
                            letterSpacing: "0.02em",
                            textRendering: "geometricPrecision"
                          }}
                        >
                          {dest.city.toUpperCase()}
                        </text>
                      </g>
                    </g>
                  </Marker>
                )}
              </React.Fragment>
            );
          })}

          <Marker coordinates={THAILAND_ORIGIN}>
            <circle
              r={18}
              fill={GRADIENT_START}
              fillOpacity={0.15}
              stroke={GRADIENT_START}
              strokeWidth={1}
              className="animate-[logistics-marker-pulse_2.2s_ease-in-out_infinite]"
            />
            <circle r={7.5} fill={GRADIENT_START} stroke="white" strokeWidth={2.5} />
            <text
              y={-28}
              textAnchor="middle"
              fill={GRADIENT_START}
              fontSize={11}
              fontWeight="900"
              style={{ fontFamily: "var(--font-montserrat)", letterSpacing: "0.05em" }}
            >
              {originLabel.toUpperCase()}
            </text>
          </Marker>

          <Marker coordinates={[102, 36]}>
            <text
              textAnchor="middle"
              fill="rgba(0, 45, 82, 0.4)"
              fontSize={24}
              fontWeight="900"
              style={{ fontFamily: "var(--font-montserrat)", pointerEvents: "none", letterSpacing: "0.2em" }}
            >
              {countryLabels.china.toUpperCase()}
            </text>
          </Marker>

          <g transform="translate(730, 680) scale(0.8)">
            <circle r={32} fill="white" stroke="#cbd5e1" strokeWidth={1} />
            <path d="M 0 -24 L 6 0 L 0 6 L -6 0 Z" fill={BRAND_BLUE} />
            <path d="M 0 24 L 6 0 L 0 -6 L -6 0 Z" fill="#94a3b8" />
            <text y={-38} textAnchor="middle" fill={BRAND_BLUE} fontSize={12} fontWeight="bold">N</text>
          </g>
        </ComposableMap>
      </div>
    </div>
  );
}
