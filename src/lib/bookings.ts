/**
 * Booking availability (issue #164).
 *
 * Femme Events is not taking new bookings right now. While books are closed,
 * the inquiry form is replaced by a short notice, the homepage shows the same
 * headline near the top, and every "book / inquire" call to action across the
 * site is removed or relabelled. General contact details stay up for existing
 * clients.
 *
 * To reopen bookings later, change `BOOKINGS_OPEN` below to `true` in a PR.
 * That single literal restores the inquiry form and every booking CTA exactly
 * as they were; nothing was deleted.
 */

import { FIXTURE_ALLOWED_HOSTS, FIXTURE_MODE_NAME, FIXTURE_OPT_IN_TOKEN } from "./measurement/activation.ts";

/** Flip to `true` to reopen bookings. */
export const BOOKINGS_OPEN: boolean = false;

/**
 * The local, inert measurement fixture build (issue #161) drives the real
 * inquiry form and booking CTAs in its browser tests, so it keeps them on. This
 * needs the same three conditions as the measurement fixture itself (the
 * `measurement-fixture` Vite mode, the opt-in token and a loopback host), none
 * of which a production or preview deployment can produce, so it can never
 * reopen bookings on the live site.
 */
function isLocalMeasurementFixture(): boolean {
  const env = import.meta.env as { MODE?: string; VITE_MEASUREMENT_FIXTURE?: string } | undefined;
  if (!env) return false;
  if (env.MODE !== FIXTURE_MODE_NAME || env.VITE_MEASUREMENT_FIXTURE !== FIXTURE_OPT_IN_TOKEN) return false;
  const hostname = (globalThis as { location?: { hostname?: string } }).location?.hostname ?? "";
  return FIXTURE_ALLOWED_HOSTS.includes(hostname);
}

/** Whether the site currently invites new booking inquiries. */
export const bookingsOpen: boolean = BOOKINGS_OPEN || isLocalMeasurementFixture();

/** Approved copy (issue #164). Keep in sync with the issue if it changes. */
export const BOOKS_CLOSED_HEADLINE = "Our books are closed for now.";
export const BOOKS_CLOSED_BODY =
  "Thank you for thinking of Femme Events for your celebration. We’re not accepting new bookings at this time.";

/** General contact details, kept available for existing clients. */
export const CONTACT_EMAIL = "amanda@femmeevents.com";
export const CONTACT_PHONE_DISPLAY = "(678) 644-5257";
export const CONTACT_PHONE_HREF = "tel:6786445257";
