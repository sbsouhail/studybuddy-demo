# StudyBuddy

Paste your course notes, get a 10-question quiz with explanations. Built with Google AI Studio from one prompt at the Vibe Coding workshop.

## The prompt that built it

```
Build a web app called StudyBuddy for university students. They paste their course notes, and the AI creates a 10-question multiple-choice quiz using only facts from the notes, with a short explanation for each answer. Show the score at the end. Clean, friendly, mobile-friendly design, in French and English.
```

## Remix it

- **In Google AI Studio:** Build › + menu › Import from GitHub, then paste this repo's link.
- **In Bolt:** import this repo from GitHub.
- **On your laptop:**
  1. `npm install`
  2. Copy `.env.example` to `.env` and set your own `GEMINI_API_KEY` (free in AI Studio › Get API key).
  3. `npm run dev`, then open http://localhost:3000

Starter kit with prompts, tools and ideas: [vibe-coding-starter](https://github.com/sbsouhail/vibe-coding-starter)
