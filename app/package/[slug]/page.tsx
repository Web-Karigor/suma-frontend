import { notFound, permanentRedirect } from "next/navigation";
import { fetchPackageBySlug, isHajjUmrahType } from "@/helpers/packages";

type Props = {
  params: Promise<{ slug: string }>;
};

// Sitemap URL: the detail route depends on the package type.
export default async function PackageRedirectPage({ params }: Props) {
  const { slug } = await params;
  const item = await fetchPackageBySlug(slug);
  if (!item) notFound();

  const path = isHajjUmrahType(item.hajjUmrahType, item.packageType?.slug)
    ? "/hajj-umrah-details"
    : "/corporate-tour";
  permanentRedirect(`${path}?package=${encodeURIComponent(item.slug)}`);
}
