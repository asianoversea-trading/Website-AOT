"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";

type BrandItem = {
  id: string;
  title: string;
  body: string;
  image: string;
  imageBg: string;
};

type BrandMarqueeProps = {
  brands: BrandItem[];
  gap?: number;
  speed?: number;
};

function BrandCard({ item, isMarquee, gap }: { item: BrandItem; isMarquee: boolean; gap: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (y - centerY) / 25;
    const rotateY = (centerX - x) / 25;
    setRotate({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
    setIsHovered(false);
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)`,
        transition: isHovered ? "none" : "transform 0.6s cubic-bezier(0.2, 1, 0.3, 1)",
        marginRight: `${gap}px`,
      }}
      className={`flex flex-col overflow-hidden group
        ${isMarquee 
          ? "w-[300px] sm:w-[380px] md:w-[460px] shrink-0" 
          : "w-full max-w-[650px] shrink-0 md:shrink"
        }
      `}
    >
      <div 
        className={`relative overflow-hidden ${isMarquee ? "aspect-[16/10]" : "aspect-[16/9]"} pointer-events-none bg-white rounded-[2.5rem] transition-all duration-700 ease-out
          border-2 border-[var(--brand-primary)]/10
          shadow-[0_8px_30px_rgba(0,45,82,0.04),inset_0_0_0_1px_rgba(0,45,82,0.02)]
          group-hover:border-[var(--brand-primary)]/30
          group-hover:shadow-[0_20px_60px_-12px_rgba(0,37,72,0.12),inset_0_0_0_2px_rgba(149,187,114,0.2)]
          flex items-center justify-center p-2 md:p-4`}
      >
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[linear-gradient(135deg,var(--brand-primary),transparent_50%,var(--brand-secondary))] " />

        {item.image && (
          <div 
            className="relative h-[85%] w-[85%] transition-transform duration-700 ease-out"
            style={{
              transform: isHovered 
                ? `translateX(${rotate.y * 1.5}px) translateY(${-rotate.x * 1.5}px) scale(1.15)` 
                : "translateX(0) translateY(0) scale(1.05)",
            }}
          >
            <Image
              src={item.image}
              alt={item.title}
              fill
              sizes={isMarquee ? "(max-width: 768px) 300px, 460px" : "(max-width: 1024px) 94vw, 650px"}
              className="object-contain"
            />
          </div>
        )}
      </div>
      <div className={`mt-8 flex flex-col items-center text-center transition-all duration-500 ${isHovered ? "translate-y-1" : ""}`}>
        <h3 className={`font-[family-name:var(--font-montserrat)] font-bold text-[var(--brand-primary)] tracking-tight transition-all duration-500 ${isMarquee ? "text-xl md:text-2xl" : "text-3xl sm:text-[2.25rem]"} ${isHovered ? "scale-[1.03] text-[#6f9152]" : ""}`}>
          {item.title}
        </h3>
        <p className={`mt-4 max-w-[90%] leading-[1.6] text-slate-500 transition-all duration-500 delay-75 ${isMarquee ? "text-sm line-clamp-2" : "text-lg"} ${isHovered ? "scale-[1.03]" : ""}`}>
          {item.body}
        </p>
      </div>
    </article>
  );
}

export function BrandMarquee({ brands, gap = 32, speed = 40 }: BrandMarqueeProps) {
  const isMarquee = brands.length > 2;
  const displayBrands = isMarquee ? [...brands, ...brands] : brands;

  return (
    <div 
      className="relative w-full overflow-hidden py-4"
      style={{
        maskImage: isMarquee 
          ? "linear-gradient(to right, transparent, black 5%, black 95%, transparent)" 
          : "none",
        WebkitMaskImage: isMarquee 
          ? "linear-gradient(to right, transparent, black 5%, black 95%, transparent)" 
          : "none",
      }}
    >
      <div 
        className={`flex items-start ${isMarquee ? "animate-marquee" : "justify-center"}`}
        style={{
          width: isMarquee ? "max-content" : "100%",
          animationDuration: isMarquee ? `${speed}s` : "0s",
        }}
      >
        {displayBrands.map((item, idx) => (
          <BrandCard key={`${item.id}-${idx}`} item={item} isMarquee={isMarquee} gap={gap} />
        ))}
      </div>

      <style jsx global>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation-name: marquee;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        .animate-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
}
