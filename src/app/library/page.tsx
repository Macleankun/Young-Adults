import type { Metadata } from "next";
import { EgwLibraryClient } from "@/components/EgwLibraryClient";

export const metadata: Metadata = {
  title: "Ellen G. White Library",
  description:
    "Read Steps to Christ, The Acts of the Apostles, The Adventist Home, and The Great Controversy directly in our reader or download PDFs, plus explore 14 more classics from the Ellen G. White Estate.",
};

export default function LibraryPage() {
  return <EgwLibraryClient />;
}
