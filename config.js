/* STA@70 site settings. Edit the values in quotes; leave the structure alone.
   Anything left empty simply shows a "coming soon" state on the site. */
window.STA = {
  // Google Sheet that the family updates (the long ID in the Sheet's web address).
  // Share it as "Anyone with the link can view". Tabs read: Messages, Videos, Settings, Form responses 1
  sheetId: "",

  // Google Form that receives "Leave a message" posts from visitors.
  // formAction ends in /formResponse; the entry numbers come from the Form's "Get pre-filled link".
  formAction: "",
  formFields: { name: "", relation: "", message: "" },

  // If the Form is not set up yet, visitors can send their message to this WhatsApp number instead
  // (international format, digits only, e.g. 2348012345678).
  whatsapp: "",

  // Livestreams on the family YouTube channel. Paste the video ID or the full YouTube link.
  // Times are Lagos time (+01:00).
  streams: [
    { key: "thanksgiving", title: "Thanksgiving service", place: "Abundant Life Gospel Church",
      start: "2026-12-03T10:00:00+01:00", end: "2026-12-03T12:00:00+01:00", youtube: "",
      thumb: "assets/stream-thanksgiving.jpg" },
    { key: "reception", title: "Reception", place: "Ronnie Dee Event Center",
      start: "2026-12-03T12:00:00+01:00", end: "2026-12-03T15:00:00+01:00", youtube: "",
      thumb: "assets/stream-reception.jpg" }
  ],

  // RSVP contacts from the invitation. Add numbers in international format if you want them shown.
  rsvp: [
    { name: "Tosin Adewole", phone: "" },
    { name: "Opeyemi Ishola", phone: "" }
  ],

  // Optional portrait for the cover, e.g. "assets/photos/cover.jpg"
  portrait: "assets/photos/n-blue-seated.jpg"
};
