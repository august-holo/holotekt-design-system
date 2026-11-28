import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Render } from "../../render";
import { PATTERNS, patternPage, type PatternSlug } from "@/lib/pages";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => PATTERNS.map((slug) => ({ slug }));

const isPattern = (s: string): s is PatternSlug => (PATTERNS as readonly string[]).includes(s);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!isPattern(slug)) return {};
  const page = patternPage(slug);
  return { title: page.title, description: page.description };
}

export default async function PatternPage({ params }: Props) {
  const { slug } = await params;
  if (!isPattern(slug)) notFound();
  return <Render page={patternPage(slug)} />;
}
