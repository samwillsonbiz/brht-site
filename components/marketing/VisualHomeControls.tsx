"use client";

import { useId, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import s from "./VisualHomePage.module.css";

export function EnquiryButton({ label = "Book an operations audit" }: { label?: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        className={s.enquiryButton}
        onClick={() => dialogRef.current?.showModal()}
      >
        {label} <ArrowUpRight size={17} aria-hidden="true" />
      </button>
      <dialog
        ref={dialogRef}
        className={s.enquiryDialog}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        <div className={s.enquiryInner}>
          <button
            type="button"
            className={s.enquiryClose}
            aria-label="Close enquiry"
            onClick={() => dialogRef.current?.close()}
          >
            <X size={19} />
          </button>
          <span>LET'S MAP THE OPPORTUNITY</span>
          <h2 id={titleId}>Where does your business lose visibility?</h2>
          <p>
            Tell us about your systems, reporting, and the work you want to
            take off your team's plate. We'll arrange an operations audit.
          </p>
          <a
            href="mailto:samwillsonbiz@gmail.com?subject=BRHT%20operations%20audit&body=Hi%20Sam%2C%0A%0AMy%20business%3A%20%0ASystems%20we%20use%3A%20%0AWhat%20we%20want%20to%20improve%3A%20%0A%0ABest%20times%20to%20talk%3A%20"
          >
            Open email enquiry <ArrowUpRight size={17} aria-hidden="true" />
          </a>
          <a href="mailto:samwillsonbiz@gmail.com" className={s.email}>
            samwillsonbiz@gmail.com
          </a>
          <small>Opens your email app. Nothing is submitted on this page.</small>
        </div>
      </dialog>
    </>
  );
}

export function VisualMobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={s.mobileMenuButton}
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        aria-controls="visual-home-nav"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={23} /> : <Menu size={23} />}
      </button>
      {open && (
        <nav
          id="visual-home-nav"
          className={s.mobileSheet}
          aria-label="Mobile navigation"
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
          }}
        >
          {[
            ["The work", "#work"],
            ["The system", "#system"],
            ["What we do", "#capabilities"],
            ["Pricing", "#pricing"],
          ].map(([title, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {title} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          ))}
          <EnquiryButton label="Let's talk" />
        </nav>
      )}
    </>
  );
}
