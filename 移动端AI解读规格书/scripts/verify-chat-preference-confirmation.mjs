import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../src/app/pages/FullAIChatPage.tsx", import.meta.url), "utf8");
const branchMatch = source.match(/if \(extractedPreferences\.length > 0\) \{[\s\S]*?\n\s*\} else if \(text\.includes\("BOM匹配"\)\)/);

if (!branchMatch) {
  throw new Error("Could not locate the natural-language preference branch.");
}

const branch = branchMatch[0];

if (!branch.includes("preferences: extractedPreferences")) {
  throw new Error("Natural-language BOM preferences must render a confirmation card before rematching.");
}

if (branch.includes("recommendations: bomRecommendations")) {
  throw new Error("Natural-language BOM preferences must not show rematch results before user confirmation.");
}

if (!source.includes("handlePreferenceConfirm(msg.preferences || [])")) {
  throw new Error("Preference confirmation card must keep the confirm action.");
}

if (!source.includes("onClick={() => handleQuickPreferenceCommand(command)}")) {
  throw new Error("Quick preference commands must rematch directly without the natural-language confirmation path.");
}

if (source.includes("onClick={() => handleSend(command)}")) {
  throw new Error("Quick preference commands must not use handleSend, because that path requires confirmation.");
}

console.log("Chat preference confirmation behavior is guarded.");
