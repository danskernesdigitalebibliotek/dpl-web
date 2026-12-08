import { MotionGlobalConfig } from "framer-motion"

// Check every element in its resting style, not halfway through fading in.
MotionGlobalConfig.skipAnimations = true
const style = document.createElement("style")
style.textContent =
  "*, *::before, *::after { animation: none !important; transition: none !important; }"
document.head.appendChild(style)
