"use client";
import { Play } from "lucide-react";
import styles from "./End.module.css";
export default function ListenButton() {
  return <a className={styles.primary} href="#end-player" onClick={()=>window.dispatchEvent(new Event("end:listen"))}><Play size={17} fill="currentColor"/> Listen now</a>;
}
