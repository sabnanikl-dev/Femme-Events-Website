import { motion } from "motion/react";
import { trackEvent } from "../lib/analytics";
import SafeText from "./SafeText";
import { BOOKS_CLOSED_HEADLINE, bookingsOpen } from "../lib/bookings";

export default function Hero() {
  return (
    <section className="relative h-screen w-full flex flex-col items-center justify-center overflow-hidden grain-bg">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img
          src="/hero-background.svg"
          alt="Femme Events hero background"
          fetchPriority="high"
          decoding="async"
          className="w-full h-full object-cover object-center"
        />
        {/* Stronger bottom gradient so info bar is always legible */}
        <div className="absolute inset-0 bg-gradient-to-b from-femme-plum/30 via-transparent to-femme-dark/75" />
      </div>

      {/* Main Title */}
      <div className="relative z-10 text-center px-4 flex flex-col items-center gap-5">
        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="text-[14vw] leading-[0.85] text-white uppercase drop-shadow-2xl"
        >
          Femme Events
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
          className="text-white/90 text-lg md:text-xl uppercase tracking-[0.3em] drop-shadow-md"
          style={{ fontFamily: "Balgin, serif" }}
        >
          <SafeText text="Atlanta Wedding Partial Planning & Design" />
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.7, ease: "easeOut" }}
          className="mt-14"
        >
          {bookingsOpen ? (
            <motion.a
              href="#inquiry-form"
              onClick={() => trackEvent("cta_inquiry_click", { location: "hero" })}
              whileHover={{ scale: 1.05, backgroundColor: "var(--color-femme-deep)", boxShadow: "0 8px 28px rgba(131,22,84,0.5)" }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="inline-block bg-femme-plum text-white px-10 py-4 rounded-full font-bold text-sm uppercase tracking-widest shadow-lg font-system"
            >
              Let's Chat
            </motion.a>
          ) : (
            // Issue #164: seen on desktop and mobile without opening a menu or
            // scrolling to the inquiry section. Informational, not a link.
            <p
              data-testid="books-closed-banner"
              className="inline-block rounded-2xl border border-white/40 bg-femme-cream/90 px-6 py-3.5 text-2xl font-bold italic leading-snug text-femme-plum shadow-lg backdrop-blur-sm font-display md:rounded-full md:px-10 md:py-4 md:text-3xl"
            >
              {BOOKS_CLOSED_HEADLINE}
            </p>
          )}
        </motion.div>
      </div>

      {/* Bottom Info Bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.6 }}
        className="absolute bottom-6 md:bottom-10 left-0 right-0 z-10 px-6 md:px-16 grid grid-cols-2 md:flex md:justify-between md:items-end text-white gap-x-4 gap-y-5 md:gap-6"
      >
        <div className="flex flex-col gap-1.5 md:gap-2">
          <span className="text-[10px] md:text-xs uppercase tracking-widest opacity-75">Location</span>
          <span className="text-base md:text-xl font-medium drop-shadow-md">Atlanta, GA</span>
        </div>
        <div className="flex min-w-0 flex-col gap-1.5 text-right md:gap-2 md:text-center">
          <span className="text-[10px] md:text-xs uppercase tracking-widest opacity-75">Email</span>
          <span className="whitespace-nowrap text-[13px] font-medium drop-shadow-md md:text-xl font-system">
            Amanda@FemmeEvents.com
          </span>
        </div>
        <div className="flex flex-col gap-1.5 md:gap-2 md:text-center">
          <span className="text-[10px] md:text-xs uppercase tracking-widest opacity-75">Instagram</span>
          <a
            href="https://www.instagram.com/_femmeevents/?hl=en"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("instagram_click", { location: "hero" })}
            className="text-base md:text-xl font-medium drop-shadow-md hover:opacity-70 transition-opacity duration-200 font-system"
          >
            @_femmeevents
          </a>
        </div>
        <div className="flex flex-col gap-1.5 md:gap-2 text-right">
          <span className="text-[10px] md:text-xs uppercase tracking-widest opacity-75">Phone</span>
          <span className="text-base md:text-xl font-medium drop-shadow-md font-system">(678) 644-5257</span>
        </div>
      </motion.div>
    </section>
  );
}
