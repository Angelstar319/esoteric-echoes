#!/bin/bash
# Generate placeholder SVG tarot cards

cards=(
  "fool" "magician" "high-priestess" "empress" "emperor" "hierophant"
  "lovers" "chariot" "strength" "hermit" "wheel-of-fortune" "justice"
  "hanged-man" "death" "temperance" "devil" "tower" "star"
  "moon" "sun" "judgement" "world"
)

for card in "${cards[@]}"; do
  # Create a mystical placeholder card
  cat > "${card}.svg" << SVGEOF
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 500" width="300" height="500">
  <defs>
    <linearGradient id="bg-${card}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#1f114a;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#0b0b12;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="border-${card}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#a78bfa;stop-opacity:1" />
      <stop offset="50%" style="stop-color:#34d399;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#8b5cf6;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="300" height="500" rx="20" fill="url(#bg-${card})"/>
  <rect x="5" y="5" width="290" height="490" rx="18" fill="none" stroke="url(#border-${card})" stroke-width="2"/>
  <circle cx="150" cy="150" r="60" fill="none" stroke="#a78bfa" stroke-width="1.5" opacity="0.5"/>
  <circle cx="150" cy="150" r="45" fill="none" stroke="#34d399" stroke-width="1" opacity="0.4"/>
  <circle cx="150" cy="150" r="30" fill="none" stroke="#8b5cf6" stroke-width="1" opacity="0.3"/>
  <text x="150" y="280" font-family="serif" font-size="20" fill="#e5e7eb" text-anchor="middle" font-weight="bold">$(echo ${card} | tr '-' ' ' | awk '{for(i=1;i<=NF;i++) $i=toupper(substr($i,1,1)) tolower(substr($i,2))}1')</text>
  <path d="M 100 350 Q 150 320 200 350" fill="none" stroke="#a78bfa" stroke-width="1.5" opacity="0.6"/>
  <path d="M 100 380 Q 150 410 200 380" fill="none" stroke="#34d399" stroke-width="1.5" opacity="0.6"/>
  <text x="150" y="450" font-family="sans-serif" font-size="14" fill="#b6b7c2" text-anchor="middle" opacity="0.7">✦ Major Arcana ✦</text>
</svg>
SVGEOF
done

echo "Generated ${#cards[@]} tarot card SVGs"
