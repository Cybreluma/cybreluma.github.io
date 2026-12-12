# Cybreluma

Cybreluma is a static, multilingual website. The GitHub Pages package puts `index.html` at the root. Extract the archive and upload its contents to your repository, keeping the folder structure. In the repository’s **Settings → Pages**, select **Deploy from a branch**, then the branch and **/ (root)**. The site needs no build command, accounts or backend.

## Edit content

| What to change | File |
| --- | --- |
| English, Azerbaijani and Russian text, quiz questions, lesson plans, handouts and founder biography | `content/en.js`, `content/az.js`, `content/ru.js` |
| Animation thumbnails, videos, captions, approved classroom records and founder photo | `content/media.js` |
| Verified impact figures | `content/impact.js` |
| Uploaded MP4s, images, WebVTT subtitles and school documents | `media/` |
| Layout and visual styles | `index.html`, `assets/site.css` |
| Quiz, media player and language-switching behaviour | `assets/site.js` |

Keep the quiz IDs, question order and answer order aligned across the three languages. The `correct` field is zero-based, so `0` means the first option. When replacing a quiz with a different set of questions, change its ID in all three languages so previous attempts remain separate. Teacher downloads are generated from the lesson content in the selected language.

## Add a video or thumbnail

1. Put your approved file under `media/`. Use a short, distinctive filename.
2. Find the animation ID in `content/media.js`. IDs are `phishing`, `scams`, `passwords`, `cyberbullying`, and `privacy`.
3. Set `thumbnail` to a relative image path, and add a video under `videos.default` or the audio language. Here is an example to adapt.

```js
videos: {
  az: {
    src: "media/phishing-az.mp4",
    tracks: { az: "media/phishing-az.vtt", ru: "media/phishing-ru.vtt", en: "media/phishing-en.vtt" },
  },
  ru: { src: "media/phishing-ru.mp4" },
}
```

For external video, set `src` to an HTTPS direct MP4, YouTube or Vimeo link. Set `kind: "mp4"` for direct video URLs without a visible file extension. For sources with embedding disabled, set `kind: "link"` to display a link. Set captions on YouTube or Vimeo in their video settings. For native MP4 playback, upload captions as WebVTT files. Put the MP4 and VTT files on the same origin for the simplest setup. If the video host supports CORS, `crossOrigin: true` enables anonymous cross-origin playback and subtitle requests.

To request a future edit, attach the files and say “Add this MP4 and these subtitles to Cybreluma’s `phishing` animation as Azerbaijani audio. Use this thumbnail.” The page layout and other content can stay as they are.

## Add classroom documentation

Add one record to `classroom` in `content/media.js` per approved screening or lesson, with a distinct `id`. Below is the field structure. Fill the translations and real details from your source material.

```js
{
  id: "classroom-screening-01",
  clearedForPublication: true,
  school: { en: "", az: "", ru: "" },
  date: "", // YYYY-MM-DD
  description: { en: "", az: "", ru: "" },
  schoolLogo: "",
  thumbnail: "", // Optional authentic still or approved artwork
  videos: {},
  screening: { en: "", az: "", ru: "" },
  teacherFeedback: { en: "", az: "", ru: "" },
  documents: [
    { title: { en: "", az: "", ru: "" }, src: "media/school-confirmation.pdf" },
  ],
}
```

Use the same video settings as the animation library. School logos, photographs and thumbnails are optional. The gallery supports classroom videos and documentation without photographs. Only add materials you are permitted to publish, including student footage, quotes and supporting documents. Every file committed to a public deployment can be downloaded directly even if its gallery record is hidden.

For future edits, attach the video, any document and the approved school name, date and description. Include any approved feedback or logo you want displayed.

## Record impact and add the founder photo

To publish a verified metric, set its integer `value` and change `verified` to `true` in `content/impact.js`. Confirm each metric against its source before publishing. Add the authentic founder photo to `media/` and set `founder.photo` in `content/media.js` to its path.
