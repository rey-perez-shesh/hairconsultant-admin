"use client";

import { list, ref } from "firebase/storage";
import { storage } from "@/lib/firebase";

/**
 * False when Cloud Storage refuses requests for billing: a project on the Spark plan with no billing
 * account answers every file request with HTTP 402, which the SDK reports as storage/quota-exceeded.
 * Lists an empty folder under haircuts/ (signed-in users may read there): a healthy bucket answers
 * 200 with no items, so nothing is downloaded and the browser console stays clean.
 */
export async function storageAvailable(): Promise<boolean> {
  try {
    await list(ref(storage, "haircuts/_status-probe"), { maxResults: 1 });
    return true;
  } catch (error) {
    const { code, status } = error as { code?: string; status?: number };
    return !(status === 402 || code === "storage/quota-exceeded");
  }
}
