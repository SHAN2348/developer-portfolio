# Developer Portfolio: Dynamic Full-Stack Template

A developer portfolio with a public site and a private admin panel. Everything you see on the public site (hero, about, projects, skills, education, experience, certifications, achievements, resume, contact details, and section titles) is stored in MongoDB and edited from the admin panel. You never need to change code to update your content.

The public site has a glass-style design with floating 3D icons in the side margins, a footer with contact cards, and a visitor counter. The admin panel shows visitors, contact messages, and an editor for every section.

This README explains how the project is built, how to run it on your own machine, and how to make it yours.

---

## What's included

**Public site (React + Vite)**

- Hero with a greeting for visitors (`Hello {name}, welcome to my portfolio`)
- About, Projects, Skills, Education, Experience, Certifications, Achievements, Resume, and Contact sections
- Sections appear only when published in the admin panel, and the navbar updates to match
- Project cards with cover images, tech tags, and live and GitHub links
- Certificates and resume shown as embedded PDFs
- Contact form that stores messages in the database
- Visitor tracking (total visits and unique visitors)
- Scroll-reveal animations and floating 3D decorations (hidden on screens narrower than 1300px)

**Admin panel (protected by login)**

- Dashboard with visitor totals, recent visitors, unread messages, and section status
- Visitors page with a search filter
- Messages inbox with All and Unread filters, mark-as-read, reply by email, and delete
- Editors for Hero, About, Projects (with image upload), Skills, Education, Experience, Certifications (PDF upload), Achievements, Resume (PDF upload), and Contact
- Sections page to rename section titles, show or hide sections, and create missing ones

**Backend (FastAPI + MongoDB)**

- JWT login for the admin (30-minute tokens, passwords hashed with Argon2)
- Public read-only endpoints and protected admin endpoints for every section
- File uploads to Cloudinary with file-type checks on the file's content (not just its name)
- Input validation with Pydantic, including clear error messages

---

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, Vite, React Router 7, Axios |
| Backend | FastAPI, PyMongo (async), Pydantic 2, PyJWT, pwdlib (Argon2) |
| Database | MongoDB Atlas (free tier is enough) |
| File storage | Cloudinary (images and PDFs) |
| Design | CSS custom properties, glassmorphism (`backdrop-filter`), keyframe animations, transparent WebP 3D icons |

---

## Project structure

```
developer-portfolio/
├── backend/
│   ├── .env.example          # copy to .env and fill in your values
│   ├── requirements.txt
│   ├── create_admin.py       # creates your first admin account
│   └── app/
│       ├── main.py           # app setup, CORS, routers
│       ├── api/routes/       # one file per resource (projects, skills, contact, ...)
│       ├── core/             # JWT, password hashing, admin dependency, Cloudinary config
│       ├── db/               # MongoDB connection
│       ├── models/
│       ├── schemas/          # Pydantic request and response models
│       └── services/         # database logic used by the routes
└── frontend/
    ├── index.html
    ├── package.json
    └── src/
        ├── App.jsx           # all routes
        ├── pages/            # PortfolioPage, admin pages
        ├── sections/         # one component per public section
        ├── components/
        │   ├── admin/        # generic editors and the image and PDF controls
        │   ├── common/       # background, scroll reveal
        │   └── layout/       # navbar and footer
        ├── config/adminEditors/  # field definitions for each admin editor
        ├── services/         # API calls (api.js is the shared Axios client)
        ├── styles/           # CSS per area
        └── assets/3d/        # transparent WebP icons used as decorations
```

---

## Prerequisites

- **Python 3.12** (the version this project was built with)
- **Node.js** (version 22 or newer recommended)
- A **MongoDB Atlas** account (free) for the database
- A **Cloudinary** account (free) for images and PDFs
- Git (optional; you can also download the ZIP from GitHub)

---

## Quick start

### 1. Get the code

Download the ZIP from GitHub and unzip it, or clone the repository:

```bash
git clone https://github.com/<your-username>/developer-portfolio.git
cd developer-portfolio
```

### 2. Set up MongoDB Atlas

