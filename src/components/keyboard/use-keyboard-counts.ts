"use client";

import { useCallback, useState } from "react";
import { SKILLS } from "@/data/constants";

const skills = new Set(Object.values(SKILLS).map((skill) => skill.name));

/** Local-only press counter (no backend / socket). */
export function useKeyboardCounts() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const recordPress = useCallback((skill: string) => {
    if (!skills.has(skill)) return;
    setCounts((previous) => ({ ...previous, [skill]: (previous[skill] ?? 0) + 1 }));
  }, []);
  return {
    counts,
    total: Object.values(counts).reduce((sum, count) => sum + count, 0),
    available: true,
    recordPress,
  };
}
