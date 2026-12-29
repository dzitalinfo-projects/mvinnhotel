// Shown until the admin saves changes. After that the database wins.
import { ROOMS, GALLERY, UI } from "./oldContent";
import { SITE } from "../siteConfig";
export default {
  site: { name: SITE.name, phone: SITE.phoneDisplay, email: SITE.email, address: SITE.address, mapQuery: SITE.mapQuery, footerCredit: "Designed by Dzitalinfo", logo: "/logo.png", facebook: "", instagram: "", youtube: "" },
  policies: [["terms", "Terms & Conditions"], ["privacy", "Privacy Policy"], ["refund", "Cancellation & Refund Policy"], ["delivery", "Food Delivery Policy"], ["booking", "Room Booking Policy"]].map(([id, title]) => ({ id, title, body: "" })),
  links: { selfOrder: "", selfBooking: "" },
  home: { title: UI.heroTitle.en, titleHi: UI.heroTitle.hi, text: UI.heroSub.en, textHi: UI.heroSub.hi, slides: ["hero", "gallery-3", "gallery-4", "room-2"].map((n) => ({ image: `/images/${n}.webp` })) },
  about: {
    title: "About M Vinn Hotel",
    text: "M Vinn Hotel offers AC and non-AC rooms, a restaurant, free Wi-Fi, parking and a 24/7 front desk.",
    image: "/images/about.webp",
    photos: [{ image: "/images/room-1.webp" }, { image: "/images/restaurant.webp" }],
    highlights: [
      { title: "Comfortable rooms", text: "AC and non-AC rooms to suit your stay." },
      { title: "Restaurant", text: "Order your food under the same roof." },
      { title: "Free Wi-Fi and parking", text: "Stay connected and park without worry." },
      { title: "24/7 front desk", text: "Someone is here to help at any hour." },
    ],
    checkIn: SITE.checkInTime,
    checkOut: SITE.checkOutTime,
  },
  rooms: ROOMS.list.map((r) => ({ name: r.name.en, price: r.price, text: r.text.en, image: `/images/${r.images[0]}.webp` })),
  menu: [1, 2, 3].map((n) => ({ name: `Sample dish ${n}`, price: 0, text: "", image: `/images/menu/${n}.webp` })),
  gallery: GALLERY.items.map((g) => ({ image: `/images/${g.id}.webp`, caption: g.alt.en })),
};