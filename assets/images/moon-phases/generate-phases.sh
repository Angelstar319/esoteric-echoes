#!/bin/bash
# Generate moon phase SVG icons

phases=("new" "waxing-crescent" "first-quarter" "waxing-gibbous" "full" "waning-gibbous" "last-quarter" "waning-crescent")

for i in "${!phases[@]}"; do
  phase="${phases[$i]}"
  cat > "${phase}.svg" << SVGEOF
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <circle cx="50" cy="50" r="45" fill="#0b0b12"/>
  <circle cx="50" cy="50" r="40" fill="#f4f1de" opacity="0.9"/>
  <!-- Phase-specific overlay -->
SVGEOF
  
  # Add phase-specific darkness overlay
  case $phase in
    "new")
      echo '  <circle cx="50" cy="50" r="40" fill="#0b0b12"/>' >> "${phase}.svg"
      ;;
    "waxing-crescent")
      echo '  <path d="M 50 10 A 40 40 0 0 0 50 90 A 30 30 0 0 1 50 10" fill="#0b0b12"/>' >> "${phase}.svg"
      ;;
    "first-quarter")
      echo '  <path d="M 50 10 L 50 90 A 40 40 0 0 0 50 10" fill="#0b0b12"/>' >> "${phase}.svg"
      ;;
    "waxing-gibbous")
      echo '  <path d="M 50 10 A 40 40 0 0 0 50 90 A 20 20 0 0 0 50 10" fill="#0b0b12"/>' >> "${phase}.svg"
      ;;
    "full")
      # Full moon, no overlay
      ;;
    "waning-gibbous")
      echo '  <path d="M 50 10 A 40 40 0 0 1 50 90 A 20 20 0 0 1 50 10" fill="#0b0b12"/>' >> "${phase}.svg"
      ;;
    "last-quarter")
      echo '  <path d="M 50 10 L 50 90 A 40 40 0 0 1 50 10" fill="#0b0b12"/>' >> "${phase}.svg"
      ;;
    "waning-crescent")
      echo '  <path d="M 50 10 A 40 40 0 0 1 50 90 A 30 30 0 0 0 50 10" fill="#0b0b12"/>' >> "${phase}.svg"
      ;;
  esac
  
  echo '</svg>' >> "${phase}.svg"
done

echo "Generated ${#phases[@]} moon phase SVGs"
