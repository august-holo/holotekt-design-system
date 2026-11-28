import type { Metadata } from "next";
import { Render } from "../render";
import { patternsIndexPage } from "@/lib/pages";

const page = patternsIndexPage();
export const metadata: Metadata = { title: page.title, description: page.description };
export default function Patterns() {
  return <Render page={patternsIndexPage()} />;
}
