import { Home } from "@/components/home";
import { labStructuredData } from "@/lib/seo";

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(labStructuredData).replace(/</g, "\\u003c"),
        }}
      />
      <Home />
    </>
  );
}
