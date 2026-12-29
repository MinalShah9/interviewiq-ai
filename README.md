# InterviewIQ.AI — Interview Preparation Prototype

A browser-based placement preparation prototype with aptitude practice, technical and non-technical question sets, a resume builder interface, and mock-interview practice with feedback screens.

## Live demo
After publishing with GitHub Pages, the URL will be:
`https://YOUR-GITHUB-USERNAME.github.io/interviewiq-ai/`

## Publish with GitHub Pages
1. Sign in to GitHub and create a **public** repository named `interviewiq-ai`.
2. Choose **Add file → Upload files** and upload `index.html`, `styles.css`, `app.js`, the `assets` folder, and this README. Keep the folder structure unchanged.
3. Commit the files to the `main` branch.
4. Open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.
5. Wait for GitHub Pages to publish, then open the URL shown in Settings → Pages. Test it in an Incognito window before sharing.

## Important project limitations
- This is a front-end prototype. Account/profile data is stored in browser `localStorage`; it is not a secure multi-user account system.
- The current source does not implement Google OAuth. Do not advertise Google sign-in as working.
- AI-specific calls in this source depend on `window.claude`, an environment-specific capability. Outside that environment, the app falls back to built-in questions and heuristic scoring. Do not claim a production AI backend.
- Do not enter real passwords or sensitive personal information.

## Files
- `index.html` — app entry point
- `styles.css` — styling
- `app.js` — client-side app logic and sample question banks
- `assets/assistant.jpg` — assistant image
