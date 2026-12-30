"use client";

import Script from "next/script";
import { useSettingsQuery } from "@/hooks/queries/useSettingsQuery";
import { whatsappHref } from "@/helpers/settings";

type WatiChannel = { type: string; phoneNumber?: string; deepLink?: string };
type WatiWidget = HTMLElement & {
  config: { bottomSpacing?: number; channels: WatiChannel[] };
};
type WatiWindow = Window & {
  Wati?: { initWidget: (options: Record<string, string>) => Promise<void> };
};

// Design is managed in WATI; the number comes from the settings API.
export function WhatsAppButton() {
  const { data: settings, isPending } = useSettingsQuery();
  if (isPending) return null;

  const initWidget = async () => {
    await (window as WatiWindow).Wati?.initWidget({
      publicId: "gw_xjh5ep",
      apiHost: "https://widget-api.wati.io",
      deploySource: "manual",
      deployId: "e1860f9b-e4be-4ee5-8c74-0d86202ad811",
    });

    const phoneNumber = whatsappHref(settings?.whatsapp ?? "").replace(/\D/g, "");
    const widget = document.querySelector<WatiWidget>("wati-growth-widget");
    if (!widget) return;

    // WATI prefers deepLink over phoneNumber, so clear it to use our number.
    widget.config = {
      ...widget.config,
      // Centers the 52px launcher on the BackToTop button.
      bottomSpacing: window.matchMedia("(min-width: 48rem)").matches ? 38 : 28,
      channels: widget.config.channels.map((channel) =>
        phoneNumber && channel.type === "whatsapp"
          ? { ...channel, phoneNumber, deepLink: undefined }
          : channel,
      ),
    };
  };

  return (
    <Script
      id="wati-growth-widget"
      src="https://widget.wati.io/growth-widget.js"
      onLoad={initWidget}
    />
  );
}
