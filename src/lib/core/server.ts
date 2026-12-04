import { auth } from "@/lib/auth";
import { headers } from "next/headers";

// Server-side only — NEXT_PUBLIC_ ছাড়া, শুধু server action এ কাজ করে
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

async function getUserId(): Promise<string | null> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    return session?.user?.id ?? null;
  } catch {
    return null;
  }
}

// Authenticated request — x-user-id header সহ
export const serverFetch = async (path: string) => {
  if (!baseUrl) throw new Error("NEXT_PUBLIC_BASE_URL is not defined");

  const userId = await getUserId();

  const res = await fetch(`${baseUrl}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(userId && { "x-user-id": userId }),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    let message = `Fetch failed: ${res.status}`;
    try { const body = await res.json(); if (body?.message) message = body.message; } catch {}
    throw new Error(message);
  }

  return res.json();
};

// Authenticated mutation — x-user-id header সহ
export const serverMutation = async (
  path: string,
  data?: object,
  method = "POST"
) => {
  if (!baseUrl) throw new Error("NEXT_PUBLIC_BASE_URL is not defined");

  const userId = await getUserId();

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(userId && { "x-user-id": userId }),
    },
    body: data !== undefined ? JSON.stringify(data) : undefined,
  });

  if (!res.ok) {
    let message = `Mutation failed: ${res.status}`;
    try { const body = await res.json(); if (body?.message) message = body.message; } catch {}
    throw new Error(message);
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
    let message = `Request failed: ${res.status}`;
    try { const body = await res.json(); if (body?.message) message = body.message; } catch {}
    throw new Error(message);
  }

  return res.json();
};
