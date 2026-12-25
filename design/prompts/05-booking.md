Phase 5, booking and deposits. This is the most important phase of the project. Give me a plan first and wait.

Open design/reference/book-treatment.html, book.html, book-details.html, booked.html and states.html. Read document G, sections 3, 5 and 6, and document D, "Booking".

- One route, five steps. Treatments, day and time stay in the address, so Back works and a link can be shared.
- Free times come from free_slots(treatments, day). Show the end as well as the start. Choosing a time calls hold_slot().
- When a time has just gone, show the nearest free ones. Never lose what was typed.
- If nothing fits all the treatments in the next four weeks, say so and offer two visits.
- CHECK_FIRST from the database becomes a plain sentence and a button that swaps the treatment for a skin check.
- Health note only with its own tick. It goes to its own table and nowhere else: not to logs, email or analytics.
- Deposit: the server reads deposit_due(), starts a Paystack payment for that amount, and returns an access code. The return page and the webhook both verify with Paystack and call settle_payment(). Follow document G, section 5 exactly for the two signature headers. Save every webhook first.
- No Paystack key yet: the button says payments are not switched on. It does not pretend.
- Confirmation with .ics, directions, how to prepare, and the private link. move_visit() and cancel_visit() behind that link; TOO_LATE becomes "Please call us" with the number.
- Reminder job each morning, clean-up each night, both protected by CRON_SECRET.

Then run every line of "Booking" and "Payment" in document J, section 8, as automated tests where possible. Show me the results as a list.
