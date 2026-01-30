<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/temp/1

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## 🚀 Deployment (Netlify)

This app is configured for easy deployment on Netlify.

### Option 1: Drag & Drop
1. Run `npm run build` locally.
2. Login to [Netlify Drop](https://app.netlify.com/drop).
3. Drag and drop the `dist` folder into the upload area.
4. Your site will be live instantly!

### Option 2: Git Integration (Recommended)
1. Push your code to GitHub/GitLab/Bitbucket.
2. Login to Netlify and click "New site from Git".
3. Select your repository.
4. Netlify will detect the settings automatically (thanks to `netlify.toml`).
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Click **Deploy site**.

**Note:** Since this is a local-first PWA, all data is stored on the device. Ensure HTTPS is enabled (default on Netlify) for PWA features to work.
