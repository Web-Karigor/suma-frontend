export type SettingsApiResponse = {
  site_name: string;
  timezone: string;
  logo_light: string;
  logo_dark: string;
  favicon: string;
  login_page_image: string;
  contact_page_image: string;
  phone: string;
  whatsapp?: string;
  email: string;
  address: string;
  address_map_url: string;
  facebook: string;
  twitter: string;
  instagram: string;
  linkedin: string;
  youtube: string;
  tiktok: string;
  pinterest: string;
  hotline: string;
  footer_text: string;
  footer_images?: FooterImageGroupApiItem[];
  certificate_of_registration?: string | null;
  meta_title: string;
  meta_description: string;
  meta_keywords: string;
  meta_image: string;
  meta_pixel_id?: string | null;
  google_analytics_code?: string | null;
  google_tag_manager_id?: string | null;
  success: boolean;
};

export type FooterImageGroupApiItem = {
  title?: string | null;
  images?: Array<string | null> | null;
};

export type FooterImageGroup = {
  title: string;
  images: string[];
};

export type SettingsSocialLink = {
  name: string;
  href: string;
  key: "facebook" | "instagram" | "youtube" | "tiktok" | "twitter" | "linkedin" | "pinterest";
};

export type SiteSettings = {
  siteName: string;
  logoLight: string;
  logoDark: string;
  favicon: string | null;
  contactPageImage: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  addressMapUrl: string | null;
  hotline: string;
  footerText: string;
  certificateOfRegistration: string;
  footerImages: FooterImageGroup[];
  supportTitle: string;
  socials: SettingsSocialLink[];
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string | null;
  metaImage: string | null;
  metaPixelId: string | null;
  googleAnalyticsId: string | null;
  googleTagManagerId: string | null;
};