1. Create a free cluster on MongoDB Atlas.
2. Under **Database Access**, create a database user with a password.
3. Under **Network Access**, allow your IP address (or `0.0.0.0/0` while developing).
4. Under **Connect**, choose **Drivers** and copy the connection string. It looks like `mongodb+srv://user:password@cluster.mongodb.net/`.

### 3. Set up Cloudinary

1. Sign in to Cloudinary and open the **Dashboard**.
2. Copy the **Cloud name**, **API key**, and **API secret**.

The backend stores files in these folders: `developer-portfolio/projects` (project images), `developer-portfolio/certificates` (certificate PDFs), and `developer-portfolio/resumes` (resume PDFs). Cloudinary creates them automatically.

### 4. Configure and run the backend

From the project root:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

- **Windows (PowerShell):** `.\venv\Scripts\Activate.ps1`
- **macOS / Linux:** `source venv/bin/activate`

Install the packages:

```bash
pip install -r requirements.txt
```

Create your settings file. Copy `.env.example` to `.env` (on Windows you can use `copy .env.example .env`) and fill in the values:

```env
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/
DATABASE_NAME=developer_portfolio

JWT_SECRET_KEY=replace-with-a-long-random-string
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

To generate a strong `JWT_SECRET_KEY`, run:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Create your admin account (you will be asked for a username and password):

```bash
python create_admin.py
```

Start the API:

```bash
uvicorn app.main:app --reload
```

Check that it works:

- Health check: http://127.0.0.1:8000/api/health
- API documentation: http://127.0.0.1:8000/docs

You should see `"status": "healthy"` on the health page.

### 5. Run the frontend

Open a second terminal in the project root:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173/ for the welcome page, or http://localhost:5173/portfolio for the portfolio.

### 6. Fill in your content

1. Open http://localhost:5173/admin/login and sign in.
2. Go to **Hero** and add your name, role, summary, and button label.
3. Fill in **About**, **Skills**, **Education**, **Experience**, **Achievements**, **Projects**, **Certifications**, **Resume**, and **Contact**.
4. Go to **Sections** and check that each section you want is published. The public site only shows published sections, and the navbar follows the same rule.
5. Open http://localhost:5173/portfolio and check the result.

You never need to edit code for content changes. Everything in the admin panel saves to the database right away.

---

## How the data works

- **One collection for sections.** The `portfolio_sections` collection holds one record per section type (`hero`, `about`, `projects`, `skills`, `education`, `experience`, `certifications`, `achievements`, `resume`, `contact`). Each record has a title, a visibility flag (`is_published`), a display order, and a content object.
- **Public endpoints show only published data.** The admin endpoints return everything, including unpublished items.
- **Contact details** are stored as a single record. The public Contact section and the footer read from it.
- **Projects, visits, and contact messages** each have their own collection.
- **Updating a section replaces its whole content object,** so the admin editor sends the complete content each time. You don't need to think about this when using the admin panel.

### Main API endpoints

| Resource | Public | Admin (needs token) |
|---|---|---|
| Sections | `GET /api/portfolio-sections/` | `GET /api/portfolio-sections/admin`, `POST`, `PATCH /{id}`, `DELETE /{id}` |
| Projects | `GET /api/projects/` | `POST`, `PATCH /{id}`, `DELETE /{id}`, `PUT /{id}/image`, `DELETE /{id}/image` |
| Skills, Education, Experience, Achievements | `GET /api/{resource}/` | `GET /admin`, `POST`, `PATCH /{id}`, `DELETE /{id}` |
| Certifications, Resumes | `GET /api/{resource}/` | Same, plus `PUT /{id}/pdf` for PDF upload |
| Contact details | `GET /api/contact/` | `PATCH /api/contact/` |
| Contact messages | `POST /api/contact-messages/` | `GET /admin`, `PATCH /{id}/read`, `DELETE /{id}` |
| Visits | `POST /api/visits/` | `GET /api/visits/admin` |
| Login | | `POST /api/auth/login` |

The interactive docs at `/docs` show every endpoint with its fields.

---

## Visitor tracking

The public site records one visit each time the portfolio loads. The admin dashboard shows:

- Total visits
- Unique visitors (each visitor enters a name, and names are counted without regard to capitalization)
- A list of recent visits with names

---

## Customizing it for yourself

1. **Replace the content.** Fill in every section from the admin panel.
2. **Change the greeting and titles.** Use the **Sections** page to rename a section's heading.
3. **Replace the 3D icons.** Put your own transparent WebP files in `frontend/src/assets/3d/`, and update the `import` lines in the section components.
4. **Change the colors.** Edit the CSS variables at the top of `frontend/src/index.css` and the theme in `styles/`.
5. **Change the API address for deployment.** Edit `frontend/src/services/api.js` and set `API_BASE_URL` to your backend's public address.
6. **Set the production origin.** Add your frontend's live address to `FRONTEND_ORIGINS` in `backend/.env`, separated by commas.

---

## Making 3D icons

The side decorations are transparent WebP images on a white background. To make your own:

1. Generate an image of the icon on a plain white background with an AI image tool.
2. Remove the white background. The method used here: treat any pixel close to white as transparent, then crop to the icon's edges.
3. Save as WebP at around 700 px wide.

Keep the same file names as the ones this project uses, or update the imports.

---

## Deployment notes

- **Backend:** host the FastAPI app on a service that runs Python (for example Render or Railway). Set the same environment variables there. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
- **Frontend:** build with `npm run build` and host the `dist` folder on Netlify, Vercel, or Cloudflare Pages. Set the API address in `api.js` before building.
- **Routing:** the frontend uses client-side routes (`/portfolio`, `/admin/...`). Configure your host to send all paths to `index.html`.
- **Secrets:** never commit `backend/.env`. The `.gitignore` already excludes it.

---

## Security notes

- Passwords are hashed with Argon2. The admin token expires after 30 minutes.
- Uploads are checked by their content (magic bytes), so renamed files are rejected.
- The admin token is stored in the browser's `localStorage`. This is convenient, but it is exposed to any script running on the page. For a higher-security setup, use an HTTP-only cookie.
- Use a long random `JWT_SECRET_KEY` and never reuse the sample value.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `Network Error` or `ERR_CONNECTION_REFUSED` in the browser | The backend isn't running. Start it with `uvicorn app.main:app --reload` from the `backend` folder. |
| `MONGODB_URI is missing from .env` | Check that `backend/.env` exists and has the value filled in. |
| Public page is empty | Check that the sections are published on the **Sections** page, and that you added content. |
| Admin login fails | Run `python create_admin.py` again with a new username. Check the username and password. |
| Uploads fail with a 400 error | Check the file type. Images must be JPEG, PNG, or WebP, and PDFs must be real PDFs, under 5 MB. |
| Icons missing | Check that the files are in `frontend/src/assets/3d/` and that the file names match the imports. |
| Icons hidden on your screen | Decorations appear only on screens 1300px wide or more. |

---

## How this project was built

This portfolio was built in stages, one feature at a time. Each stage was tested before the next:

1. **Backend foundation:** FastAPI app, MongoDB connection, health check, and CORS.
2. **Public content:** one endpoint per resource, starting with the sections, then projects, skills, education, experience, certifications, achievements, and resumes.
3. **Admin security:** admin accounts with hashed passwords, JWT login, and protected routes.
4. **Admin editors:** a generic editor for list-based sections, then single-section editors for the hero and about, and PDF editors for certificates and resumes.
5. **Visitor tracking and contact messages:** visits recorded when the page loads, and a contact form that stores messages.
6. **Design:** a glass-style theme, scroll animations, a sidebar navbar, and the floating 3D icons.
7. **Admin control:** section titles and visibility editable from the admin panel, and the navbar and footer driven by the data.

The main lessons from building it:

- Check the actual backend code before writing frontend code. Documentation and handover notes can be out of date.
- Keep every visible text, image, and visibility flag in the database so the portfolio can be changed without code.
- When an update replaces a whole object, send the complete object from the editor.
- Set the `Content-Type` header to `undefined` on file uploads so the browser can add the correct boundary.

---

## License

Choose a license for your project (MIT is a common choice) and add a `LICENSE` file.
