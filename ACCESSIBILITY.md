# Accessibility and interaction audit

V10 was built to support a WCAG 2.2 AA evaluation and to follow HDS/GOLD interaction conventions. This document records what is implemented in the code and what still requires formal user and assistive-technology testing before live research use.

## Implemented in V10

- semantic `header`, `main`, `footer`, headings, fieldsets, legends, tables and buttons
- skip link to main content
- visible keyboard focus state
- native buttons, checkboxes, radio inputs and selects
- no custom pointer-only controls
- responsive layout down to 320 CSS pixels
- mobile Likert responses collapse to a vertical list
- reduced-motion media query
- high-contrast text and border use based on HDS palette tokens
- descriptive labels for choice controls
- explicit difference badges that do not rely on colour alone
- progress text in addition to the visual progress bar
- error message with `role="alert"` in the feedback form
- no autoplay, animation-heavy interface or timed response requirement
- Quick Exit button plus Escape-key activation
- research and participant modes use text labels rather than icon-only actions
- horizontal overflow is limited to comparison tables where preserving table structure is important

## Formal checks required before live Study 3

These are validation activities, not missing code claims:

1. automated WCAG scan using an approved tool
2. keyboard-only walkthrough of every participant and researcher path
3. VoiceOver testing on Safari and iOS
4. NVDA testing on a supported Windows browser
5. 200 percent and 400 percent zoom testing
6. mobile landscape and portrait testing
7. colour-contrast verification against final production branding
8. focus-order review after any ethics or data-collection content is added
9. screen-reader review of dynamically updated recommendation content
10. testing with adolescents aged 12 to 15 during cognitive and usability work

## Quick Exit

The Quick Exit control follows the HDS sensitive-content pattern in intent and interaction. Clicking it or pressing Escape clears the visible application and browser-memory research state and navigates to Google. The browser's own history behaviour varies by platform, so live testing should confirm the desired exit behaviour in supported browsers.
