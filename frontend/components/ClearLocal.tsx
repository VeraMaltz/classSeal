"use client";

import { useEffect } from "react";

export function ClearLocal() {
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        window.localStorage.removeItem("classseal_lessons_meta_v1");
        window.localStorage.removeItem("classseal_my_stamps_v1");
      }
    } catch {}
  }, []);
  return null;
}


