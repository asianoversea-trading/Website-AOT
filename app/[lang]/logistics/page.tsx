import LogisticsPage from "@/app/logistics/page";
import { type LocalizedPageProps } from "@/lib/types";

export default async function LocalizedLogisticsPage({
  params,
  searchParams,
}: LocalizedPageProps) {
  const { lang } = await params;
  const resolvedSearchParams = await searchParams;

  return (
    <LogisticsPage 
      params={Promise.resolve({})} 
      searchParams={Promise.resolve({ ...resolvedSearchParams, lang })} 
    />
  );
}
