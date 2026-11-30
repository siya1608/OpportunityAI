import Link from "next/link";

interface LogoProps {
  href?: string;
  size?: "sm" | "md";
}

export function Logo({ href = "/", size = "md" }: LogoProps) {
  const iconSize = size === "sm" ? 28 : 34;
  return (
    <Link href={href} className="group inline-flex items-center gap-3 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="transition-transform duration-300 group-hover:-translate-y-0.5"
        aria-hidden="true"
      >
        <rect
          x="1.5"
          y="1.5"
          width="33"
          height="33"
          rx="8"
          stroke="#262632"
          strokeWidth="1.5"
          fill="#0C0C10"
        />
        {/* Abstract AI geometric diamond frame */}
        <path
          d="M18 6.5L28.5 17L24.5 21L18 14.5L11.5 21L7.5 17L18 6.5Z"
          fill="#FF2E88"
        />
        {/* Upward architectural arrow vector */}
        <path
          d="M18 14L24 20.5H20.2V28.5H15.8V20.5H12L18 14Z"
          fill="#F8F8FA"
        />
        <circle cx="27.5" cy="9.5" r="1.7" fill="#FF2E88" />
      </svg>
      <div className="flex items-baseline gap-1.5">
        <span className="font-display text-base sm:text-lg font-extrabold tracking-[0.08em] text-[#F8F8FA]">
          OPPORTUNITY<span className="text-[#FF2E88]">AI</span>
        </span>
      </div>
    </Link>
  );
}

