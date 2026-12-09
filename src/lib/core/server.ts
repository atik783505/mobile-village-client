import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { friendlyError } from "@/lib/friendly-error";

// Server-side only — NEXT_PUBLIC_ ছাড়া, শুধু server action এ কাজ করে
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

async function getAuthHeaders(): Promise<Record<string, string>> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    const userId = (session as any)?.user?.id as string | undefined;
    const token = (session as any)?.session?.token as string | undefined;
    return {
      "Content-Type": "application/json",
      ...(userId ? { "x-user-id": userId } : {}),
      ...(token ? { "x-session-token": token } : {}),
    };
  } catch {
    return { "Content-Type": "application/json" };
  }
}

// Authenticated request — x-user-id + x-session-token header সহ
export const serverFetch = async (path: string) => {
  if (!baseUrl) throw new Error("NEXT_PUBLIC_BASE_URL is not defined");

  const res = await fetch(`${baseUrl}${path}`, {
    headers: await getAuthHeaders(),
    cache: "no-store",
  });

  if (!res.ok) {
    let message = '';
    try { const body = await res.json(); if (body?.message) message = body.message; } catch {}
    // Never let raw Prisma/DB/internal errors reach the UI.
    throw new Error(friendlyError(message));
  }

  return res.json();
};

// Authenticated mutation — x-user-id + x-session-token header সহ
export const serverMutation = async (
  path: string,
  data?: object,
  method = "POST"
) => {
  if (!baseUrl) throw new Error("NEXT_PUBLIC_BASE_URL is not defined");

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: await getAuthHeaders(),
    body: data !== undefined ? JSON.stringify(data) : undefined,
  });

  if (!res.ok) {
    let message = '';
    try { const body = await res.json(); if (body?.message) message = body.message; } catch {}
    throw new Error(friendlyError(message));
  }

  return res.json();
};

// Guest mutation — x-user-id header ছাড়া (guest order এর জন্য)
export const guestMutation = async (
  path: string,
  data?: object,
  method = "POST"
) => {
  if (!baseUrl) throw new Error("NEXT_PUBLIC_BASE_URL is not defined");

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: data !== undefined ? JSON.stringify(data) : undefined,
  });

  if (!res.ok) {
    let message = '';
    try { const body = await res.json(); if (body?.message) message = body.message; } catch {}
    throw new Error(friendlyError(message));
  }

  return res.json();
};
