# Danyal Shah’s portfolio

A build-free, two-page portfolio for GitHub Pages. Open `index.html` directly or run `python -m http.server 8000` from this directory and visit http://localhost:8000. The site includes the Study Sphere video link, an illustrated walkthrough, project descriptions, the research question, experience, both CVs and contact links. The theme follows the visitor’s OS and can be changed from the header.

## Deploy to GitHub Pages

1. Sign in to the **Danyal-Shah-tech** GitHub account. Create an empty public repository named **Danyal-Shah-tech.github.io**. If it already exists, inspect its contents before using it.
2. Extract this archive and open a terminal in the folder containing `index.html`. Run:
   ```sh
   git init -b main
   git add .
   git commit -m "Add Danyal Shah portfolio"
   git remote add origin https://github.com/Danyal-Shah-tech/Danyal-Shah-tech.github.io.git
   git push -u origin main
   ```
3. In the repository, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
4. Open **Actions → Publish portfolio → Run workflow** and choose **main**. Further pushes to main deploy automatically.
5. After the run passes, open **https://danyal-shah-tech.github.io/** and check both CV download links and the demo.

## Content and maintenance

Update the project descriptions in `index.html` and the Study Sphere walkthrough in `study-sphere.html`. CV download files belong in `assets/`. Keep the names in the links aligned with replacements. Only the files staged by the workflow are deployed.

The project’s original Android screens come from chapter 6 of Danyal Shah and Muhammad Talal Hassan’s Study Sphere final-year report. The COMSATS project register links to the original demonstration. Fonts are bundled under the included SIL Open Font Licenses. The main page uses an editorial grid, the authentic dark and light app screens, and two light/dark portfolio themes.

[University project record](https://cdc.cuiwah.edu.pk/Event/Project/9233) · [Video demo](https://www.youtube.com/watch?v=IlrLBcQi86M) · [GitHub](https://github.com/Danyal-Shah-tech) · [LinkedIn](https://www.linkedin.com/in/danyal-shah-cs/)
