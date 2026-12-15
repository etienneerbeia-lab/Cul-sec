import type { Metadata } from "next";
import TvClient from "@/components/tv/TvClient";
import "./tv.css";

export const metadata: Metadata = {
  title: "Cul-Sec · Écran TV",
};

export default function TvPage() {
  return <TvClient />;
}
