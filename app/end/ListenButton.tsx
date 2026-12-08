"use client";
import { Play } from "lucide-react";
import styles from "./End.module.css";
export default function ListenButton() {
  return <a className={styles.primary} href="#end-player" onClick={event=>{if(!window.dispatchEvent(new Event("end:listen",{cancelable:true})))event.preventDefault();}}><Play size={17} fill="currentColor"/> Listen now</a>;
}
