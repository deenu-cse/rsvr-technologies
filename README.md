# Resolve Support Dashboard

A small, responsive React support inbox built for the RSVR Technologies internship assignment. It uses a mock asynchronous API in the same project, so it runs without a backend or database.

The inbox supports creating tickets, searching, status filters, latest/oldest sorting, and status updates. The sidebar opens Activity and the About Deendayal profile, which includes portfolio, project, and contact links based on the supplied resume. Profile highlights include YatriMap/TouristGo, the SARRA government portal, freelance projects, skills, and education.

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build, run `npm run build`; to serve that build locally, run `npm run preview`.

## Try the failed save and retry

1. Open any ticket’s status menu, choose a different status, and select **Save**.
2. The first save request in the mock API deliberately fails. The error appears next to the ticket, its saved status stays visible, and the selected value remains ready to retry.
3. Select **Retry save**. The request succeeds; the ticket’s saved status and status counts update. Choose the matching filter tab to confirm the ticket appears there.

The failure happens once per page load, on the first status-save request, so the behavior is easy to reproduce. Ticket data and activity live in memory and reset when the page reloads. Use **Ctrl+K** (or **Cmd+K**) to jump to ticket search.

## Accessibility

Status controls are native selects and buttons, so they work with a keyboard. Filter tabs and status controls expose their selected state and save errors to assistive technology. Search and the empty state are labeled, and visible controls include keyboard focus styles.

## AI use

AI assistance was used to scaffold the app, write the interface and mock API, and draft this README. I checked the assignment requirements against the implementation: asynchronous loading, filtering, keyboard-operable status edits, a deterministic first-save failure, retained saved status on error, and a successful retry reflected in the status filter. Please review the code and run the steps above before submitting.
