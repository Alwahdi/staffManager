# PurehandsTracker Design Guidelines

## Design Approach
**System-Based**: Material Design + Linear's clean data presentation with Carbon Design's enterprise clarity
- Productivity-focused: Efficiency and learnability drive all decisions
- Information hierarchy: Clear visual separation between data types
- Dashboard excellence: Dense information without overwhelming users

**References**: Linear (navigation, tables), Notion (forms, cards), Asana (status indicators)

## Typography
**Font Stack**: 
- Primary: Inter via Google Fonts CDN
- Headings: 2xl (dashboard titles), xl (section headers), lg (card titles)
- Body: base (standard text), sm (metadata, labels)
- Weights: 600 (headings, emphasis), 500 (buttons, labels), 400 (body)
- Line height: relaxed for readability in data-dense contexts

## Layout System
**Spacing Primitives**: Tailwind units 2, 4, 6, 8, 12, 16
- Component padding: p-4 (cards), p-6 (sections), p-8 (page containers)
- Internal gaps: gap-4 (form fields), gap-6 (card grids), gap-8 (page sections)
- Consistent margins: mb-6 (section spacing), mb-4 (element spacing)

**Grid Structure**:
- Dashboard: Sidebar (w-64) + main content area
- Content containers: max-w-7xl for wide dashboards, max-w-4xl for forms
- Card grids: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 for metrics/stats
- Table layouts: Full-width with horizontal scroll on mobile

## Component Library

**Navigation**:
- Fixed sidebar: Logo top, nav items grouped by function (Time, Expenses, PTO, Events, Planning)
- Role-based menu items: Manager-only sections clearly separated
- Top bar: User profile dropdown (right), breadcrumb navigation (left), quick actions (center)
- Mobile: Collapsible hamburger menu with overlay

**Dashboard Cards**:
- Rounded-lg with subtle border
- Header: Title (font-semibold), action button (right-aligned)
- Content: Generous padding (p-6), clear data presentation
- Quick stats: Large numbers (text-3xl font-bold), small labels (text-sm)

**Data Tables**:
- Clean headers with sort indicators
- Row hover states for interactivity
- Sticky header on scroll
- Action column (right-aligned): Edit, Delete, View icons
- Status badges: Rounded-full px-3 py-1 text-sm
- Pagination: Bottom-right with page numbers + prev/next

**Forms**:
- Consistent input height: h-12
- Labels: text-sm font-medium mb-2
- Required field indicators: Asterisk in label
- Field groups: Space-y-4 within sections
- Multi-step forms: Progress indicator at top, numbered steps
- Submit actions: Right-aligned, primary + secondary buttons

**Buttons**:
- Primary: px-6 py-3 rounded-md font-medium
- Secondary: Similar sizing, different visual treatment
- Icon buttons: p-2 rounded-md (for table actions)
- Button groups: gap-3 for action clusters

**Time Tracking Components**:
- Time entry cards: Date picker + duration input + project selector
- Weekly timesheet: Table view with daily columns, project rows
- Quick timer: Floating action button (bottom-right) with running timer display

**Expense Management**:
- Receipt upload: Drag-drop zone with file preview
- Expense cards: Amount (prominent), category, date, status
- Approval workflow: Visual status progression (pending → approved → paid)

**PTO Calendar**:
- Month view: Calendar grid with PTO days highlighted
- Request form: Date range picker + reason textarea + balance indicator
- Manager view: Team calendar with color-coded employee PTO

**Event Management**:
- Event cards: Image thumbnail (if available), title, date, fundraising goal meter
- Regional breakdown: Tabs or dropdown for region selection
- Goal tracking: Progress bars with current/target amounts

**Annual Planning**:
- Timeline view: Horizontal scroll for quarters/months
- Regional cards: Collapsible sections for each region
- Metrics dashboard: KPI cards with trend indicators (up/down arrows)

## Images

**Marketing/Landing Page** (if applicable):
- Hero: Full-width background image (h-[60vh]) showing nonprofit team collaboration or community service
- Overlay: Dark gradient (from-black/60 to-black/20) for text readability
- CTA buttons: backdrop-blur-sm background
- Feature sections: Purpose-driven images showing dashboard screenshots, team collaboration, data visualization examples

**Application Interface**:
- Empty states: Illustrative graphics when no data exists
- User avatars: Circular (rounded-full) in navigation, cards, and activity feeds
- Event thumbnails: aspect-video in event cards and listings
- No decorative images in core dashboard - focus on data clarity

## Animations
Minimal, purposeful only:
- Page transitions: Subtle fade (150ms)
- Card hover: Slight elevation change
- Loading states: Simple spinner or skeleton screens
- No scroll animations, parallax, or decorative motion

## Accessibility
- Form inputs: Consistent focus states (ring-2 ring-offset-2)
- Color-independent status: Icons + text labels, never color alone
- Keyboard navigation: Logical tab order, visible focus indicators
- ARIA labels: All icon-only buttons and interactive elements

## Responsive Strategy
- Desktop-first for dashboards: Optimized for 1280px+ workflows
- Mobile: Stack columns, collapsible sidebar, simplified tables to cards
- Tablet: Maintain 2-column layouts where appropriate
- Breakpoints: md (768px), lg (1024px), xl (1280px)