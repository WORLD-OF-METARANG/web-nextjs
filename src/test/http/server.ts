/** Real-HTTP harness: spawns `next dev|start` (or targets SEO_HTTP_BASE_URL) and probes with manual redirects (<= 140 LOC). */
import { spawn, type ChildProcess } from "node:child_process";
import http from "node:http";

export type Hop = { status: number; location?: string; xRobots?: string; body: string };

export function request(base: string, path: string, host: string): Promise<Hop> {
  const url = new URL(base);
  return new Promise((resolve, reject) => {
    const req = http.request({ host: url.hostname, port: url.port, path, method: "GET", headers: { Host: host } }, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => resolve({ status: res.statusCode || 0, location: res.headers.location, xRobots: res.headers["x-robots-tag"] as string | undefined, body }));
    });
    req.setTimeout(120_000, () => req.destroy(new Error(`timeout ${path}`)));
    req.on("error", reject);
    req.end();
  });
}

/** Follows redirects hop by hop (never auto-follow) and returns every hop. */
export async function follow(base: string, path: string, host: string, maxHops = 5): Promise<Hop[]> {
  const hops: Hop[] = [];
  let next: string | undefined = path;
  while (next && hops.length <= maxHops) {
    const hop: Hop = await request(base, next, host);
    hops.push(hop);
    next = hop.status >= 300 && hop.status < 400 && hop.location ? new URL(hop.location, `http://${host}`).pathname : undefined;
  }
  return hops;
}

export async function startServer(port = 5301): Promise<{ base: string; stop: () => void }> {
  if (process.env.SEO_HTTP_BASE_URL) return { base: process.env.SEO_HTTP_BASE_URL, stop: () => undefined };
  const mode = process.env.SEO_HTTP_MODE === "start" ? ["start"] : ["dev", "--webpack"];
  const child: ChildProcess = spawn("node_modules/.bin/next", [...mode, "-p", String(port)], {
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", NODE_ENV: mode[0] === "start" ? "production" : "development" },
    stdio: "ignore",
  });
  const base = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + 240_000;
  while (Date.now() < deadline) {
    try {
      if ((await request(base, "/about.html", "metarang.com")).status === 301) break;
    } catch {
      /* server not ready yet */
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  return { base, stop: () => child.kill("SIGTERM") };
}
