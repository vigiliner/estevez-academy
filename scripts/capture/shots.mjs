// The screenshots of the manuals, as data: where to go in Odoo, what to wait for, what to crop and
// where to save it. One entry per capture of the list in the content plan (§4).
//
//   id       unique key, used with `--only`.
//   out      path inside public/ WITHOUT extension; the runner writes `<out>.webp` (1x) and
//            `<out>@2x.webp` (2x).
//   url      Odoo path to open (relative to the Odoo origin).
//   waitFor  CSS selector that must be visible before capturing.
//   clip     optional CSS selector to crop to (default: the whole 1440×900 viewport).
//   money    true to also blank amounts with `$` (contracts, payroll).
//
// Rule: a capture never clicks a button that saves, sends, approves or deletes. Opening a dialog
// or typing in a field (which only computes a preview) is fine; the write guard blocks the rest.

export const SHOTS = [
  {
    id: 'tp-empleado-01',
    out: 'products/odoo/tiempo-personal/empleado/01-mi-tiempo-personal',
    url: '/odoo/action-hr_holidays.hr_leave_action_my',
    waitFor: '.o_action_manager .o_content',
  },
];
