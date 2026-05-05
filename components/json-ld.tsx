import React from 'react';

type JsonLdProps = {
  data: Record<string, unknown> | Record<string, unknown>[];
};

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

/**
 * Common Asian Overseas Trading Organization Schema
 */
export function getOrganizationSchema(baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Asian Overseas Trading",
    "alternateName": "AOT Fruit",
    "url": baseUrl,
    "logo": `${baseUrl}/images/admin-avatar.jpg`,
    "description": "Premium Thai fruit exporter specializing in durian, coconut, and tropical fruits for the Chinese market.",
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": ["+66-85-289-2451", "+66-97-296-9959"],
      "email": "contact@asianoversea-trading.com",
      "contactType": "customer service",
      "availableLanguage": ["Thai", "English", "Chinese"]
    },
    "sameAs": [
      "https://www.facebook.com/aotfruit",
      "https://www.linkedin.com/company/asian-overseas-trading"
    ]
  };
}

/**
 * Local Business Schema (Exporter)
 */
export function getLocalBusinessSchema(baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WholesaleStore",
    "name": "Asian Overseas Trading",
    "image": `${baseUrl}/images/hero-home.jpg`,
    "@id": `${baseUrl}/#organization`,
    "url": baseUrl,
    "telephone": ["+66-85-289-2451", "+66-97-296-9959"],
    "email": "contact@asianoversea-trading.com",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "xxx",
      "addressLocality": "Bangkok",
      "addressRegion": "Bangkok",
      "postalCode": "10xxx",
      "addressCountry": "TH"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 13.7563,
      "longitude": 100.5018
    },
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday"
      ],
      "opens": "09:00",
      "closes": "18:00"
    }
  };
}
