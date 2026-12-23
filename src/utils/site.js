// Site-wide content. Edit here; components read from this file.

const CLD = "https://res.cloudinary.com/samueladexcloudinary";

/**
 * Build a Cloudinary image URL.
 * Most of our event photos carry a branded strip (event name, date) along the
 * bottom edge, so `trim` crops that off from the top down before resizing.
 */
export function cld(path, { trim = 0, w = 1600, extra = "" } = {}) {
  const parts = [];
  if (trim) parts.push(`c_crop,g_north,h_${(1 - trim).toFixed(2)}`);
  if (extra) parts.push(extra);
  parts.push(`c_limit,w_${w}/f_auto,q_auto`);
  return `${CLD}/image/upload/${parts.join("/")}/${path}`;
}

export const church = {
  name: "The Arena of Champions",
  short: "TAC",
  tagline: "Raising champions for global impact",
  motto: "Pointing people to the life of a champion",
  address: {
    line1: "Along Poly–Ihiagwa Road",
    line2: "Nekede, Owerri, Imo State",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=The+Arena+of+Champions+Poly+Ihiagwa+Road+Nekede+Owerri",
  },
  phone: "+234 905 545 0855",
  whatsapp: "https://wa.me/2349055450855",
  email: "thearenaofchampions247@gmail.com",
  social: {
    facebook: "https://www.facebook.com/theChampionshousechurch?mibextid=ZbWKwL",
    instagram: "https://www.instagram.com/thearenaofchampionstac?igsh=MnV2NXR6a2ZtemM4",
    youtube: "https://youtube.com/@thearenaofchampions-cw2rl?si=KGVyfEQPiCmd10KP",
    tiktok: "https://vm.tiktok.com/ZMSk5fgDD/",
  },
  watchLive: "https://www.facebook.com/theChampionshousechurch?mibextid=ZbWKwL",
  app: {
    playStore: "https://play.google.com/store/apps/details?id=com.samueladex.tcdl&hl=en",
  },
};

export const logos = {
  light: `${CLD}/image/upload/v1739623614/ch_logo_cg7qlr.png`, // white mark, for dark backgrounds
  dark: `${CLD}/image/upload/v1739623613/ch_logo_1_hfktmh.png`, // black mark, for light backgrounds
};

export const photos = {
  hero: cld("v1748796526/FB_IMG_1748600889597_e1zmtu.jpg", { trim: 0.2, w: 2400 }),
  worshipHall: cld("v1748796521/FB_IMG_1748600925023_p5qofe.jpg", { trim: 0.2 }),
  congregation: cld("v1748796494/FB_IMG_1748599796220_blreqg.jpg", { trim: 0.2 }),
  choir: cld("v1748796508/FB_IMG_1748599685998_he2fl7.jpg", { trim: 0.2 }),
  ministering: cld("v1748796495/FB_IMG_1748600157726_sltztm.jpg", { trim: 0.2 }),
  pulpit: cld("v1748796508/FB_IMG_1748599633372_jrdmot.jpg", { trim: 0.2 }),
  bishopPortrait: cld("v1749296051/IMG-20250104-WA0057_copy_16_m8502e.png", { w: 1200 }),
  graduation: cld("v1749562239/IMG_0723-5_eu93za.jpg", { trim: 0.2 }),
  media: cld("v1749563749/media-camera_vxorno.jpg"),
  baptismal: cld("v1748796508/FB_IMG_1748599612842_ll8pfb.jpg", { trim: 0.2 }),
  bishopStage: cld("v1748796492/FB_IMG_1748600278734_sgh3uj.jpg", { trim: 0.2, w: 2400 }),
  worshipWide: cld("v1748796521/FB_IMG_1748600940909_rdtzlu.jpg", { trim: 0.2, w: 2400 }),
  singer: cld("v1748796536/FB_IMG_1748600463792_vyyzho.jpg", { trim: 0.2 }),
};

