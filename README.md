# Suma BD Travel Management — Website Overview

## Project overview

Suma BD is a responsive travel and tourism website that presents the company’s travel services, packages, hotel options, offers, visa support, and travel information. Visitors can explore service details, search across key content types, filter hotel and package listings, and submit a quote request to the Suma BD team.

The website is built with Next.js and React. It uses a connected backend API for much of its business content, so items such as company settings, service information, hotel/package listings, offers, destinations, and news can be supplied by the backend rather than being fixed in each page.

## Main visitor features

### Homepage

- Hero content and promotional offers.
- Featured travel packages, airlines, destinations, and hotels.
- App and company value proposition sections.
- Content sections that can be populated through the backend.

### Travel services

- Holiday packages with package details, itinerary, accommodation, sightseeing, services, gallery, and cancellation information.
- Hajj and Umrah information and package details.
- Visa assistance, with country selection and country-specific visa information and requirements.
- Medical tourism information, including destinations, hospitals, treatments, services, process, accommodation, and contact sections.
- Corporate travel and tour information, including itinerary, accommodation, activities, services, and booking enquiry entry points.

### Hotels

- Hotel listing and individual hotel detail pages.
- Search, pagination, amenity and star rating filters, price filters, and sorting options.
- Hotel highlights, gallery, overview, and related hotel suggestions.

### Offers and news

- Offer listing and offer detail pages with highlights, offer information, related offers, and booking/quote calls to action.
- News and travel articles with an article detail page, related articles, and page navigation.

### Search and contact

- Site search returns matching hotels, packages, offers, and news articles, with links to the relevant detail pages.
- Contact and “Get a Quote” forms collect visitor enquiry details and submit quote requests to the connected quotations API.
- The enquiry form includes required field checks, a preferred-date picker, a simple verification challenge, and success/error feedback.
- Contact information, office details, hotline, social links, and footer content can be loaded from backend settings.

## Key application logic

- **API integration:** `lib/apiFetch.ts` provides a shared API request helper. It reads the backend base URL from `NEXT_PUBLIC_BASE_URL`, handles JSON and multipart requests, attaches a stored bearer token when available, and reports common HTTP errors including rate limiting.
- **Data fetching and caching:** TanStack React Query hooks in `hooks/queries/` load and cache settings, services, packages, hotels, offers, destinations, airlines, news/search data, and other page content.
- **Content mapping:** `helpers/` and `types/` transform and describe backend responses for use in page components.
- **Listing behavior:** Hotel filters and sorting are applied to the loaded hotel results; listing pages use URL query parameters for search and pagination where applicable. Package listings also support filtering and price sorting.
- **Navigation:** Next.js App Router provides the site routes and slug-based detail pages. Some legacy entry routes redirect visitors to the corresponding service or package page.
- **Responsive interface:** Shared header, footer, layout, reusable UI controls, loading placeholders, and mobile navigation provide a consistent experience across screen sizes.
- **Search metadata:** Site and page metadata can use backend settings and page-level SEO fields, including title, description, keywords, and images.

## Implemented functionalities and logic

This section describes what happens when a visitor uses the main interactive parts of the website.

### Header, navigation, and quote request

- The header navigation links visitors to the main travel and company sections. On mobile, the navigation opens as a drawer and closes after a link is selected.
- The header search field trims the entered text and opens `/search?query=...` with the query URL-encoded. Empty searches are ignored.
- **Get a Quote** opens the enquiry form in a modal. The modal can be closed using its close button, by clicking the backdrop, or by pressing Escape. Page scrolling is locked while it is open.
- The quote form gathers the visitor’s contact details, selected package/service, traveler count, preferred date, and message. It checks the locally generated verification code and validates the traveler count before submitting a `POST` request to the quotations API. During submission it shows progress and then success or error feedback.

### Search results

- The search page reads the query from the URL and requests matching hotels, packages, offers, and news articles from the backend.
- Results are checked for the fields needed to display and link each item, then mapped to the matching hotel, package, offer, or news detail route.
- Loading, API error, and no-result states have separate UI feedback. React Query caches a search result for five minutes.

### Hotel listing and details

- The hotel listing reads the requested page and search phrase from URL query parameters and loads the matching hotel page from the API.
- Visitors can filter by star rating, refundable status, price bands, a custom price range, and amenities. Selected filter types combine to narrow the results; multiple selected amenities must all match a hotel.
- Sorting supports newest, oldest, lowest price, and highest price. Reset clears the active filters.
- Hotel detail pages are loaded by slug and show the hotel’s overview, images, amenities/highlights, and similar hotel suggestions. An unavailable hotel is routed to the not-found page.

### Package listing and package content

- A package listing first loads the service identified by the route slug, then uses its ID to request the related packages.
- Visitors can filter packages by package type, number of nights, start date, end date, and price range. Hajj or Umrah category routes further limit the package type.
- Package sorting includes lowest price first. Available filter choices are derived from the loaded package data, and the mobile filter drawer closes when the viewport switches to desktop width.
- Package content components present the available itinerary, accommodation, sightseeing, included/excluded/additional services, gallery, and cancellation details.

### Visa assistance

- Country options and visa service content come from the backend. The first country is selected by default.
- Choosing a country and requesting its details loads that country’s visa application information and requirements. If the API has no matching record, the page shows a no-data message.
- The old `/visa-application` route redirects to `/visa-assistance`.

### Offers, news, and service pages

- Offer cards open slug-based offer details. Offer pages show the available offer content, highlights, related offers, and quote/booking calls to action; unknown slugs show a not-found page.
- The news page loads articles by page number. The first page can show a hero slider, followed by a news grid; previous/next controls appear when more pages are available. Article pages include related stories.
- Medical, Hajj/Umrah, corporate tour, and CMS/service pages use reusable section components and display the service content returned by the backend. Their sections cover the content available for each service, such as destinations, hospitals/treatments, itineraries, accommodation, activities, and contact actions.

### Shared backend and page behavior

- React Query hooks centralize backend requests and caching for settings, service content, hotels, packages, offers, news, destinations, airlines, offices, and other site data.
- The shared API helper sends JSON or multipart requests, adds a bearer token when one is present in browser storage, and converts unsuccessful responses into readable errors. A `401` response clears the stored user/token; a `429` response includes retry timing when provided by the API.
- Backend settings drive shared site information such as the site title/SEO values, hotline, email, social links, footer text, and office details. Fallback settings are used by components that define defaults when settings are unavailable.
- Loading placeholders, empty states, and not-found handling are included where the page flows require them.

## Technology

- Next.js 16 (App Router)
- React 19 and TypeScript
- Tailwind CSS 4
- TanStack React Query
- Swiper for sliders and carousels
- Lucide React icons
