// Site settings. Everything you would normally want to change is in here.
// Change the text between the quote marks, save, then refresh the page.
// Keep the quotes and commas where they are.

// Jar photos for the collection section. Each one has a name you can reuse below.
// src: the file in the images folder. alt: what the photo shows (for screen readers).
// fit: "cover" fills the whole jar preview (best for a full photo like these),
//      "contain" shows the whole picture inside it (best for a transparent png of a jar).
const JAR_PHOTOS = {
  darkChocoJar:  { src: "images/dark-choco-jar.jpg",  alt: "Dark choco jar",  fit: "cover" },
  whiteChocoJar: { src: "images/white-choco-jar.jpg", alt: "White choco jar", fit: "cover" }
};

const SITE = {
  // Names (shown in capitals in the logo areas)
  brand:   "CAETHRY",
  product: "CHOCOJAR",
  website: "Caethry.co",
  email:   "hello@caethry.co",        // orders are sent here
  copyrightName: "Caethry",

  // The hook line
  hookTitle: "Premium Taste at Ease", // on the jar label
  hookBand:  "Premium taste at ease", // scrolling white band
  orderHook: "Premium taste at ease.",// big text next to the order form

  // Hero (top of page)
  heroLede:   "Fine chocolate in a jar you will want to keep on the counter.",
  heroButton: "Choose your jar",

  collectionTitle: "Twelve jars. One standard.",

  // Sizes. Every flavour comes in each size, at the same price.
  // Write prices like "RM 12" and the basket adds up the total for you.
  // status: "available" (ready now) or "preorder" (made after the order) for that size.
  sizeTitle: "Choose your size",
  sizes: [
    { id: "300g", label: "300 g", price: "RM 10", status: "available" },
    { id: "500g", label: "500 g", price: "N/A", status: "preorder" }
  ],

  // The two labels. They show on the size buttons, each flavour, the jar and the basket.
  // show: false hides the labels everywhere.
  // To make one flavour different, add a status to it below, for example:
  //   status: { "300g": "preorder", "500g": "available" }
  statusLabels: {
    show: true,
    available: { label: "Available", note: "In stock. We ship within 1 to 2 days." },
    preorder:  { label: "Pre-order", note: "Made fresh after you order. Ready in about 5 to 7 days." }
  },

  // Jar pictures. To show a photo instead of the drawn jar, give the flavour an image
  // for each size (300g and 500g), using a name from JAR_PHOTOS at the top of this file:
  //   image: { "300g": JAR_PHOTOS.darkChocoJar, "500g": JAR_PHOTOS.darkChocoJar }
  // Use a different photo for 500g when you have one. A flavour without image keeps
  // the drawn jar, and so does any size you leave out.

  // Collection: add, remove or reorder flavours freely.
  // Each flavour has its own jar look ("jar"). Colours can be any hex or rgba value.
  //   stage = background behind the jar     glass = inside colour of the jar    line = jar outline
  //   fillTop / fillBottom = chocolate shades   level = how full the jar is (0 to 1)
  //   lid / lidLine = lid colour and rib colour   ribs = true for a ribbed lid, false for smooth
  //   label / labelText = label background and writing   band / bandText = the hook band on the label
  //   topping = what is in the jar: "none", "nuts", "crumbs", "chips", "wafers", "kisses" or "swirl"
  //   nut = colour of the topping   shadow = shadow under the jar
  flavours: [
    { name: "Oreo White",
      image: { "300g": JAR_PHOTOS.whiteChocoJar, "500g": JAR_PHOTOS.whiteChocoJar },
      text: "Dark chocolate with a deep, bittersweet finish. Slow to melt, easy to share.",
      
      jar: { stage: "#000000", glass: "#0b0b0b", line: "#ffffff", fillTop: "#4a4a4a", fillBottom: "#050505", level: 0.62, lid: "#ffffff", lidLine: "rgba(0,0,0,.35)", ribs: true, label: "#000000", labelText: "#ffffff", band: "#ffffff", bandText: "#000000", topping: "none", nut: "#e4e4e4", shadow: "rgba(255,255,255,.10)" } },
    { name: "Daim ", text: "Smooth milk chocolate, creamy and warm. The one everyone reaches for twice.",
     
      
      image: { "300g": JAR_PHOTOS.darkChocoJar, "500g": JAR_PHOTOS.darkChocoJar },
      jar: { stage: "#f0f0f0", glass: "#ffffff", line: "#000000", fillTop: "#b4b4b4", fillBottom: "#6c6c6c", level: 0.55, lid: "#000000", lidLine: "rgba(255,255,255,.25)", ribs: false, label: "#ffffff", labelText: "#000000", band: "#000000", bandText: "#ffffff", topping: "none", nut: "#e4e4e4", shadow: "rgba(0,0,0,.22)" } },
    { name: "Kinder White ", text: "Milk chocolate with roasted hazelnut. Rich, nutty and a little indulgent.",
      
      
      image: { "300g": JAR_PHOTOS.whiteChocoJar, "500g": JAR_PHOTOS.whiteChocoJar },
      jar: { stage: "#cfcfcf", glass: "#f4f4f4", line: "#000000", fillTop: "#7a7a7a", fillBottom: "#2c2c2c", level: 0.68, lid: "#000000", lidLine: "rgba(255,255,255,.35)", ribs: true, label: "#000000", labelText: "#ffffff", band: "#ffffff", bandText: "#000000", topping: "nuts", nut: "#e9e9e9", shadow: "rgba(0,0,0,.25)" } },
    { name: "KitKat", text: "Smooth chocolate with crisp wafer pieces and a satisfying snap.",
     
     
      image: { "300g": JAR_PHOTOS.darkChocoJar, "500g": JAR_PHOTOS.darkChocoJar },
      jar: { stage: "#1c1c1c", glass: "#101010", line: "#ffffff", fillTop: "#5b5b5b", fillBottom: "#0e0e0e", level: 0.66, lid: "#ffffff", lidLine: "rgba(0,0,0,.2)", ribs: false, label: "#ffffff", labelText: "#000000", band: "#000000", bandText: "#ffffff", topping: "wafers", nut: "#d9d9d9", shadow: "rgba(255,255,255,.10)" } },
    { name: "Milo", text: "Malted chocolate with a roasted, creamy crunch, like the drink in a jar.",
     
     
      image: { "300g": JAR_PHOTOS.darkChocoJar, "500g": JAR_PHOTOS.darkChocoJar },
      jar: { stage: "#e2e2e2", glass: "#ffffff", line: "#000000", fillTop: "#8d8d8d", fillBottom: "#3c3c3c", level: 0.6, lid: "#000000", lidLine: "rgba(255,255,255,.3)", ribs: true, label: "#ffffff", labelText: "#000000", band: "#000000", bandText: "#ffffff", topping: "chips", nut: "#1a1a1a", shadow: "rgba(0,0,0,.22)" } },
    { name: "Nutella", text: "Silky hazelnut chocolate spread, thick, glossy and made for spoons.",
    
     
      image: { "300g": JAR_PHOTOS.darkChocoJar, "500g": JAR_PHOTOS.darkChocoJar },
      jar: { stage: "#5a5a5a", glass: "#151515", line: "#ffffff", fillTop: "#454545", fillBottom: "#060606", level: 0.84, lid: "#ffffff", lidLine: "rgba(0,0,0,.3)", ribs: true, label: "#000000", labelText: "#ffffff", band: "#ffffff", bandText: "#000000", topping: "swirl", nut: "#bdbdbd", shadow: "rgba(255,255,255,.08)" } },
    { name: "Kinder Bueno", text: "Milk chocolate with creamy hazelnut and light, crisp wafer.",
     
     
      image: { "300g": JAR_PHOTOS.darkChocoJar, "500g": JAR_PHOTOS.darkChocoJar },
      jar: { stage: "#ffffff", glass: "#f6f6f6", line: "#000000", fillTop: "#a2a2a2", fillBottom: "#4d4d4d", level: 0.64, lid: "#000000", lidLine: "rgba(255,255,255,.3)", ribs: false, label: "#000000", labelText: "#ffffff", band: "#ffffff", bandText: "#000000", topping: "wafers", nut: "#f3f3f3", shadow: "rgba(0,0,0,.2)" } },
    { name: "Biscoff", text: "Caramelised biscuit spread with a warm, spiced crunch.",
     
     
      image: { "300g": JAR_PHOTOS.darkChocoJar, "500g": JAR_PHOTOS.darkChocoJar },
      jar: { stage: "#bcbcbc", glass: "#ececec", line: "#000000", fillTop: "#d2d2d2", fillBottom: "#8f8f8f", level: 0.7, lid: "#000000", lidLine: "rgba(255,255,255,.3)", ribs: true, label: "#ffffff", labelText: "#000000", band: "#000000", bandText: "#ffffff", topping: "crumbs", nut: "#4b4b4b", shadow: "rgba(0,0,0,.25)" } },
    { name: "Oreo", text: "Cookies and cream: chocolate cookie crumbs folded into sweet cream.",
    
    
      image: { "300g": JAR_PHOTOS.darkChocoJar, "500g": JAR_PHOTOS.darkChocoJar },
      jar: { stage: "#242424", glass: "#0f0f0f", line: "#ffffff", fillTop: "#f6f6f6", fillBottom: "#b9b9b9", level: 0.62, lid: "#ffffff", lidLine: "rgba(0,0,0,.3)", ribs: true, label: "#000000", labelText: "#ffffff", band: "#ffffff", bandText: "#000000", topping: "crumbs", nut: "#121212", shadow: "rgba(255,255,255,.08)" } },
    { name: "Kisses", text: "Little chocolate drops, sweet and melting, made for sharing.",
     
     
      image: { "300g": JAR_PHOTOS.darkChocoJar, "500g": JAR_PHOTOS.darkChocoJar },
      jar: { stage: "#e9e9e9", glass: "#ffffff", line: "#000000", fillTop: "#6a6a6a", fillBottom: "#151515", level: 0.64, lid: "#ffffff", lidLine: "rgba(0,0,0,.25)", ribs: false, label: "#000000", labelText: "#ffffff", band: "#ffffff", bandText: "#000000", topping: "kisses", nut: "#d4d4d4", shadow: "rgba(0,0,0,.22)" } },
    { name: "Cadbury", text: "Classic creamy milk chocolate, sweet, smooth and familiar.",
      
      
      image: { "300g": JAR_PHOTOS.darkChocoJar, "500g": JAR_PHOTOS.darkChocoJar },
      jar: { stage: "#8a8a8a", glass: "#cfcfcf", line: "#000000", fillTop: "#5e5e5e", fillBottom: "#1a1a1a", level: 0.86, lid: "#000000", lidLine: "rgba(255,255,255,.3)", ribs: false, label: "#ffffff", labelText: "#000000", band: "#000000", bandText: "#ffffff", topping: "none", nut: "#dddddd", shadow: "rgba(0,0,0,.25)" } },
    { name: "Hershey White",
      
      
      image: { "300g": JAR_PHOTOS.whiteChocoJar, "500g": JAR_PHOTOS.whiteChocoJar },
      text: "Sweet white chocolate, smooth and mellow.",
      jar: { stage: "#dcdcdc", glass: "#ffffff", line: "#000000", fillTop: "#ffffff", fillBottom: "#cfcfcf", level: 0.6, lid: "#000000", lidLine: "rgba(255,255,255,.3)", ribs: true, label: "#000000", labelText: "#ffffff", band: "#ffffff", bandText: "#000000", topping: "none", nut: "#dddddd", shadow: "rgba(0,0,0,.2)" } }
  ],

  // Story
  storyStatement: "Some chocolate needs an occasion. This one only needs the lid lifted.",
  storyParagraphs: [
    "Caethry makes chocolate for the quiet moments: after dinner, between meetings, on the way to someone's door as a gift.",
    "Every Chocojar keeps the taste you came for and takes the effort out of getting it."
  ],

  // ---------------------------------------------------------------------------
  // NEWS BANNER (the slideshow near the top of the page)
  //
  // Each slide is one block between { and }. To edit the banner:
  //   change a picture ... replace the file in the images folder, or change "image"
  //   change a caption ... edit "caption" (poster slides) or "tag", "title" and "text"
  //   add a slide ....... copy a whole block, paste it before the last one, then edit it
  //   remove a slide .... delete its block
  //   hide the banner ... bulletins: []
  //
  // Three kinds of slide, chosen with imageMode:
  //   "poster"  a finished banner picture with the words already on it (the first two below)
  //   "full"    a photo behind words that you type here
  //   "side"    a picture beside words that you type here (no image = animated jar)
  //
  // Fields
  //   image      the picture file, for example "images/banner-dark-edition.jpg"
  //   imageAlt   what the picture shows, for screen readers
  //   focus      poster only. The part of the picture to keep when the banner crops it:
  //              "30% 50%" is left of centre, "50% 50%" is the middle
  //   caption    poster only. The line along the bottom of the banner on wide screens
  //   tag, title, text   typed words. On a poster slide they appear under the picture on phones
  //   tone       "dark" or "light" (side slides only)
  //   button     the button words, then ONE thing for the button to do:
  //                flavour: "Noir"   opens the collection on that flavour
  //                basket: true      opens the basket
  //                href: "#order"    goes to a section or a web link
  //              On a poster slide, clicking anywhere on the picture does the same thing.
  //   jar        the word on the small drawn jar (side slides without an image)
  // ---------------------------------------------------------------------------
  bulletinSeconds: 6.5,                 // seconds each slide stays
  bulletins: [
    { imageMode: "poster",
      image: "images/banner-dark-edition.jpg",
      imageAlt: "Dark Chocolate Edition. Choc, KitKat, Kinder, Milo, Nutella, Cadbury, Biscoff, Oreo and Daim. 300 g, RM 10.",
      focus: "30% 50%",
      caption: "Dark chocolate edition · 300 g · RM 10",
      tag: "Dark chocolate edition", title: "300 g for RM 10",
      text: "Choc, KitKat, Kinder, Milo, Nutella, Cadbury, Biscoff, Oreo and Daim.",
      button: "Choose a flavour", flavour: "Noir" },

    { imageMode: "poster",
      image: "images/banner-white-edition.jpg",
      imageAlt: "White Choc Edition. Oreo, Hershey's White and Kinder. 300 g, RM 10.",
      focus: "30% 50%",
      caption: "White choc edition · 300 g · RM 10",
      tag: "White choc edition", title: "300 g for RM 10",
      text: "Oreo, Hershey's White and Kinder.",
      button: "Choose a flavour", flavour: "Hershey White" },

    { imageMode: "side", tone: "dark", tag: "Update", title: "Order right here.",
      text: "Fill your basket, check out in a minute and send it to us on WhatsApp.",
      button: "Open basket", basket: true, jar: "Order",
      image: "", imageAlt: "" }
  ],
  // Spare slides to copy into the list above:
  //   { imageMode: "side", tone: "light", tag: "Promotion", title: "Pre-order now.",
  //     text: "300 g for RM 10 or 500 g for RM 15.", button: "Shop the collection", href: "#collection", jar: "RM 10" },
  //   { imageMode: "side", tone: "dark", tag: "New flavour", title: "Biscoff is here.",
  //     text: "Now filling jars.", button: "Choose Biscoff", flavour: "Biscoff", jar: "Biscoff" },

  // Order section
  orderIntro: "Fill your basket, check out in a minute, and we will confirm everything with you on WhatsApp.",
  orderSteps: [
    "Choose your jars and add them to the basket.",
    "Check out with your name, phone number and delivery details.",
    "Send the order on WhatsApp. We confirm it and share the payment details."
  ],

  // Checkout
  orderVia: "whatsapp",                 // "whatsapp" or "email": where finished orders are sent
  whatsapp: "60137478598",              // YOUR WhatsApp number with country code, digits only (no + or spaces)
  deliveryFee: 8,                       // delivery charge. Use 0 for free delivery
  freeDeliveryOver: 100,                // free delivery once the basket reaches this amount. 0 = never free
  pickupAvailable: true,                // set false to hide self pickup
  pickupNote: "Pick up from us. We confirm the time on WhatsApp.",
  payments: [                           // add, remove or rename payment options
    { name: "Online banking or DuitNow QR", note: "We send the payment details after you confirm." },
    { name: "Cash on delivery",             note: "Pay when your jars arrive (local delivery only)." }
  ],
  afterOrderNote: "We will reply to confirm your order and payment.",

  // Videos. File paths are relative to this page, so keep the "videos" folder next to index.html.
  // To use your own video, put your .mp4 in the "videos" folder and write its name here.
  // Leave file as "" (or delete the line) to hide that video spot. A poster is the still image shown while loading.
  videos: {
    hero:  { file: "videos/swirl.mp4", poster: "videos/swirl.jpg" },   // soft loop behind the top of the page
    watch: { file: "videos/pour.mp4",  poster: "videos/pour.jpg" }     // the big film in the Watch section
  },
  watchTitle: "See it poured.",
  watchText:  "One slow pour, from the first drop to a full jar.",
  reelsTitle: "Watch the jar come to life.",
  reels: [                              // short vertical videos. Add your own TikTok clips here
    { file: "videos/jar-open.mp4",  poster: "videos/jar-open.jpg",  title: "Fill a jar",    note: "Piece by piece, one jar at a time." },
    { file: "videos/drops.mp4",     poster: "videos/drops.jpg",     title: "One slow drop", note: "Chocolate in slow motion." },
    { file: "videos/pour-tall.mp4", poster: "videos/pour-tall.jpg", title: "The pour",      note: "Smooth all the way down." }
    // { file: "videos/my-clip.mp4", poster: "videos/my-clip.jpg", title: "Behind the scenes", note: "Packing day", url: "https://www.tiktok.com/@caethry.co/video/123" },
  ],

  // Made in Malaysia section (the map)
  madeLine1: "Proudly made in Malaysia",
  madeLine2: "from local, to local.",
  mapLinks: true,                       // dashed lines from the first city to the others. false = off
  mapPins: [                            // cities on the map. side = where the name sits: "r", "l", "t" or "b"
    { name: "Kuala Lumpur",    lat: 3.139,  lon: 101.687, side: "r" },
    { name: "George Town",     lat: 5.414,  lon: 100.329, side: "r" },
    { name: "Johor Bahru",     lat: 1.4927, lon: 103.7414, side: "r" },
    { name: "Kuching",         lat: 1.5533, lon: 110.3592, side: "b" },
    { name: "Kota Kinabalu",   lat: 5.9804, lon: 116.0735, side: "l" }
  ],

  // Links at the bottom of the page. Add as many as you like: { label, note, url }.
  // A link with an empty url is not shown.
  followTitle: "Find Caethry online",
  links: [
    { label: "Threads", note: "Videos and new flavours", url: "https://www.threads.com/@caethry.co?igshid=NTc4MTIwNjQ2YQ==" },
    { label: "Shopee", note: "Shop with us on Shopee",  url: "https://shopee.com.my/caethry.co" }
    // { label: "Instagram", note: "Behind the scenes", url: "https://www.instagram.com/caethry.co" },
  ],

  // Pour scene (full-screen animation that fills as you scroll)
  filmTitle: "Slow, smooth, never rushed.",
  filmHint:  "Scroll to pour",
  // Want your own chocolate video instead? Put your .mp4 file in the same folder as this page
  // and write its name here, e.g. filmVideo: "chocolate.mp4". Leave "" to keep the animation.
  filmVideo:  "",
  filmPoster: ""                       // optional still image shown while the video loads
};
