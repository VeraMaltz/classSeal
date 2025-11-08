export type LessonMeta = {
  // Keep both keys for backward compatibility with older saves
  lessonId?: string;
  sessionId?: string;
  courseId: string;
  name?: string;
  subject?: string;
  description?: string;
  start?: number; // epoch seconds
  end?: number;
  centerLat?: number; // micro-deg
  centerLng?: number;
  radius?: number; // meters
};

const KEY = "classseal_lessons_meta_v1";

export function loadAllMeta(): Record<string, LessonMeta> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, LessonMeta>;
    // sanitize invalid keys like "undefined" or non-bytes32 ids
    const out: Record<string, LessonMeta> = {};
    for (const [k, v] of Object.entries(parsed)) {
      const id = k;
      if (typeof id !== "string") continue;
      if (!id.startsWith("0x") || id.length !== 66) continue;
      out[id] = v;
    }
    return out;
  } catch {
    return {};
  }
}

export function saveMeta(meta: LessonMeta) {
  // no-op to avoid persisting any lesson metadata locally
  return;
}

export function getMeta(lessonId: string): LessonMeta | undefined {
  const all = loadAllMeta();
  return all[lessonId];
}


