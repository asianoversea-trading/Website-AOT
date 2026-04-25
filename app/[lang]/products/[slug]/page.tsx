import ProductDetailPage, { generateMetadata as generateProductMetadata } from "@/app/products/[slug]/page";
import { type Locale } from "@/lib/locale";

type LocalizedProductDetailPageProps = {
  params: Promise<{ lang: Locale; slug: string }>;
};

export async function generateMetadata({ params }: LocalizedProductDetailPageProps) {
  const { lang, slug } = await params;
  return generateProductMetadata({
    params: Promise.resolve({ slug }),
    searchParams: Promise.resolve({ lang }),
  });
}

export default async function LocalizedProductDetailPage({
  params,
}: LocalizedProductDetailPageProps) {
  const { lang, slug } = await params;

  return (
    <ProductDetailPage
      params={Promise.resolve({ slug })}
      searchParams={Promise.resolve({ lang })}
    />
  );
}
