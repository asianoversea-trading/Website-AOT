import ContactPage from "@/app/contact/page";
import { type LocalizedPageProps } from "@/lib/types";

export default async function LocalizedContactPage({
  params,
  searchParams,
}: LocalizedPageProps) {
  const { lang } = await params;
  const resolvedSearchParams = await searchParams;

  return (
    <ContactPage 
      params={Promise.resolve({})} 
      searchParams={Promise.resolve({ ...resolvedSearchParams, lang })} 
    />
  );
}
