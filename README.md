# TaskFlow — To-Do List

A responsive, browser-based task manager built with **HTML, CSS and vanilla JavaScript**.

## Features
- Add tasks with a category, due date and priority.
- Mark tasks as completed or reopen them.
- Delete individual tasks or clear all completed tasks.
- Filter by All, Today, Upcoming and Completed.
- Search by task title or category.
- Sort by due date, recently added or priority.
- Dashboard cards and a daily progress indicator.
- Automatically saves tasks in browser `localStorage`.
- Responsive layout for desktop, tablet and mobile.

## Run locally
1. Download and extract the ZIP file.
2. Open the `TaskFlow` folder in Visual Studio Code.
3. Open `index.html` in a browser.

For a smoother development experience, install the **Live Server** extension in VS Code, right-click `index.html`, and select **Open with Live Server**.

No build tools, backend, package installation or API keys are required.

## Project structure
```text
TaskFlow/
├── index.html   # Page structure
├── style.css    # Layout, colors and responsive styling
├── script.js    # Task functionality and local storage
└── README.md    # Project documentation
```

## Git quick start
Open the VS Code terminal inside this folder and run:

```bash
git init
git add .
git commit -m "Build TaskFlow task manager"
```

Create an empty repository named `TaskFlow` on GitHub, then connect and push:

```bash
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/TaskFlow.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username.

## Notes
- Tasks are stored in the browser on the current device and browser profile. They are not synced to other devices.
- The initial sample tasks appear only on the first visit. You can delete them.
- Google Fonts are loaded from the internet; the site still works with fallback fonts if unavailable.

## Learning ideas
Try adding task editing, dark mode, category filters or export-to-CSV as future improvements. Commit each feature separately to practise Git history.
