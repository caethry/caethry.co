Put your own banner pictures in this folder, then point a slide to one in js/settings.js, for example:
   image: "images/biscoff.jpg"

Tips
- Side pictures (imageMode "side") look best portrait, about 800 x 1000 px.
- Full pictures (imageMode "full") should be wide, about 1920 x 900 px.
- Use .jpg or .webp and keep each file under about 300 KB so the page loads fast.

Jar pictures (collection section)
- Add image to a flavour in js/settings.js, for example:
    image: "images/noir.png"
  or one picture per size:
    image: { "300g": "images/noir-300.png", "500g": "images/noir-500.png" }
- A transparent .png of the jar works best, portrait, about 800 x 1100 px.

Jar photos in the collection section are named in JAR_PHOTOS at the top of js/settings.js
(darkChocoJar and whiteChocoJar). To swap a photo, replace the file here or change src there.

Banner pictures (the slideshow near the top)
- banner-dark-edition.jpg and banner-white-edition.jpg are the two poster slides.
- To change one, replace the file here (same name) or point "image" at a new file in js/settings.js.
- Poster pictures work best wide, 16:9, about 1280 x 720 px. Keep the words on the left half.
- Everything about the banner (pictures, captions, buttons, order of slides) is in js/settings.js,
  under NEWS BANNER, with a short guide above it.
