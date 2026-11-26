PROMPTTOINVOICE, 5 CRITICAL BUGS

Project: Next.js 16 + React 19 frontend (folder frontend/), Node.js + Express 5 + MongoDB backend (folder backend/), Google Gemini for AI.

1. "Create with AI" does nothing
Problem: Invoices > Create with AI > Generate: the modal stays open and nothing is created. The code sends aiInvoice.data (undefined) instead of aiInvoice, and the error is only logged to the console.
Should happen: The AI invoice is saved and the edit page opens. Any error is shown in the modal.

2. Mobile menu covers the whole app
Problem: On screens narrower than 1024px the mobile menu and dark backdrop cover every app page and cannot be closed. The {mobileOpen && (...)} condition was removed.
Should happen: The mobile menu only shows after tapping the menu button, and closes with the X or a backdrop tap.

3. Logo, stamp and signature uploads fail
Problem: Saving the business profile with a logo, stamp or signature fails with "Unexpected field". The files are sent as logo, stamp, signature, but the backend expects logoName, stampName, signatureNameMeta.
Should happen: Uploads save and the images show on the profile and on invoices.

4. Cannot type decimal prices
Problem: You cannot type prices like 19.99: the dot disappears as you type. Clearing a field jumps it to 0.
Should happen: Decimal prices and quantities can be typed normally.

5. AI endpoint has no login check
Problem: /api/ai/generate works without login. Anyone can call it and use up our Gemini quota.
Should happen: Only logged-in users can call it (add requireAuth, like the other routes).