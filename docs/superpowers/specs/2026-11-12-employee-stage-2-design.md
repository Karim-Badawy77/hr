# Stage 2 employee directory and groups

The Arabic, right-to-left employee directory opens from the app home page. HR can find employees, open existing profiles, or select employees for a saved mission or course roster. Groups have their own view with links to each roster.

## Employee directory

- Search by partial Arabic name, military ID, or seniority ID. Match Arabic and Western digits in numeric searches. Keep IDs as strings so leading zeros are preserved.
- Filter by rank, governorate, college, graduating class, and specialty. Match any selected value within a field and require a match across all selected fields. Each of the four qualification flags has independent yes, no, and any settings. Treat older records with an absent flag as false, consistent with Stage 1 defaults.
- Default the directory and all search and filter results to military ID ascending. Apply numeric ordering to digit sequences. Users can explicitly choose another sort by rank, name, military ID, seniority ID, or latest promotion date. Use the Stage 1 rank order for rank sorting and the unique military ID to break ties. Place missing sort values last.
- Show rank, name, military ID, seniority ID, class, and specialty. Show a result count, removable filter chips, and pagination. Restore the directory state when returning from an employee profile.
- Select employees across pages of the current result set. Show the selected count and offer a way to clear the selection. Clear selection when the search or filters change, and retain it when changing sort or page. Add selected employees to an existing group or create a group with those employees in one action.

## Recent employee activity

Add a separate Arabic, right-to-left page for active employees created or modified in a selected interval. Default to Last day, a rolling 24-hour window. Last week covers the preceding seven days. A custom interval accepts a start and end date and time in Cairo time, with the start included and the end excluded. Reject an end that is at or before the start.

Provide independent Created and Modified checkboxes, both selected by default. Created matches `createdAt`. Modified matches the latest `updatedAt` when it is later than `createdAt`. When both are selected, match either condition and show each employee once. When neither is selected, show a prompt to select an activity type. Display both timestamps and link to the employee profile. Default to ascending military ID. Provide a result count, pagination, and loading, empty, and retry states.

## Saved groups

A group has a required name and description. The group list shows both fields and the count of active members. Users can create an empty group, edit its name and description, and soft delete it after confirmation. The group detail view shows the roster, links to employee profiles, and supports adding employees through directory search and removing members from the roster.

Membership is explicit and survives employee profile edits. An employee may join multiple groups. Adding the same employee twice produces one membership. Removing membership or deleting a group preserves the employee record. Soft-deleted employees are excluded from group rosters and counts.

## Data and API

Add a paginated directory endpoint that returns roster fields and the total number of active matches. Apply search, filters, and sorting before pagination. Keep the existing employee list response available to its callers. Provide filter choices from Stage 1 reference data and distinct active employee values where fields are free-form.

Use a dedicated Mongoose `Group` model in its own collection with `name`, `description`, `memberIds` referencing employee document IDs, `deletedAt` defaulting to `null`, and timestamps. Soft deletion sets `deletedAt` and retains the metadata and member IDs. Group listings, details, edits, and membership changes require `deletedAt: null`. Use atomic membership updates to avoid duplicate entries or lost additions. Validate new member IDs against active employee records and reject invalid selections as a whole. Use the same active-member rule for counts and roster rows. Report loading, empty results, and retryable failures in Arabic. Preserve the current selection or form values when a save fails.

Allow duplicate seniority IDs by removing the schema uniqueness declaration and migrating existing databases to drop the unique seniority index. Make the migration safe to rerun and target only the seniority index. Military ID remains unique. Existing employee profile links and group membership both use document IDs.

## Verification

Verify partial Arabic name and numeric ID searches, combined multi-select and qualification filters, sorting with repeated seniority IDs, and state restoration after opening a profile. Exercise group creation from selected employees, metadata edits, repeated additions, membership removal, and group deletion. Confirm that soft-deleted employees disappear from roster counts, that group deletion preserves employee records, and that an existing database accepts duplicate seniority IDs after the migration while still rejecting duplicate military IDs.

Confirm that a soft-deleted group retains its metadata and membership in MongoDB, disappears from the group list, and returns 404 for detail and mutations.