// Hero slideshow, in order. Keep 3–5 strong wide photos.
export const heroSlides = [
  { src: photos.hero, alt: "The congregation worshipping with hands raised", caption: "Sunday worship" },
  { src: cld("v1748796508/FB_IMG_1748599633372_jrdmot.jpg", { trim: 0.2, w: 2400 }), alt: "Bishop Moses Anozie ministering at the pulpit", caption: "His Glory Conference" },
  { src: cld("v1748796494/FB_IMG_1748599796220_blreqg.jpg", { trim: 0.2, w: 2400 }), alt: "A packed hall in worship", caption: "His Glory Conference" },
  { src: cld("v1748796526/FB_IMG_1748600895405_pk3umd.jpg", { trim: 0.2, w: 2400 }), alt: "Worshippers at the Lyrics Amplified concert", caption: "The Lyrics Amplified" },
];

// Phrases for the scrolling banner under the hero
export const bannerPhrases = [
  "Raising champions for global impact",
  "Pointing people to the life of a champion",
  "The church with a difference",
  "Home of champions",
];

// Sunday window used by the hero's "next service" countdown (West Africa Time, UTC+1)
export const sundaySchedule = { firstStart: { h: 7, m: 0 }, lastEnd: { h: 12, m: 30 }, utcOffsetHours: 1 };

export const welcomeCards = [
  {
    kicker: "Who we are",
    title: "About us",
    href: "#about",
    image: cld("v1748796508/FB_IMG_1748599633372_jrdmot.jpg", { trim: 0.2, w: 1200 }),
    alt: "Bishop Moses Anozie at the pulpit",
  },
  {
    kicker: "Join us this Sunday",
    title: "Plan your visit",
    href: "#visit",
    image: cld("v1748796494/FB_IMG_1748599806720_tbemsu.jpg", { trim: 0.2, w: 1200 }),
    alt: "The congregation gathered for service",
  },
  {
    kicker: "Be equipped",
    title: "School of Ministry",
    href: "/school-of-ministry",
    image: cld("v1749562239/IMG_0723-5_eu93za.jpg", { trim: 0.2, w: 1200 }),
    alt: "School of Ministry graduates",
  },
];

export const sundayServices = [
  { time: "7:00", period: "AM", name: "First Service", note: "The Wisdom Class — wisdom to stand out in every sphere of life" },
  { time: "8:00", period: "AM", name: "Second Service" },
  { time: "9:10", period: "AM", name: "Third Service" },
  { time: "10:20", period: "AM", name: "Fourth Service" },
  { time: "11:20", period: "AM", name: "Fifth Service" },
];

export const unifiedServices = {
  times: ["7:30 AM", "9:30 AM"],
  note: "On special Sundays — our mid-year and end-of-year thanksgiving, and the grand finale of our programmes — we gather as two unified services of about two hours each.",
};

// Featured events. The homepage shows the next one that hasn't happened yet;
// if none are upcoming it shows the most recent one, labelled as past.
export const featuredEvents = [
  {
    title: "The Lyrics Amplified",
    edition: "2026",
    startsAt: "2026-03-06T18:30:00+01:00",
    dateLabel: "Friday, 6 March 2026",
    timeLabel: "6:30 PM till dawn",
    venue: "Owerri City Secondary School, by MCC / Wetheral Road, Owerri",
    summary:
      "Our yearly night of uninterrupted praise and worship — ministers, choirs and the whole house lifting one sound.",
    image: cld("v1771433405/WhatsApp_Image_2026-02-15_at_11.19.57_AM_aljpn7.jpg", { w: 2000 }),
    imageAlt: "The Lyrics Amplified 2026 flyer",
  },
];

export const programmes = [
  { name: "Harvest of Miracles", text: "A season of thanksgiving and expectation for the year's harvest." },
  { name: "His Glory Conference", text: "Days of divine empowerment, fresh fire and impartation." },
  { name: "The Lyrics Amplified", text: "Hours of uninterrupted praise and worship." },
  { name: "Choir Day Celebration", text: "A celebration of the ministry of song in the house." },
];

