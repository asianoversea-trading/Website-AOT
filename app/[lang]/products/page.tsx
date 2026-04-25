import ProductsPage from "@/app/products/page";
import { type Locale } from "@/lib/locale";

type LocalizedPageProps = {
  params: Promise<{ lang: Locale }>;
};

export default async function LocalizedProductsPage({
  params,
}: LocalizedPageProps) {
  const { lang } = await params;

  return <ProductsPage params={Promise.resolve({})} searchParams={Promise.resolve({ lang })} />;
}
