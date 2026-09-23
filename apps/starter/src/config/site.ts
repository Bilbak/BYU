/**
 * ============================================================================
 *  INFORMATIONS DU SITE CLIENT — contenu séparé du code
 * ============================================================================
 *  Coordonnées, identité, SEO par défaut, réseaux sociaux, navigation et
 *  données structurées LocalBusiness. Modifier ici = pas besoin de toucher au code.
 * ============================================================================
 */

export const site = {
  /** Nom commercial affiché (marque du client). */
  name: 'Exemple Client',
  /** Baseline courte (utilisée en fallback SEO). */
  tagline: 'Votre partenaire de confiance',
  /** Description par défaut pour le SEO (150-160 caractères idéalement). */
  description:
    'Exemple Client accompagne les particuliers et les professionnels avec un service de qualité, réactif et de proximité.',
  /** Langue du site (attribut <html lang>). */
  locale: 'fr',
  /** URL canonique — lue depuis PUBLIC_SITE_URL, sinon cette valeur. */
  url: import.meta.env.PUBLIC_SITE_URL ?? 'https://www.exemple-client.fr',

  /** Coordonnées de contact / établissement. */
  contact: {
    email: 'contact@exemple-client.fr',
    phone: '+33 1 23 45 67 89',
    address: {
      street: '1 rue de l’Exemple',
      postalCode: '75000',
      city: 'Paris',
      country: 'FR',
    },
    /** Horaires au format schema.org (LocalBusiness). */
    openingHours: ['Mo-Fr 09:00-18:00'],
  },

  /** Réseaux sociaux (laisser vide pour masquer). */
  social: {
    linkedin: '',
    facebook: '',
    instagram: '',
  },

  /** Navigation principale. */
  nav: [
    { label: 'Accueil', href: '/' },
    { label: 'Services', href: '/services' },
    { label: 'À propos', href: '/a-propos' },
    { label: 'Contact', href: '/contact' },
  ],

  /** Liens légaux (footer). */
  legalNav: [
    { label: 'Mentions légales', href: '/mentions-legales' },
    { label: 'Confidentialité', href: '/confidentialite' },
  ],

  /** Type schema.org de l'activité (ex. LocalBusiness, ProfessionalService, HomeAndConstructionBusiness). */
  businessType: 'LocalBusiness',
} as const;

export type Site = typeof site;

/** Construit l'objet JSON-LD LocalBusiness pour le référencement local. */
export function localBusinessJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': site.businessType,
    name: site.name,
    description: site.description,
    url: site.url,
    email: site.contact.email,
    telephone: site.contact.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.contact.address.street,
      postalCode: site.contact.address.postalCode,
      addressLocality: site.contact.address.city,
      addressCountry: site.contact.address.country,
    },
    openingHours: site.contact.openingHours,
  };
}
