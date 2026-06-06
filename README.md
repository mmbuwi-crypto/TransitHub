# TransitHub

A small React + Vite demo for TransitHub (booking & tracking). This project is set up for local development and GitHub Pages deployment.

## Run locally

```bash
npm install
npm run dev
```

## Deploy to GitHub Pages (quick)

1. Create a new GitHub repository and push this project to it (create `main` branch).
2. The repository already includes a GitHub Actions workflow at `.github/workflows/deploy.yml` that will build and deploy to GitHub Pages on every push to `main`.

Steps to push:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

GitHub Actions will run and publish the `dist` folder to the `gh-pages` branch via the action. Pages will be available at `https://<your-username>.github.io/<your-repo>/`.

## Alternative: Use `gh-pages` npm package

Install and run locally:

```bash
npm install -D gh-pages
npm run build
npx gh-pages -d dist
```

Replace `<your-username>/<your-repo>` above with your GitHub account and repository.
