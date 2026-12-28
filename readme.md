# ZPL GUI Editor V2 ![Status: Development](https://img.shields.io/badge/Status-Development-yellow?style=flat&logo=visualstudiocode&logoColor=white)

<h2 align="center"><a href="https://zpl.retreat896.com">Open the Live Demo</a></h2>

![HTML2ZPL editor preview with an imported shipping label](https://raw.githubusercontent.com/retreat896/Html2ZPL/readme-assets/HomePagePreview.png)

Label previews and ZPL rendering are powered by [zpl-renderer-js](https://github.com/Fabrizz/zpl-renderer-js) from Fabrizz.

![Repo Last Commit](https://img.shields.io/github/last-commit/retreat896/Html2ZPL?style=flat&logo=git&logoColor=white&color=0007d4)
![GitHub contributors](https://img.shields.io/github/contributors/retreat896/Html2ZPL?style=flat&color=blue)
![Repo Language Count](https://img.shields.io/github/languages/count/retreat896/Html2ZPL?style=flat&color=0007d4)

HTML2ZPL is licensed under the [MIT License](LICENSE). Review the [Privacy Policy](PRIVACY.md) for details about local and cloud data handling.

---

## Built with:
![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![Mantine](https://img.shields.io/badge/Mantine-339AF0?style=flat&logo=mantine&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)
![Font Awesome](https://img.shields.io/badge/Font%20Awesome-f7df1e?style=flat&logo=fontawesome&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26.svg?style=flat&logo=HTML5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E.svg?style=flat&logo=JavaScript&logoColor=black)

---

## Quick Links

- [ZPL GUI Editor V2 ](#zpl-gui-editor-v2-)
  - [Built with:](#built-with)
  - [Quick Links](#quick-links)
  - [Overview](#overview)
  - [Live Demo](#live-demo)
  - [Features](#features)
    - [Status Legend](#status-legend)
    - [Label Editor](#label-editor)
    - [Item Management](#item-management)
    - [Import \& Export](#import--export)
    - [ZPL Elements](#zpl-elements)
    - [Saving \& Loading](#saving--loading)
    - [API and Database Integration](#api-and-database-integration)
    - [Other Label Languages](#other-label-languages)
  - [Getting Started](#getting-started)
    - [Prerequisites](#prerequisites)
    - [Installation](#installation)
    - [Usage](#usage)
  - [Project Roadmap Checklist](#project-roadmap-checklist)
  - [Contributing](#contributing)

---

## Overview

HTML2ZPL is an open-source, work-in-progress visual editor for Zebra Programming Language (ZPL) labels. I created it to make designing a label feel more like arranging the printed result than writing printer commands by hand. It brings the canvas, printer preview, label settings, and ZPL export into one browser-based workspace.

The project is under active development and may contain bugs or incomplete features.

---

## Live Demo 

See [Live Demo](https://zpl.retreat896.com) for the current working example of the editor. I would suggest turning off HTML objects in the settings to avoid the overlap of the preview.

## Features

### Status Legend
| Badge                                                                                                              | Status             | Description                                               |
| :----------------------------------------------------------------------------------------------------------------- | :----------------- | :-------------------------------------------------------- |
| ![Not Started](https://img.shields.io/badge/Status-Not_Started-red?style=flat)                                     | **Not Started**    | Feature is planned but work has not yet begun.            |
| ![WIP](https://img.shields.io/badge/Status-WIP-yellow?style=flat)                                                  | **WIP**            | Work is currently in progress.                            |
| ![In Development](https://img.shields.io/badge/Status-In_Development-orange?style=flat&logo=tools&logoColor=white) | **In Development** | Feature is being actively developed and tested.           |
| ![Implemented](https://img.shields.io/badge/Status-Implemented-blue?style=flat)                                    | **Implemented**    | Feature is functional but may require further refinement. |
| ![Complete](https://img.shields.io/badge/Status-Complete-green?style=flat)                                         | **Complete**       | Feature is fully functional and verified.                 |


### Label Editor
![Implemented](https://img.shields.io/badge/Status-Implemented-blue?style=flat)   
- Add and position labels on a canvas **(Implemented)**
- Edit label properties: size, position, options **(Implemented)**
- Live label preview with update on change **(Implemented)**

### Item Management
![Implemented](https://img.shields.io/badge/Status-Implemented-blue?style=flat) 
- Dynamic item creation (multiple items) **(Implemented)**
- Add, remove, and delete items **(Implemented)**
- Item selection & focus **(Implemented)**

### Import & Export
![Implemented](https://img.shields.io/badge/Status-Implemented-blue?style=flat)  
- Import ZPL files (parse & render) **(Implemented)**
- Import ZPL from any file type **(Implemented)**
- Paste raw ZPL text while the label canvas is focused **(Implemented)**
- Import PNG and PDF files as image objects **(Implemented)**
- Export labels to ZPL: copy or download from the ZPL preview **(Implemented)**
- Export rendered labels to PNG and PDF **(Implemented)**
- Support multiple ZPL labels in one imported file **(Implemented)**

### ZPL Elements
![Status: Implemented](https://img.shields.io/badge/Status-Implemented-blue?style=flat)  
- **Text**: render & edit text fields **(Implemented)**  
- **Graphics**: render & edit shapes **(Implemented)**
- **Lines**: horizontal, vertical & diagonal lines **(Implemented)**
- **Images**: render uploaded images **(Implemented)**
- **Barcodes**: Code 128, Code 39, QR Code, and Data Matrix **(Implemented)**
- **Options**: configure ZPL element attributes **(Implemented)**

### Saving & Loading
![Status: Implemented](https://img.shields.io/badge/Status-Implemented-blue?style=flat)  
- Local save & load (browser storage) **(Implemented)**
- Cloud save/load integration **(Implemented)**

### API and Database Integration
![Status: Implemented](https://img.shields.io/badge/Status-Implemented-blue?style=flat)   
- API integration for cloud save/load **(Implemented)** 
- Database integration for cloud save/load **(Implemented)**

### Other Label Languages
![Not Started](https://img.shields.io/badge/Status-Not_Started-red?style=flat)  
- Support for P-Touch Labels **(Not Started)**
- Support for ZPL Labels to be Printed on Legal Size Paper **(Not Started)**

---

## Getting Started

### Prerequisites

Before getting started with Html2ZPL, ensure your runtime environment meets the following requirements:

-   **Server Software:** Node.js 22 LTS or 24 LTS (required by the local SQLite native module)

### Installation

1. **Clone the repository:**

   ```sh
   git clone https://github.com/retreat896/Html2ZPL.git
   cd Html2ZPL
   ```

2. **Install dependencies:**

   Install the application, local API, and frontend packages:

   ```sh
   npm install
   npm install --prefix backend
   npm install --prefix frontend
   ```

### Usage

**Development Server:**

To start the local API and frontend together with hot reload:

```sh
npm run dev
```

The frontend is available at `http://localhost:5173`; the local API runs alongside it.

**Building for Production:**

To create an optimized production build:

```sh
npm run build
```

The built files will be in `frontend/dist`. You can preview the production build locally using:

```sh
npm run preview --prefix frontend
```

## Self-hosting

The repository includes a local React frontend and a Node.js API backed by SQLite. Use Node.js 22 or 24, then install and start the services from the repository root:

```sh
npm install
npm install --prefix backend
npm install --prefix frontend
npm run dev
```

Before using the local API, copy `backend/example.env` to `backend/.env` and replace `SECRET_KEY` with a unique, private value. Local SQLite data is stored in `backend/users.db`. The local API is intended for development; do not expose it directly to the public internet as-is. The alternative Cloudflare Worker implementation is in [`worker/server.js`](worker/server.js) and its D1 adapter is in [`worker/dbd1.js`](worker/dbd1.js).

When deploying the frontend to Cloudflare Pages, use `frontend` as the root directory, `npm run build` as the build command, and `dist` as the output directory. The Node version is pinned to 22 by [`frontend/.nvmrc`](frontend/.nvmrc); Vite 8 does not build on Node 18.

### Preview PNG

The `Build Preview PNG` GitHub Actions workflow builds the frontend on every push, imports a sample ZPL shipping label into the editor in Chromium, and uploads `HomePagePreview.png` as the `preview-png` workflow artifact. On pushes to `main` it also force-pushes the image to the `readme-assets` branch, which is where this README's screenshot is loaded from. To refresh the homepage image locally, build the frontend, start `npm run preview --prefix frontend`, then run `npm run preview:screenshot --prefix frontend`. The script writes `frontend/public/HomePagePreview.png` by default.

---

## Project Roadmap Checklist

-   [x] **`The Begining`**: Implement a basic drag and drop label GUI
-   [x] **`Basic Item Creation`**: Implement some of the base label components such as text, graphic, and barcode.
-   [x] **`Basic Saving`**: Implement Label saving and item saving to "Cloud" using API.
-   [x] **`Basic Export`**: Implement Exporting to ZPL code from HTML Dom.
-   [x] **`Basic Import`**: Implement a way to import ZPL code into HTML.
-   [x] **`API Creation`**: Implement an API to allow users to save and load their labels. 
-   [x] **`Database Integration`**: Implement a database to allow users to save and load their labels.  
-   [x] **`UI Overhaul`**: Implement a flat modern style GUI for the application.
-   [ ] **`Advanced API Integration`**: Add more complex features to the API like user login, OAuth, and more.
-   [x] **`Advanced Saving`**: Implement a project manager to allow saving multiple label sets and storage options.
-   [x] **`Advanced Items`**: Images, lines (including diagonals), and barcodes (Code 128, Code 39, QR Code, Data Matrix).
-   [x] **`Editor Workflow`**: Per-object printer-accurate previews, drag-to-create with grid snapping, and copy/download from the ZPL preview.
-   [ ] **`Custom Items`**: Allow users to build and reuse their own label items.
-   [ ] **`Project Sharing`**: Share projects by link with public/private access (temporarily removed from the editor).
-   [ ] **`Multi-user Editing`**: Let multiple users edit the same project at the same time with live updates.
-   [ ] **`Final UI Design`**: Implement the final UI design for the application.

---

## Contributing


-   ** [Report Issues](https://github.com/retreat896/Html2ZPL/issues)**: Submit bugs found or log feature requests for the project.
-   ** [Submit Pull Requests](https://github.com/retreat896/Html2ZPL/blob/main/CONTRIBUTING.md)**: Review open PRs, and submit your own PRs.

<h2>Contributors</h2>
<br>
<p align="left">
   <a href="https://github.com/retreat896/Html2ZPL/graphs/contributors">
      <img src="https://contrib.rocks/image?repo=retreat896/Html2ZPL">
   </a>
</p>

Label previews and ZPL rendering are powered by [zpl-renderer-js](https://github.com/Fabrizz/zpl-renderer-js) from Fabrizz.

This repository is available under the [MIT License](LICENSE). See the [Privacy Policy](PRIVACY.md) for information about data handling.

---
