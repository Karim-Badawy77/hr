# Employee Stage 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver an Arabic employee record app with create, view, edit, image upload, and soft delete.

**Architecture:** Express routes call controllers backed by one Mongoose employee model. Vue pages share a form and API client. Uploaded images live in the root `uploads/` directory.

**Tech Stack:** Node.js, Express, MongoDB, Mongoose, Multer, Vue 3, Vue Router, Vite, Vitest, Supertest.

**Spec:** `docs/superpowers/specs/2026-10-30-employee-stage-1-design.md`

## Global Constraints

- Application directories are `frontend/`, `backend/`, and `uploads/`.
- Use one root `package.json` with workspaces and one root `.gitignore`; do not add nested manifests or ignore files.
- Every employee has at most one image. Replacement uploads use the employee military ID at the start of a unique filename and remove the previous file only after success.
- API routes use `/hr`, including ranks, employees, and image upload.
- All visible interface copy and API error messages are Arabic; frontend document direction is RTL.
- Employee deletion sets `deletedAt`; deleted records return 404 for reads, updates, and repeat deletes.
- Only stage 1 is implemented. No dashboard, employee listing, search, grouping, or report export.
- Existing `data sample.md` is reference data and must not be overwritten.

## File map

- `backend/src/models/employee.js`: schema, subdocuments, rank values, validation, soft-delete field.
- `backend/src/controllers/employees.js`: create, read, update, soft delete.
- `backend/src/routes/hr.js`: endpoint mapping, ranks, image upload.
- `backend/src/middleware/errors.js`: Arabic JSON error handling.
- `backend/src/app.js`, `backend/src/server.js`: Express setup and Mongo connection.
- `backend/test/employee.test.js`: schema and route behavior.
- `frontend/src/api/employees.js`: requests and error parsing.
- `frontend/src/components/EmployeeForm.vue`: shared grouped form with repeated fields.
- `frontend/src/views/EmployeeEditor.vue`: add/edit loading, upload, save.
- `frontend/src/views/EmployeeDetails.vue`: view, delete confirmation, deleted state.
- `frontend/src/router.js`, `frontend/src/App.vue`, `frontend/src/style.css`: navigation and Arabic RTL shell.
- `frontend/src/__tests__/employee-flow.test.js`: form mapping and route flow.
- `uploads/.gitkeep`: directory placeholder; images ignored by Git.

---

### Task 1: Backend schema and validation

**Files:** Create root `package.json`, root `.gitignore`, `backend/src/models/employee.js`, `backend/test/model.test.js`, and `backend/.env.example`.

**Interfaces:** Produce `Employee` Mongoose model and `RANKS` ordered array `{ label, weight }`. Fields follow the spec and sample; `deletedAt` defaults to `null`.

- [ ] Write a model test that validates a minimal record `{name:'أحمد محمد', rank:'ملازم اول', milId:'180152'}` and rejects a missing name and a rank outside `RANKS`.
- [ ] Run `npm test -- --run test/model.test.js` in `backend/` and confirm failure before implementation.
- [ ] Define nested schemas for course `{name, achievedAt, grade}`, promotion evaluation `{name,date,grade}`, language evaluation `{lang,grade}`, report `{from,to,direct,approved,degree}`, travel `{country,cause,from,to}`, previous position `{position,startAt}`, and penalty `{penalty,date}`. Define the top-level fields from the spec with required name/rank/milId, sparse unique optional identity values, numeric minima, and timestamps.
- [ ] Run the model test and confirm it passes. Commit the task.

### Task 2: REST API and soft deletion

**Files:** Create `backend/src/controllers/employees.js`, `backend/src/routes/hr.js`, `backend/src/middleware/errors.js`, `backend/src/app.js`, `backend/src/server.js`, `backend/test/employee.test.js`.

**Interfaces:** `createApp()` returns an Express app; `GET /hr/ranks` returns `RANKS`; `POST /hr/employees` returns 201 and employee; `GET /hr/employees/:id` returns employee; `PUT /hr/employees/:id` returns updated employee; `DELETE /hr/employees/:id` returns success. Controllers never expose records where `deletedAt` is set.

