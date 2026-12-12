globalThis.CybrelumaMedia = {
  // Use one video per language when dubbed versions exist. "default" is shared.
  // A video takes src, optional kind ("mp4" or "link"), and optional WebVTT tracks.
  // Example tracks: { en: "media/story-en.vtt", az: "media/story-az.vtt" }
  animations: {
    "phishing": { icon: "link", tone: "blue", thumbnail: "", videos: {} },
    "scams": { icon: "gift", tone: "violet", thumbnail: "", videos: {} },
    "passwords": { icon: "lock", tone: "aqua", thumbnail: "", videos: {} },
    "cyberbullying": { icon: "message", tone: "pink", thumbnail: "", videos: {} },
    "privacy": { icon: "fingerprint", tone: "indigo", thumbnail: "", videos: {} },
  },

  // Add approved footage and school records only. See README for a record template.
  classroom: [],

  founder: { photo: "", initials: "HH" },
};
