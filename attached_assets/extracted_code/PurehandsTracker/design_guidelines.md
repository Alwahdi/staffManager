# Purehands Employee Tracking System - Design Guidelines

## Design Approach

**Selected System:** Material Design principles with enterprise productivity focus
**Rationale:** Information-dense application requiring efficient data display, clear hierarchy, and mobile-first responsiveness for field workers and office staff.

## Core Design Principles

1. **Mobile-First Priority:** All layouts must work seamlessly on mobile devices before scaling to desktop
2. **Data Clarity:** Information hierarchy optimized for quick scanning and decision-making
3. **Role-Based UI:** Visual differentiation between Employee, Manager, and Director interfaces without complexity
4. **Action-Oriented:** Clear, accessible controls for submissions, approvals, and management tasks

## Typography System

**Font Family:** Inter (Google Fonts) - excellent readability at all sizes
- Primary headings: 600-700 weight
- Body text: 400 weight
- Data/numbers: 500 weight (tabular-nums)
- Labels: 500 weight

**Scale:**
- Page titles: text-2xl md:text-3xl
- Section headers: text-xl md:text-2xl
- Card headers: text-lg font-semibold
- Body text: text-base
- Secondary text: text-sm
- Helper text: text-xs

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, and 8 consistently
- Component padding: p-4 or p-6
- Section spacing: space-y-6 or space-y-8
- Card margins: m-4 md:m-6
- Form field gaps: gap-4

**Container Structure:**
- Dashboard: Full-width with max-w-7xl centered container
- Forms: max-w-2xl centered for optimal input experience
- Data tables: Full-width with horizontal scroll on mobile
- Sidebar: w-64 on desktop, full overlay on mobile

## Component Library

### Navigation
**Sidebar:**
- Collapsible on mobile (overlay pattern)
- Fixed on desktop (w-64)
- Section groupings: "Tracking & Submissions," "Management," "Reports"
- Active state: Subtle background with border accent
- Icons: Heroicons (outline style)

**Top Bar:**
- Fixed position with shadow
- User profile dropdown (right-aligned)
- Mobile: Hamburger menu trigger + logo
- Height: h-16

### Dashboard Components

**Stats Cards:**
- Grid layout: grid-cols-1 md:grid-cols-2 lg:grid-cols-4
- Rounded borders, subtle shadow
- Large number display with label below
- Icon representation top-left

**Advanced Filtering Panel:**
- Sticky position below top bar
- Expandable/collapsible on mobile
- Fields arranged in grid: grid-cols-1 md:grid-cols-3 lg:grid-cols-5
- Apply/Clear actions right-aligned

**Data Tables:**
- Responsive: Card view on mobile, table on desktop
- Zebra striping for rows
- Sortable headers with indicators
- Action menu (three-dot icon) right-aligned per row
- Pagination: Bottom-center with page numbers

**Action Menu (Contextual):**
- Dropdown triggered by three-dot icon
- Dynamic options based on role and status
- Options: View Details, Approve, Reject, Edit, Download
- Clear separation between actions (dividers)

### Forms

**Expense Submission Form:**
- Single column layout (max-w-2xl)
- Section grouping: Details, Itemized Entries, Attachments
- Add/Remove item buttons for dynamic fields
- File upload: Drag-and-drop zone with preview thumbnails
- Total amount: Prominent display at bottom
- Submit button: Full-width on mobile, right-aligned on desktop

**PTO Request Form:**
- Clean two-column layout on desktop (grid-cols-2)
- Single column on mobile
- Date pickers: Calendar icon triggers
- Leave type: Radio buttons or select dropdown
- Duration calculation displayed prominently

**Time Entry Form:**
- Mandatory field indicators (asterisk)
- Project/Task: Searchable dropdown
- Location: Autocomplete input
- Priority tags: Visual pills (High/Medium/Low)

### Employee Profile

**Layout:**
- Two-column: Info (left) + Manager Notes (right) on desktop
- Stacked on mobile
- Avatar: Large circular image top-left
- Editable fields: Inline editing for managers/directors
- Manager Notes: Textarea with rich formatting

### Lists & Cards

**Approval Queue Cards:**
- Status indicator: Left border accent
- Compact view: Employee name + request type + date
- Expand for details
- Quick approve/reject buttons bottom-right

**Priority Tags:**
- Pills with subtle fills
- High/Medium/Low visual distinction through size/weight
- Consistent placement (top-right of cards)

## Interaction Patterns

**Loading States:** Skeleton screens matching content structure
**Empty States:** Centered illustration + message + primary action
**Error Messages:** Inline with form fields, toast notifications for system errors
**Success Feedback:** Toast notifications top-right, auto-dismiss

## Responsive Breakpoints

- Mobile: < 768px (base)
- Tablet: 768px - 1024px (md)
- Desktop: > 1024px (lg)

**Mobile Optimizations:**
- Stack all multi-column layouts
- Bottom navigation for primary actions
- Swipe gestures for action menus
- Touch-friendly tap targets (min h-12)

## Accessibility

- High contrast text ratios
- Keyboard navigation throughout
- ARIA labels on icon-only buttons
- Focus indicators on all interactive elements
- Screen reader announcements for status changes

## Images

**Dashboard:** No hero image - data-first approach
**Login/Welcome:** Optional branded illustration (if brand assets available)
**Empty States:** Simple line illustrations for guidance
**Expense Attachments:** Thumbnail previews in grid layout

This design creates a professional, efficient employee tracking system optimized for mobile field workers while maintaining desktop power-user capabilities.