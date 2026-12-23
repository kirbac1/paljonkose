import { it, expect, vi } from "vitest";
import { lahetin, postiValmis, vahvistusviesti } from "../digest/mail.mjs";

const env = { SMTP_HOST: "smtp-relay.brevo.com", SMTP_PASS: "xkeysib-test",
  MAIL_FROM: "Päivän rahat <news@example.org>", CONTACT_EMAIL: "contact@example.org" };

it("uses the Brevo API for confirmation and preserves unsubscribe headers", async () => {
  const request = vi.fn(async () => Response.json({ messageId: "test" }, { status: 201 }));
  const send = await lahetin(env, request);
  const msg = vahvistusviesti("https://example.org", "token");
  await send({ to: "a@example.org", ...msg });
  const [url, options] = request.mock.calls[0];
  expect(url).toBe("https://api.brevo.com/v3/smtp/email");
  expect(options.headers["api-key"]).toBe(env.SMTP_PASS);
  expect(JSON.parse(options.body)).toEqual({ sender: { name: "Päivän rahat", email: "news@example.org" },
    to: [{ email: "a@example.org" }], subject: msg.subject, textContent: msg.text, htmlContent: msg.html });
  const headers = { "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" };
  await send({ to: "a@example.org", ...msg, headers });
  expect(JSON.parse(request.mock.calls[1][1].body).headers).toEqual(headers);
  await send.tarkista();
  expect(JSON.parse(request.mock.calls[2][1].body).headers).toEqual({ "X-Sib-Sandbox": "drop" });
});

it("propagates provider errors without logging the response body", async () => {
  const config = { ...env, SMTP_HOST: undefined, BREVO_API_KEY: "test" };
  expect(postiValmis(config)).toBe(true);
  const send = await lahetin(config, async () => new Response("private", { status: 401 }));
  await expect(send.tarkista()).rejects.toThrow(/^Brevo HTTP 401$/);
});
