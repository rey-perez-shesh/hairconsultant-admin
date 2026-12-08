"use client";

import { getMetadata, ref } from "firebase/storage";
import { storage } from "@/lib/firebase";

/**
 * False when Cloud Storage refuses requests for billing: a project on the Spark plan with no billing
 * account answers every file request with HTTP 402, which the SDK reports as storage/quota-exceeded.
 * Asks for an object that doesn't exist under haircuts/ (admins may read there), so a healthy bucket
 * answers "not found" and nothing is downloaded.
 */
export async function storageAvailable(): Promise<boolean> {
  try {
    await getMetadata(ref(storage, "haircuts/_status-probe/thumb-0.png"));
    return true;
  } catch (error) {
    const { code, status } = error as { code?: string; status?: number };
    return !(status === 402 || code === "storage/quota-exceeded");
  }
}
