"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Mail, Menu, X } from "lucide-react";
import s from "./VisualHomeControls.module.css";

type EnquiryButtonProps = {
  label?: string;
  variant?: "dark" | "light";
  plan?: string;
  className?: string;
};

export function EnquiryButton({
  label = "Let's talk",
  variant = "dark",
  plan,
  className,
}: EnquiryButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const [dialogOpen, setDialogOpen] = useState(false);
  const subject = plan ? `BRHT enquiry — ${plan}` : "BRHT business enquiry";
  const body = [
    "Hi Sam,",
    "",
    ...(plan ? [`I'm interested in ${plan}.`, ""] : []),
    "My business: ",
    "Systems we use: ",
    "What we want to improve: ",
    "",
    "Best times to talk: ",
  ].join("\n");
  const enquiryUrl = `mailto:samwillsonbiz@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  useEffect(() => {
    if (!dialogOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [dialogOpen]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={[s.enquiryButton, s[variant], className].filter(Boolean).join(" ")}
        aria-label={plan ? `Let's talk about ${plan}` : undefined}
        aria-haspopup="dialog"
        onClick={() => {
          dialogRef.current?.showModal();
          setDialogOpen(true);
        }}
      >
        {label}
      </button>
      <dialog
        ref={dialogRef}
        className={s.enquiryDialog}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onClose={() => {
          setDialogOpen(false);
          buttonRef.current?.focus({ preventScroll: true });
        }}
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
            <X size={20} aria-hidden="true" />
          </button>
          <span className={s.enquiryEyebrow}>BRHT INTELLIGENCE</span>
          <h2 id={titleId}>Let's connect your business.</h2>
          <p id={descriptionId}>
            Tell us what you use and where the work gets stuck. We’ll help you
            find a useful place to start.
          </p>
          {plan && <p className={s.selectedPlan}>Interested in <strong>{plan}</strong></p>}
          <a href={enquiryUrl} className={s.emailAction}>
            <Mail size={18} aria-hidden="true" />
            Start an email enquiry
          </a>
          <a href="mailto:samwillsonbiz@gmail.com" className={s.email}>
            samwillsonbiz@gmail.com
          </a>
          <small className={s.emailNote}>Opens your email app. You can review your message before sending.</small>
        </div>
      </dialog>
    </>
  );
}

const navigationLinks = [
  ["The work", "#work"],
  ["How it works", "#system"],
  ["What we do", "#capabilities"],
  ["Pricing", "#pricing"],
] as const;

export function VisualMobileNav() {
  const [open, setOpen] = useState(false);
  const navId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open) return;
    firstLinkRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || document.querySelector("dialog[open]")) return;
      setOpen(false);
      buttonRef.current?.focus();
    }

    function onPointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target) &&
        !document.querySelector("dialog[open]")
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={s.mobileNavigation}>
      <button
        ref={buttonRef}
        type="button"
        className={s.mobileMenuButton}
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        aria-controls={navId}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={23} aria-hidden="true" /> : <Menu size={23} aria-hidden="true" />}
      </button>
      <nav
        id={navId}
        className={s.mobileSheet}
        aria-label="Mobile navigation"
        hidden={!open}
      >
        {navigationLinks.map(([title, href], index) => (
          <a
            ref={index === 0 ? firstLinkRef : undefined}
            key={href}
            href={href}
            onClick={() => setOpen(false)}
          >
            {title}
          </a>
        ))}
        <EnquiryButton label="Let's talk" />
      </nav>
    </div>
  );
}
