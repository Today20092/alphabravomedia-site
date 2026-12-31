// The only code that runs on the server: it emails a request from the quote form to us.
// Every other address is a finished file from dist/.
import { siteConfig } from "./site-config";

type Address = { email: string; name: string };
export type Env = {
  ASSETS: { fetch(request: Request): Promise<Response> };
  /** Can send only from `sender` to our own inbox: see wrangler.jsonc. */
  EMAIL: {
    send(letter: {
      from: Address;
      to: string;
      replyTo: Address;
      subject: string;
      text: string;
    }): Promise<unknown>;
  };
  QUOTE_LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> };
};

// The hub's address name. Never set up Email Sending on alphabravomedia.co itself: Fastmail uses it.
const sender = { email: "website@hub.alphabravomedia.co", name: "Alpha Bravo Media website" };
const limits = { name: 100, email: 254, subject: 150, message: 6000 };
type Field = keyof typeof limits;

function read(body: string) {
  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;
  const given = data as Record<string, unknown>;
  const text = (name: string) => (typeof given[name] === "string" ? given[name].trim() : "");
  // Line breaks stay out of everything that becomes an email header.
  const line = (name: Field) => text(name).replace(/\s+/g, " ");
  const quote = {
    name: line("name"),
    email: line("email"),
    subject: line("subject"),
    message: text("message"),
  };
  const fits = (Object.keys(limits) as Field[]).every(
    (field) => quote[field] !== "" && quote[field].length <= limits[field],
  );
  if (!fits || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(quote.email)) return null;
  // People never see this field, so only a spam program fills it in.
  return { ...quote, spam: text("website") !== "" };
}

async function quote(request: Request, env: Env): Promise<number> {
  if (request.method !== "POST") return 405;
  if (request.headers.get("origin") !== new URL(request.url).origin) return 403;
  if (Number(request.headers.get("content-length") ?? Infinity) > 20_000) return 413;
  const key = request.headers.get("cf-connecting-ip") ?? "unknown";
  if (!(await env.QUOTE_LIMIT.limit({ key })).success) return 429;
  const asked = read(await request.text());
  if (!asked) return 400;
  if (asked.spam) return 204;
  try {
    await env.EMAIL.send({
      from: sender,
      to: siteConfig.email,
      replyTo: { email: asked.email, name: asked.name },
      subject: `${asked.subject} (${asked.name})`,
      text: asked.message,
    });
    return 204;
  } catch (error) {
    // The message can hold an email address, so only the code goes to the log.
    const code = error instanceof Error && "code" in error ? String(error.code) : "unknown";
    console.error(JSON.stringify({ event: "quote_email_failed", code }));
    return 502;
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (new URL(request.url).pathname !== "/api/quote") return env.ASSETS.fetch(request);
    return new Response(null, { status: await quote(request, env) });
  },
};
