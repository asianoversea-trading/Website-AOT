import HomePage from "@/app/page";
import { type LocalizedPageProps } from "@/lib/types";

export default async function LocalizedHomePage({
  params,
  searchParams,
}: LocalizedPageProps) {
  const { lang } = await params;
  const resolvedSearchParams = await searchParams;

  return (
    <HomePage 
      params={Promise.resolve({})} 
      searchParams={Promise.resolve({ ...resolvedSearchParams, lang })} 
    />
  );
}
