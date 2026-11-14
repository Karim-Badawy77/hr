# Stage 2 Employee Directory and Groups Implementation Plan

**Goal** Build the Arabic employee directory, recent employee activity page, and saved mission and course rosters.

**Architecture** Extend the Express HR API with a paginated directory and a dedicated group model. Add Vue directory and group views that reuse the existing employee profile routes.

**Tech stack** Express, Mongoose, MongoDB, Vue, Vue Router, and Node's test runner.

**Spec** [Stage 2 design](../specs/2026-11-12-employee-stage-2-design.md)

### 1. Allow repeated seniority IDs

- [ ] Update `backend/src/models/employee.js` to remove uniqueness from `seniorityId`.
- [ ] Add `backend/src/services/migrate-employee-indexes.js` and call it from `backend/src/server.js` after connecting and before accepting requests. Inspect the employee indexes and drop only a unique index whose entire key is `{ seniorityId: 1 }`. Handle a missing collection or an index already dropped by another instance as a successful no-op. Surface other migration errors.
- [ ] Verify against an existing test database that the migration can run twice, two employees can share seniority, and duplicate military IDs still fail.

### 2. Add directory queries

- [ ] Add `backend/src/controllers/directory.js` and register `GET /hr/directory` and `GET /hr/directory/filters` in `backend/src/routes/hr.js`. Keep `GET /hr/employees` available with its existing response.
- [ ] Accept `q`, repeated rank, governorate, college, class and specialty parameters, the four optional qualification booleans, `sort`, `direction`, and `page`. Validate query types and sort keys. Search literal text, normalize Arabic and Western digits, and require `deletedAt: null`.
- [ ] Return `{ items, total, page, pageSize }` with only the roster fields specified in the design. Default omitted sort parameters to `sort=milId&direction=asc` for unfiltered, searched, and filtered results. Use numeric ordering for digit sequences, sort before pagination, place missing sort values last, and use the military ID as a tie-breaker. Return Stage 1 reference values and distinct active class and specialty values from the filters endpoint.
- [ ] Verify Arabic and numeric searches, combined filters, qualification defaults for older records, numeric military ID ordering, and consistency of pages and result counts.

### 3. Add the group model and API

- [ ] Create `backend/src/models/group.js` with a dedicated Mongoose `Group` schema. Require trimmed `name` and `description` strings. Define `memberIds` as employee ObjectId references, add timestamps, and index `deletedAt` with a default of `null`.
- [ ] Implement `backend/src/controllers/groups.js` and register list, create, detail, metadata update, and delete routes under `/hr/groups`. Add `POST /hr/groups/:id/members` for a batch of employee IDs and `DELETE /hr/groups/:id/members/:employeeId` for removal.
- [ ] Deduplicate and validate member IDs before creation or addition. Reject the whole request if any ID is invalid or refers to an inactive employee. Use `$addToSet` with `$each` and `$pull` for atomic membership changes. Compute `memberCount` from the same active employee predicate used for roster rows.
- [ ] Soft-delete with `Group.findOneAndUpdate({ _id: id, deletedAt: null }, { $set: { deletedAt: new Date() } })`. Apply the active predicate to reads and all mutations. Return 404 for a missing or deleted group. Retain metadata and membership in MongoDB.
- [ ] Verify repeated additions, invalid batches, active member counts, and removal. After soft deletion, verify the group disappears from the list and detail, edits, and membership mutations return 404. Read the underlying MongoDB record to confirm metadata and member IDs were retained.

### 4. Wire up the Vue workflow

- [ ] Add `frontend/src/views/EmployeeDirectory.vue`, `GroupList.vue`, and `GroupDetails.vue`, with API calls under `frontend/src/api/`. Update `frontend/src/router.js` so the home page opens the directory and existing employee profile routes still resolve.
- [ ] Put search, filters, sorting, and page in directory route state. Keep selected employee IDs across pages of the same filtered set, clear them on a search or filter change, and preserve selection on a failed save.
- [ ] Provide Arabic RTL forms for group creation and metadata edits, a roster with profile links and removal controls, and a confirmation action for soft deletion. Support adding employees to an existing group or creating one from the directory selection.
- [ ] Run `npm test` and `npm run build`. In the app, filter and select employees across pages, create a group, reopen it, edit its name and membership, and soft-delete it. Check that employee profiles remain available and back navigation restores directory filters.

### 5. Add recent employee activity

- [ ] Register `GET /hr/directory/activity` in `backend/src/routes/hr.js`. Support `range=day|week|custom`, optional `page`, and ISO timestamps with explicit offsets in `from` and `to` for custom ranges. Capture the current time once per request for the rolling 24-hour and seven-day presets. Return 400 for an invalid preset, missing or invalid bounds, or a custom end at or before its start.
- [ ] In `backend/src/controllers/directory.js`, accept repeated `type=created` and `type=modified` parameters. Default to both when omitted and reject unknown values. Select active employees where at least one selected activity type falls at or after the start and before the end. Use `createdAt` for Created and `updatedAt` for Modified when `updatedAt > createdAt`. Return the paginated directory response with both timestamps included. Reuse ascending military ID sorting and return each matching employee once.
- [ ] Add `frontend/src/views/EmployeeActivity.vue`, a route at `/employees/activity`, and a navigation link. Default to Last day and offer Last week and a custom start and end in Cairo time. Display both timestamps, employee profile links, result count, and pagination. Reset to page one when the interval changes and show Arabic loading, empty, validation, and retry states.
- [ ] Add independent Created and Modified checkboxes, both checked by default. Reset pagination when either changes. If neither is checked, show an Arabic prompt to select an activity type and skip the API request.
- [ ] Verify the default numeric military ID order for initial, searched, and filtered directory results, including IDs `2` and `10`. Verify both time presets, custom interval boundaries, each checkbox alone, both checked, and neither checked. Confirm that a newly created record with equal timestamps matches only Created, both matching activities produce one row, and soft-deleted employees are excluded. Verify the activity page opens from navigation and its profile links resolve.