- [ ] Write Supertest route tests using an isolated test MongoDB connection for create/read/update/delete, invalid ObjectId, duplicate `milId`, and 404 after deletion. Assert `deletedAt` exists in the database after DELETE.
- [ ] Run `npm test -- --run test/employee.test.js` and confirm failure before implementation.
- [ ] Implement routes and controllers. Use `findOne({ _id:id, deletedAt:null })` for reads and updates, and an atomic `findOneAndUpdate` for deletion. Validate IDs, reject unknown fields, and map Mongoose validation/duplicate errors to Arabic JSON errors.
- [ ] Run backend tests and confirm they pass. Commit the task.

### Task 3: Image upload

**Files:** Modify `backend/src/routes/hr.js`, `backend/src/app.js`, `backend/test/employee.test.js`; create `uploads/.gitkeep`.

**Interfaces:** `POST /hr/employees/:id/image` accepts multipart field `image`, updates the employee's single image, and returns `{url}`. Backend serves uploaded files from `/uploads/<filename>`.

- [ ] Write tests for an accepted PNG/JPEG/WebP image, unsupported MIME type, over-limit file, military ID filename prefix, and replacement removing the prior file only after success.
- [ ] Run focused tests and confirm failure before implementation.
- [ ] Add Multer storage with generated filenames beginning with the employee military ID, a 5 MB limit, and MIME filtering. Associate each upload with its employee; on replacement retain the prior file until database update succeeds, then remove it. Serve `/uploads` statically. Exclude uploaded files from Git.
- [ ] Run tests and confirm they pass. Commit the task.

### Task 4: Vue shell and API client

**Files:** Modify root `package.json`; create `frontend/index.html`, `frontend/vite.config.js`, `frontend/src/main.js`, `frontend/src/App.vue`, `frontend/src/router.js`, `frontend/src/api/employees.js`, `frontend/src/style.css`, root `.env.example`, and `frontend/src/__tests__/api.test.js`.

**Interfaces:** API functions `getRanks()`, `createEmployee(data)`, `getEmployee(id)`, `updateEmployee(id,data)`, `deleteEmployee(id)`, `uploadImage(file)`. Routes `/employees/new`, `/employees/:id`, `/employees/:id/edit`.

- [ ] Test API client URL construction and Arabic server-error extraction with mocked `fetch`; confirm tests fail.
- [ ] Configure root npm workspaces and scripts for backend and frontend; scaffold Vue/Vite, RTL document, router, common shell, API base URL from `VITE_API_BASE_URL`, and API client. Keep exactly one root manifest and ignore file.
- [ ] Run frontend tests and build; confirm success. Commit the task.

### Task 5: Shared employee form and editor

**Files:** Create `frontend/src/components/EmployeeForm.vue`, `frontend/src/views/EmployeeEditor.vue`, `frontend/src/__tests__/form.test.js`; modify `frontend/src/router.js`.

**Interfaces:** `EmployeeForm` accepts employee draft and rank options and emits save with normalized data and selected image. Editor loads ranks, loads employee for edit, uploads image if selected, saves through API, and navigates to details.

- [ ] Write component tests for required name/rank/military ID, rank dropdown options, add/remove controls for every repeated section, and date conversion. Confirm tests fail.
- [ ] Implement grouped Arabic sections for all sample fields, shared add/edit behavior, image preview, loading/error/save states, and navigation after save.
- [ ] Run component tests and build; confirm success. Commit the task.

### Task 6: Details and soft-delete UX

**Files:** Create `frontend/src/views/EmployeeDetails.vue`, `frontend/src/__tests__/employee-flow.test.js`; modify `frontend/src/router.js` and `frontend/src/style.css`.

**Interfaces:** Details page shows all employee fields, edit link, delete button, confirmation, and deleted state with add link.

- [ ] Write tests for details rendering, canceling deletion, confirming deletion, and a 404/deleted state. Confirm tests fail.
- [ ] Implement details view and responsive Arabic RTL styling across form and details pages.
- [ ] Run tests and production build; confirm success. Commit the task.

### Task 7: End-to-end verification and instructions

**Files:** Create root `README.md`; update example environment files if needed.

- [ ] Run backend and frontend test suites and builds, recording exact results.
- [ ] With MongoDB available, run the app and exercise create, view, edit, image upload, and soft delete through the UI; verify direct GET after deletion returns 404. If MongoDB is unavailable, state this limit explicitly.
- [ ] Document installation, environment variables, database startup, development commands, API routes, and stage boundaries in Arabic in `README.md`.
- [ ] Check Git diff for accidental sample-data changes and generated uploads; commit the documentation and final fixes.
