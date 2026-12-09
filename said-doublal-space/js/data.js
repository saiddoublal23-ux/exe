/**
 * SAID DOUBLAL — Profile & Links Configuration
 * Edit this file anytime in VS Code to update apps, links, or bot knowledge.
 */
window.SAID_PROFILE = {
  name: "Said Doublal",
  origin: "Morocco 🇲🇦",
  company: "RECIPEOWN LLC",
  botName: "SAID",

  // Optional: If you later deploy a free Cloudflare Worker proxy for open-ended LLM chat,
  // put its public proxy URL here (NEVER put secret sk-... API keys in frontend JS!).
  llmProxyUrl: "",

  apps: [
    {
      name: "Universal TV Remote Control",
      platform: "Android / Smart TV",
      descKey: "app_tv_desc",
      url: "https://play.google.com/store/apps/developer?id=RECIPEOWN+LLC",
      tags: ["Kotlin", "UPnP / Wi-Fi", "IR / Smart TV"]
    },
    {
      name: "Vektra PDF: Reader & Sign",
      platform: "Android Productivity",
      descKey: "app_pdf_desc",
      url: "https://play.google.com/store/apps/developer?id=RECIPEOWN+LLC",
      tags: ["PDF Engine", "E-Sign", "Mobile UX"]
    },
    {
      name: "BoxaFlix - Movies & TV Shows",
      platform: "Android Entertainment",
      descKey: "app_boxa_desc",
      url: "https://play.google.com/store/apps/developer?id=RECIPEOWN+LLC",
      tags: ["Streaming UI", "Media Discovery", "Android"]
    }
  ],

  blogs: [
    {
      name: "Slipstich Crochet",
      url: "https://slipstich.com/",
      descKey: "blog_slipstich_desc",
      tags: ["Blog", "Creative Patterns", "Printable Guides"]
    },
    {
      name: "Slipstich Pinterest",
      url: "https://www.pinterest.com/slipstich000/",
      descKey: "blog_pinterest_desc",
      tags: ["Pinterest", "Visual Discovery"]
    },
    {
      name: "Substack — @said115579",
      url: "https://substack.com/@said115579",
      descKey: "blog_substack_desc",
      tags: ["Newsletter", "Writing", "Ideas"]
    }
  ],

  socials: [
    { id: "playstore", label: "Google Play", icon: "▶", url: "https://play.google.com/store/apps/developer?id=RECIPEOWN+LLC" },
    { id: "x", label: "X / @sdmrzoug", icon: "𝕏", url: "https://x.com/sdmrzoug" },
    { id: "instagram", label: "Instagram", icon: "◎", url: "https://www.instagram.com/said_doublal23/" },
    { id: "facebook", label: "Facebook", icon: "f", url: "https://web.facebook.com/said.doublal.2025" },
    { id: "telegram", label: "Telegram", icon: "✈", url: "https://t.me/DoAsce03" },
    { id: "whatsapp", label: "WhatsApp", icon: "✆", url: "https://wa.me/212616839509" },
    { id: "substack", label: "Substack", icon: "✉", url: "https://substack.com/@said115579" },
    { id: "pinterest", label: "Pinterest", icon: "◈", url: "https://www.pinterest.com/slipstich000/" },
    { id: "slipstich", label: "Slipstich.com", icon: "✦", url: "https://slipstich.com/" }
  ]
};
