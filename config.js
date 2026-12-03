/* STA@70 site settings. Edit the values in quotes; leave the structure alone.
   Anything left empty simply shows a "coming soon" state on the site. */
window.STA = {
  // Google Sheet that the family updates (the long ID in the Sheet's web address).
  // Share it as "Anyone with the link can view". Tabs read: Messages, Videos, Settings, Form responses 1
  sheetId: "1ajJ9iF9PuEgujbQcVlokvC_XqAEiaf9n1Tu8TDzA-68",
  // Tab IDs (the number after "gid=" in the address bar when that tab is open). Google does not find these tabs reliably by name.
  sheetTabs: { "Messages": "162831324", "Form responses 1": "1979000370", "Videos": "1437476229", "Settings": "1927786", "Photos": "1585756207" },

  // Google Form that receives "Leave a message" posts from visitors.
  // formAction ends in /formResponse; the entry numbers come from the Form's "Get pre-filled link".
  formAction: "https://docs.google.com/forms/d/e/1FAIpQLSegOsY7BlU50ChJufXs0DfxsA0LTprRpH0LxmT_Hm-xZfwWNQ/formResponse",
  formFields: { name: "entry.908946514", relation: "entry.257473954", message: "entry.45716871" },

  // Family WhatsApp line. "Leave a message" also opens WhatsApp to this number so the family receives it.
  // International format, digits only, e.g. 2348012345678.
  whatsapp: "2348057163760",

  // Livestreams on the family YouTube channel. Paste the video ID or the full YouTube link.
  // Times are Lagos time (+01:00).
  streams: [
    { key: "thanksgiving", title: "Thanksgiving service", place: "Abundant Life Gospel Church",
      start: "2026-12-03T10:00:00+01:00", end: "2026-12-03T12:00:00+01:00", youtube: "https://www.youtube.com/live/c0gqnZsKglk",
      thumb: "assets/stream-thanksgiving-2.jpg" },
    { key: "reception", title: "Reception", place: "Ronnie Dee Event Center",
      start: "2026-12-03T12:00:00+01:00", end: "2026-12-03T15:00:00+01:00", youtube: "https://www.youtube.com/live/vZTciVC29xA",
      thumb: "assets/stream-reception-2.jpg" }
  ],

  // RSVP contacts from the invitation, international format. Each shows a call link and a WhatsApp link.
  rsvp: [
    { name: "Tosin Adewole", phone: "2348074105530" },
    { name: "Opeyemi Ishola", phone: "2347069576625" }
  ],

  // Optional portrait for the cover, e.g. "assets/photos/cover.jpg"
  portrait: "assets/photos/n-agbada-clock.jpg",
  // Smaller copy of the portrait for phones (optional)
  portraitSmall: "assets/photos/n-agbada-clock-s.jpg"
};
