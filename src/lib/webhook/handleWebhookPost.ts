import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { recordWebhookObservation } from "../webhook-inspector/observer";

function constantTimeEqualUtf8(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length === 0 || bufB.length === 0 || bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

export function computeWebhookHmacSignature(rawBody: string, secret: string): string {
  return `sha256=${createHmac("sha256", secret).update(rawBody, "utf8").digest("hex")}`;
}

export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  hmacSecret: string,
): boolean {
  if (!hmacSecret || !signatureHeader) return false;
  const normalized = signatureHeader.trim().toLowerCase();
  const provided = normalized.startsWith("sha256=") ? normalized : `sha256=${normalized}`;
  if (!/^sha256=[0-9a-f]{64}$/.test(provided)) return false;
  const expected = computeWebhookHmacSignature(rawBody, hmacSecret);
  return constantTimeEqualUtf8(provided, expected);
}

export function authorizeWebhookRequest(request: NextRequest, rawBody: string): boolean {
  const hmacSecret = (process.env.CACHE_INVALIDATION_HMAC_SECRET || "").trim();
  const sigHeader =
    request.headers.get("x-webhook-signature-256") ??
    request.headers.get("x-hub-signature-256") ??
    request.headers.get("x-webhook-signature");

  if (sigHeader && hmacSecret) {
    return verifyWebhookSignature(rawBody, sigHeader, hmacSecret);
  }

  const webhookSecret = (process.env.WEBHOOK_SECRET || "").trim();
  const providedSecret = request.headers.get("x-webhook-secret") || "";
  if (webhookSecret && providedSecret) {
    return constantTimeEqualUtf8(providedSecret, webhookSecret);
  }

  return false;
}

export async function handleWebhookPost(request: NextRequest) {
  const startedAt = Date.now();
  let payload: unknown;

  try {
    const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
    let rawBody = "";

    if (contentType.includes("multipart/form-data")) {
      const cloned = request.clone();
      rawBody = await cloned.text();
    } else {
      rawBody = await request.text();
    }

    if (!authorizeWebhookRequest(request, rawBody)) {
      const responseBody = { success: false, message: "Unauthorized" };
      recordWebhookObservation(request, payload, responseBody, 401, startedAt);
      return NextResponse.json(responseBody, { status: 401 });
    }

    if (contentType.includes("application/json")) {
      payload = rawBody ? JSON.parse(rawBody) : {};
    } else if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      payload = Object.fromEntries(
        Array.from(formData.entries()).map(([key, value]) => [
          key,
          typeof value === "string"
            ? value
            : {
                name: value.name,
                type: value.type,
                size: value.size,
                lastModified: value.lastModified,
              },
        ]),
      );
    } else if (contentType.includes("application/x-www-form-urlencoded")) {
      payload = Object.fromEntries(new URLSearchParams(rawBody));
    } else {
      payload = rawBody;
    }

    const responseBody = {
      success: true,
      message: "Webhook received successfully",
      data: payload,
    };
    recordWebhookObservation(request, payload, responseBody, 200, startedAt);

    return NextResponse.json(responseBody, { status: 200 });
  } catch {
    const responseBody = {
      success: false,
      message: "Invalid webhook request",
    };
    recordWebhookObservation(request, payload, responseBody, 400, startedAt);

    return NextResponse.json(responseBody, { status: 400 });
  }
}
