# Stage 1: Employee records

## Scope

Build the first stage of an Arabic, right-to-left military base HR app. Stage 1 provides a MongoDB employee data model, an Express REST API using MVC, and Vue pages to add, view, and edit an employee. Search, grouping, dashboards, and report export belong to later stages.

## Project structure

The application has three top-level directories: `forntend/` (spelled as requested), `backend/`, and `uploads/`. Existing repository documents may remain at the root. The frontend uses Vue 3, Vue Router, and Vite. The backend uses Express, Mongoose, and Multer. The MongoDB connection string and HTTP port come from environment variables. Uploaded images are stored under `uploads/` and served by the backend.

## Employee data

One employee document contains the sample's basic details (rank, name, military ID, seniority ID, national ID, birth/employment/latest-promotion dates, height, weight, phones, image), social details (marital status, religion, male/female offspring, address), qualifications (class, specialty, military and civil courses, four certificate flags, promotion and language evaluations), periodic reports, travel/assignments, previous positions, penalties, health description/status, and notes. Repeating records use arrays of subdocuments. Dates use ISO date values in the API and database; the UI accepts and displays localized dates. Phone and identity values remain strings to preserve leading zeroes and Arabic suffixes.

Rank is restricted to the eight ranks in the sample: لواء, عميد, عقيد, مقدم, رائد, نقيب, ملازم اول, ملازم. The backend owns rank weights; the frontend obtains the options from the API. The employee's name, rank, and military ID are required. Military ID is unique. National and seniority IDs are optional and unique when provided. Numeric counts and grades are validated where the sample gives numeric values.

## API and backend

Routes call controllers, controllers use the Employee Mongoose model, and error middleware returns consistent JSON errors. `GET /api/ranks` returns rank labels and weights. `POST /api/employees` creates a record; `GET /api/employees/:id` loads it; `PUT /api/employees/:id` replaces editable fields. `POST /api/uploads/images` accepts one image with type and size limits and returns its URL. Stage 1 includes no employee listing or deletion. The API rejects invalid IDs, invalid documents, duplicate IDs, and unsupported uploads with clear Arabic error messages.

## Frontend

The interface is entirely Arabic and RTL. Routes are `/employees/new`, `/employees/:id`, and `/employees/:id/edit`. The add and edit pages share one form, grouped into the sample's sections. Array sections allow adding and removing entries. The rank control is a dropdown. The image control previews the selected image and uploads it when saving. The view page presents all recorded fields and an edit action. Forms show required-field, server, loading, and save states in Arabic. A successful create opens the new employee's view page; a successful edit returns to that view page.

## Verification

Backend tests cover model validation and create/read/update API behavior, including duplicate military IDs and malformed input. Frontend checks cover form data mapping, repeated fields, and the main add/edit/view flow. Run the builds and tests, then manually inspect RTL layout and an image upload against a local MongoDB instance when available.
