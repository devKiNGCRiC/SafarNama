// Feature switches for the client.
//
// NOT FINISHED, commented out: tour booking and payment. To bring them back, uncomment every block
// marked "NOT FINISHED" in this file, App.jsx, TourDetail.jsx and Server/index.js, then set
// VITE_ENABLE_BOOKING=true here and ENABLE_BOOKING=true on the server.
// export const BOOKING_ENABLED = import.meta.env.VITE_ENABLE_BOOKING === "true";

// Sections that exist in the code but are not finished yet stay hidden (menus, footer and
// their addresses) until they are switched on. They are switched on one by one as each is
// completed. Events, Eco-Guides, the Gallery and the Forum are finished, so they are on unless their flag is "false".
export const EVENTS_ENABLED = import.meta.env.VITE_ENABLE_EVENTS !== "false";
export const ECO_GUIDES_ENABLED = import.meta.env.VITE_ENABLE_ECO_GUIDES !== "false";
export const GALLERY_ENABLED = import.meta.env.VITE_ENABLE_GALLERY !== "false";
export const FORUM_ENABLED = import.meta.env.VITE_ENABLE_FORUM !== "false";
