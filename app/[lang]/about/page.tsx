import AboutPage from "@/app/about/page";
import { type LocalizedPageProps } from "@/lib/types";

export default async function LocalizedAboutPage({
  params,
  searchParams,
}: LocalizedPageProps) {
  const { lang } = await params;
  const resolvedSearchParams = await searchParams;

  return (
    <AboutPage 
      params={Promise.resolve({})} 
      searchParams={Promise.resolve({ ...resolvedSearchParams, lang })} 
    />
  );
}
