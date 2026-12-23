import {
  Router,
  json,
  type Request,
  type Response,
  type IRouter,
  type ErrorRequestHandler,
} from "express";
import { ReplitConnectors } from "@replit/connectors-sdk";
import { Resend } from "resend";
import { SubmitContactBody, SubmitContactResponse } from "@workspace/api-zod";

const router: IRouter = Router();
const accepted = SubmitContactResponse.parse({ ok: true });
const windowMs = 15 * 60_000;
const attempts = new Map<string, number[]>();

// Per-process sliding window. Expire idle entries as new requests arrive.
function retryAfter(ip: string) {
  const now = Date.now();
  for (const [key, times] of attempts) {
    if (times[times.length - 1] <= now - windowMs) attempts.delete(key);
  }
  const recent = (attempts.get(ip) ?? []).filter(
    (time) => time > now - windowMs,
  );
  if (recent.length >= 5) return Math.ceil((recent[0] + windowMs - now) / 1000);
  attempts.set(ip, [...recent, now]);
  return 0;
}

const parseError: ErrorRequestHandler = (err, _req, res, next) => {
  if (err.status === 413) {
    res.status(413).json({
      error: "Your message is too large. Please shorten it and retry.",
    });
  } else if (err.status === 400 || err.status === 415) {
    res.status(400).json({ error: "Please send a valid JSON request." });
  } else next(err);
};

router.post(
  "/contact",
  json({ limit: "20kb" }),
  parseError,
  async (req: Request, res: Response): Promise<void> => {
    if (!req.is("application/json")) {
      res.status(400).json({ error: "Please send a JSON request." });
      return;
    }
    if (req.body?.website) {
      res.json(accepted);
      return;
    }
    const input = Object.fromEntries(
      Object.entries(req.body ?? {}).map(([key, value]) => [
        key,
        typeof value === "string" ? value.trim() : value,
      ]),
    );
    const result = SubmitContactBody.safeParse(input);
    if (!result.success) {
      const fields: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const field = String(issue.path[0]);
        fields[field] =
          issue.code === "too_big"
            ? `Use at most ${issue.maximum} characters.`
            : field === "email"
              ? "Enter a valid email address."
              : `Enter a valid ${field}.`;
      }
      res
        .status(400)
        .json({ error: "Please check the highlighted fields.", fields });
      return;
    }
    const { name, company, role, email, message } = result.data;
    const fields: Record<string, string> = {};
    for (const [key, value] of Object.entries({ name, company, role })) {
      if (value && /[\r\n\0]/.test(value)) fields[key] = "Use a single line.";
    }
    if (Object.keys(fields).length) {
      res
        .status(400)
        .json({ error: "Please check the highlighted fields.", fields });
      return;
    }
    const wait = retryAfter(req.ip ?? req.socket.remoteAddress ?? "unknown");
    if (wait) {
      res.set("Retry-After", String(wait)).status(429).json({
        error:
          "Too many attempts. Try again in 15 minutes or email us directly.",
      });
      return;
    }
    const key = process.env.RESEND_API_KEY?.trim();
    try {
      const mail = {
        from:
          process.env.CONTACT_FROM_EMAIL?.trim() ||
          (key
            ? "Turtledove Labs Website <onboarding@resend.dev>"
            : "Turtledove Labs Website <website@turtledovelabs.com>"),
        to: process.env.CONTACT_TO_EMAIL?.trim() || "hello@turtledovelabs.com",
        replyTo: email,
        subject: `Website inquiry from ${name}${company ? ` (${company})` : ""}`,
        text: [
          `Name: ${name}`,
          `Company: ${company || "—"}`,
          `Email: ${email}`,
          `Role: ${role || "—"}`,
          `Submitted: ${new Date().toISOString()}`,
          "",
          "Message:",
          message,
        ].join("\n"),
      };
      const signal = AbortSignal.timeout(12000);
      // An explicit key supports standalone deployments. Otherwise use the
      // connected Resend account. Never retry across providers on failure.
      if (key) {
        const { data, error } = await new Resend(key).emails.send(mail, {
          signal,
        });
        if (!error && data?.id) {
          res.json(accepted);
          return;
        }
        req.log.warn(
          { providerCode: error?.name },
          "Resend rejected contact email",
        );
      } else {
        const { replyTo, ...payload } = mail;
        const response = await new ReplitConnectors().proxy(
          "resend",
          "/emails",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...payload, reply_to: replyTo }),
            signal,
          },
        );
        const result = (await response.json()) as { id?: string; name?: string };
        if (response.ok && typeof result?.id === "string" && result.id) {
          res.json(accepted);
          return;
        }
        req.log.warn(
          { providerStatus: response.status, providerCode: result?.name },
          "Resend rejected contact email",
        );
      }
    } catch {
      // Never expose provider details or log visitor data.
    }
    req.log.warn("Contact email delivery could not be confirmed");
    res.status(502).json({
      error:
        "We couldn’t confirm delivery. Please try again or email us directly.",
    });
  },
);

export default router;