export const programmeArchive = [
  // Row one
  [
    { src: "v1748796542/FB_IMG_1748600433380_fgeviz.jpg", label: "Lyrics Praise Concert" },
    { src: "v1748796508/FB_IMG_1748599633372_jrdmot.jpg", label: "His Glory 2024" },
    { src: "v1748796514/FB_IMG_1748599538916_r8p6gl.jpg", label: "His Glory 2024" },
    { src: "v1748796496/FB_IMG_1748599853238_qoatl8.jpg", label: "Harvest of Miracles 2025" },
    { src: "v1748796528/FB_IMG_1748600858868_qmanm1.jpg", label: "Lyrics Amplified 2024" },
    { src: "v1748796494/FB_IMG_1748599719378_vl4uz0.jpg", label: "His Glory 2024" },
    { src: "v1748796536/FB_IMG_1748600463792_vyyzho.jpg", label: "Lyrics Praise Concert" },
  ],
  // Row two
  [
    { src: "v1748796495/FB_IMG_1748600003116_t47rsb.jpg", label: "Harvest of Miracles 2025" },
    { src: "v1748796514/FB_IMG_1748601194159_ldlqxi.jpg", label: "Lyrics Amplified 2024" },
    { src: "v1748796494/FB_IMG_1748599806720_tbemsu.jpg", label: "His Glory 2024" },
    { src: "v1748796530/FB_IMG_1748600826727_osplct.jpg", label: "Lyrics Amplified 2023" },
    { src: "v1748796520/FB_IMG_1748601037336_tnjmo9.jpg", label: "Lyrics Amplified 2024" },
    { src: "v1748796496/FB_IMG_1748599991338_qvca6l.jpg", label: "Harvest of Miracles 2025" },
    { src: "v1748796534/FB_IMG_1748600486596_uxjnqu.jpg", label: "Lyrics Praise Concert" },
  ],
];

// The emphasised phrase is set in italic on the homepage.
export const vision = {
  before: "To raise a generation of champions who walk in divine purpose —",
  emphasis: "empowered by faith, fuelled by passion,",
  after: "and impacting the world for God\u2019s glory.",
};

export const mission =
  "To provide a platform for personal and spiritual growth, skill development and mastery, and mentorship — equipping men and women to become champions in their fields, and ambassadors of hope and love in a world in need of God's presence.";

export const bishop = {
  name: "Bishop Moses Anozie",
  role: "Presiding Bishop",
  bio: [
    "Bishop Moses Anozie is a seasoned apostolic voice and a dynamic servant of God, called and anointed to raise global champions for Christ. With decades of impactful ministry, he is known for his uncompromising stand on the Word of God, prophetic accuracy, and a deep passion for souls.",
    "As the Presiding Bishop of The Arena of Champions, he carries a rare grace for deliverance, revival, impartation and leadership — transforming lives and territories through the power of the Holy Spirit. His ministry is marked by signs, wonders and manifestations of God's glory, making him a trusted father and mentor to many in the body of Christ.",
  ],
};

export const sermon = {
  video:
    "https://res.cloudinary.com/samueladexcloudinary/video/upload/f_auto,q_auto/v1749299759/WhatsApp_Video_2025-06-07_at_1.19.01_PM_syqcd2.mp4",
  poster:
    "https://res.cloudinary.com/samueladexcloudinary/video/upload/so_3,c_limit,w_1800/f_jpg,q_auto/v1749299759/WhatsApp_Video_2025-06-07_at_1.19.01_PM_syqcd2.jpg",
};

export const trainings = [
  {
    title: "School of Ministry",
    text: "Grounding in ministry and leadership for those called to serve.",
    image: photos.graduation,
    href: "/school-of-ministry",
    cta: "Apply now",
  },
  {
    title: "Baptismal Class",
    text: "The fundamentals of faith and baptism, and your authority in Christ.",
    image: photos.baptismal,
  },
  {
    title: "Media & Technical",
    text: "Camera, sound, streaming and production for the house.",
    image: photos.media,
  },
  {
    title: "Music Training",
    text: "Voice and instruments for the ministry of song.",
    image: photos.choir,
  },
];
