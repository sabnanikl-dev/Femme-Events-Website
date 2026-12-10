import { motion } from "motion/react";
import SafeText from "./SafeText";
import {
  BOOKS_CLOSED_BODY,
  BOOKS_CLOSED_HEADLINE,
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
} from "../lib/bookings";

/**
 * Compact version of the notice for secondary pages (About, What Happens Next,
 * Journal posts), shown where those pages used to invite an inquiry.
 */
export function BooksClosedCallout() {
  return (
    <div data-testid="books-closed-callout">
      <h2 className="text-3xl text-femme-dark font-balgin">
        <SafeText text={BOOKS_CLOSED_HEADLINE} />
      </h2>
      <p className="mt-2 max-w-2xl text-femme-dark/60 font-system">{BOOKS_CLOSED_BODY}</p>
    </div>
  );
}

/**
 * Shown in place of the booking inquiry form while books are closed (#164).
 * It keeps the `#inquiry` / `#inquiry-form` ids, so every existing link to
 * `/#inquiry-form`, including saved `/?service=<slug>#inquiry-form` package
 * links, still lands here.
 */
export default function BooksClosedNotice() {
  return (
    <section
      id="inquiry"
      data-testid="books-closed-notice"
      className="bg-femme-lavender px-6 py-20 md:px-16 md:py-28 lg:px-24"
    >
      <motion.div
        id="inquiry-form"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="mx-auto flex max-w-3xl scroll-mt-8 flex-col items-center gap-6 rounded-3xl bg-femme-cream/80 px-6 py-14 text-center shadow-[0_22px_55px_rgba(36,15,21,0.12)] md:px-16 md:py-20"
      >
        <div className="h-1 w-24 bg-femme-orange" aria-hidden="true" />
        <h2 className="text-5xl italic leading-[0.95] text-femme-dark md:text-7xl">
          <SafeText text={BOOKS_CLOSED_HEADLINE} />
        </h2>
        <p className="max-w-xl text-lg leading-relaxed text-femme-dark/70 font-system md:text-xl">
          {BOOKS_CLOSED_BODY}
        </p>

        <div className="mt-4 flex flex-col items-center gap-2 border-t border-femme-plum/15 pt-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-femme-dark/50 font-system">
            Already planning with us?
          </p>
          <div className="flex flex-col items-center gap-1 text-base text-femme-dark/80 font-system sm:flex-row sm:gap-4">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="transition-colors duration-200 hover:text-femme-plum"
            >
              {CONTACT_EMAIL}
            </a>
            <span className="hidden text-femme-dark/30 sm:inline" aria-hidden="true">
              ·
            </span>
            <a
              href={CONTACT_PHONE_HREF}
              className="transition-colors duration-200 hover:text-femme-plum"
            >
              {CONTACT_PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
