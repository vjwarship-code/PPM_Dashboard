# Portfolio Management Dashboard

A dark, high-density executive dashboard for portfolio managers to track the health and status of all projects and programs in one place.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + TypeScript + Vite |
| Styling | Tailwind CSS v4 |
| Charts | Recharts |
| State | Zustand (localStorage persistence) |
| Routing | React Router v7 |
| Icons | Lucide React |

## Features

### Dashboard (Home)
- Executive summary cards: Total Projects, On Track, At Risk, Critical, Completed
- Portfolio health score (0–100) with colour-coded semicircle gauge
- Budget utilisation bar and resource utilisation summary
- Gantt-style timeline for all active projects
- Status distribution donut chart and monthly budget burn bar chart
- Top 5 open risks surfaced across the portfolio

### Projects List
- Sortable, filterable data table with RAG indicators and progress bars
- Search by name/PM/description; filter by Status, Program, PM
- Quick-action buttons: View, Edit, Archive

### Project Detail
- Key metric cards, milestone tracker, budget vs actuals chart
- Risk & Issue register, dependency list, status update history

### Programs View
- Collapsible program cards with budget + completion rollup
- Drill-down into constituent projects

### Add / Edit Project Form
- Full form with validation; dynamic milestones, risks, and budget phases

### Reports
- Budget vs Actuals charts, resource allocation heatmap, printable summary table

### Settings
- Manage Programs and Team Members; customise RAG thresholds

## Data Persistence

All data persists in `localStorage` (key: `portfolio-management-store`).
To reset to sample data:
```js
localStorage.removeItem('portfolio-management-store'); location.reload();
```

## Sample Data

10 projects across 3 programs (Digital Transformation, Infrastructure Modernization, Customer Experience) with varied statuses, realistic budgets ($680K–$4.2M), milestones, risks, and team members.

## Project Structure

```
src/
  components/    # Layout, Sidebar, MetricCard, HealthGauge, GanttTimeline…
  pages/         # Dashboard, ProjectsList, ProjectDetail, ProjectForm, Programs, Reports, Settings
  store/         # Zustand store with persist middleware
  data/          # Sample data
  types/         # TypeScript interfaces
  utils/         # Formatting helpers, metric calculations
```

## Design

- Background: `#0D1117` · Surface: `#161B22` · Accent: `#00D4AA`
- Typography: DM Sans (UI) + DM Mono (data)
