require("dotenv").config();
const { User,Event } = require("../../models");
const { Op } = require("sequelize");
const messages = require("../messages");







const getAllEventsAdmin = async (req, res) => {
  try {
    const { status, page = 1, limit = 10, startDate, endDate } = req.query;

    const whereClause = {};
    
    if (status && status !== 'all') {
      whereClause.status = status;
    }

    if (startDate && endDate) {
      whereClause.eventDate = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const offset = (page - 1) * limit;

    const events = await Event.findAndCountAll({
      where: whereClause,
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phone']
      }],
      order: [['eventDate', 'DESC']],
      limit: parseInt(limit),
      offset: offset
    });

    res.json({
      success: true,
      data: events.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: events.count,
        pages: Math.ceil(events.count / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching all events:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

const updateEventStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }

    const event = await Event.findByPk(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    await event.update({ status });

    res.json({
      success: true,
      message: 'Event status updated successfully',
      data: event
    });

  } catch (error) {
    console.error('Error updating event status:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = { getAllEventsAdmin, updateEventStatus };



// Workik.
// Programming with AI
// Usage
// AI Model:
// GPT 4.1 Mini

// Developer Tools
// Programming with AI
// Learning with AI
// Database Tools
// Application Generator
// β
// Automation Tools
// AI Automation 
// new
// AI Bots
// Documentation Tools
// AI Code Documentation
// AI DB Documentation
// Integrations
// Integrations
// MCP
// Download
// VS Code Extension
// JetBrains Extension
// Workspace :
// tsNpB4Y5K1nBUSy21Lo4

// default
// Oct 31, 2025
// i am runnng a hall rental project, i have tables like event, user, adds on, admin, discount, complaints, booking, scheduled a tour, transaction, packages and otp. i have written end point for users(sign up, login , resend password, change password).

// Profile
// Workik AI
// 05:02
// Done thinking
// Good — you already have user auth endpoints (signup, login, resend password, change password). Below is a comprehensive checklist of endpoints commonly needed for a hall-rental app given your tables. Grouped by domain, with suggested HTTP methods, ro

// ute patterns, purpose, and notes about auth/roles and useful query params.

// User / Auth

// POST /auth/signup — (done)
// POST /auth/login — (done)
// POST /auth/logout — revoke token / clear cookie
// POST /auth/refresh-token — refresh JWT
// POST /auth/request-password-reset — send reset link/OTP
// POST /auth/reset-password — perform reset via token/OTP
// POST /auth/resend-otp — resend verification OTP (if using email verification)
// POST /auth/verify-email — verify signup via OTP/token Notes: Protect routes with JWT; rate-limit auth endpoints; store refresh tokens securely.
// Users (profile)

// GET /users/:id — get user profile
// GET /users — list users (admin only, with pagination/filter)
// PUT /users/:id — update profile (self or admin)
// PATCH /users/:id/password — change password (done)
// DELETE /users/:id — delete/deactivate account (self or admin) Notes: Enforce owner-or-admin authorization.
// Halls / Events / Packages (Depending on modeling: packages and events may include hall details)

// GET /halls — list halls (search & filters: capacity, date availability, location, price)
// GET /halls/:id — get hall detail + packages/add-ons
// POST /halls — create hall (admin)
// PUT /halls/:id — update hall (admin)
// DELETE /halls/:id — remove hall (admin)
// GET /packages — list packages (filters)
// GET /packages/:id — package details
// POST /packages — create package (admin)
// PUT /packages/:id — update package (admin)
// DELETE /packages/:id — delete package (admin)
// GET /events — list public events or event-types
// GET /events/:id — event detail
// POST /events — create event (admin or manager) Notes: If your "event" table is booked instances vs event types, adapt accordingly.
// Add-ons (services/items customers can add)

// GET /addons — list add-ons
// GET /addons/:id — details
// POST /addons — create (admin)
// PUT /addons/:id — update (admin)
// DELETE /addons/:id — delete (admin)
// Booking flow (core)

// POST /bookings — create a booking request (user) — include hall/package/addons/date/time/guests
// GET /bookings — list user bookings (with status filter) or admin listing (all)
// GET /bookings/:id — booking detail (owner or admin)
// PATCH /bookings/:id/status — update booking status (confirm, cancel, decline, complete) — admin or automated
// POST /bookings/:id/cancel — user-initiated cancellation (apply refund rules)
// POST /bookings/:id/confirm — admin confirms booking
// POST /bookings/:id/reschedule — reschedule booking (may require availability check) Notes: Implement availability check endpoint before booking:
// GET /halls/:id/availability?start=...&end=... — returns free/blocked slots.
// Scheduled tours / Visits

// POST /tours — schedule a tour (user)
// GET /tours — list tours (user or admin, with date filters)
// GET /tours/:id — tour detail
// PATCH /tours/:id/status — accept/reject/reschedule (admin)
// POST /tours/:id/cancel — cancel tour
// Transactions & Payments

// POST /payments/initiate — start payment session (create transaction record)
// POST /payments/complete — handle payment success (update transaction and booking)
// POST /payments/webhook — payment provider webhook (verify and update)
// GET /transactions — list user transactions
// GET /transactions/:id — transaction detail
// POST /transactions/:id/refund — issue refund (admin) Notes: Store transaction status, provider id, amount, fees; secure webhook endpoints and validate signatures.
// Discounts & Coupons

// GET /discounts — list active discounts
// GET /discounts/:code — validate discount code
// POST /discounts — create discount (admin)
// PUT /discounts/:id — update (admin)
// DELETE /discounts/:id — deactivate (admin) Notes: Implement usage limits, expiration, application rules in booking flow.
// Complaints / Support / Feedback

// POST /complaints — submit a complaint/feedback (user)
// GET /complaints — list complaints (admin)
// GET /complaints/:id — detail
// PATCH /complaints/:id — change status/assign (admin)
// POST /complaints/:id/respond — admin response
// OTP (One-time codes)

// POST /otp/generate — (or integrated into auth endpoints) create/send OTP
// POST /otp/verify — verify an OTP (email/phone)
// POST /otp/resend — resend OTP (rate-limit) Notes: Store expires_at consistently; return clear error codes for expired/invalid.
// Admin / Management

// POST /admin/login — admin auth (or reuse user with role)
// GET /admin/dashboard — aggregated metrics (bookings, revenue)
// GET /reports/bookings — generate bookings report (filters)
// GET /reports/revenue — revenue report by period
// CRUD endpoints for halls/packages/addons/discounts (listed above)
// Search, Filters & Utilities

// GET /search?query=... — unified search across halls/packages
// GET /availability — global availability across halls/packages
// GET /calendar/:hallId?month=YYYY-MM — calendar view of bookings
// Notifications

// POST /notifications/send — send notifications (email/SMS/push) (admin or system)
// GET /notifications — user notifications
// PATCH /notifications/:id/read — mark as read
// Misc / Security

// GET /health — health check
// GET /config/public — public config (e.g., payment provider keys or public data)
// Rate limiting middleware across sensitive endpoints
// Audit/log endpoints for admin activities
// Suggested HTTP status codes and responses

// 201 Created for create operations
// 200 OK for successful reads/updates
// 204 No Content for successful deletes (or 200 with message)
// 400 Bad Request for validation failures
// 401 Unauthorized / 403 Forbidden for auth/role failures
// 404 Not Found for missing resources
// 422 Unprocessable Entity for business-rule violations (e.g., date unavailable)
// 500 Internal Server Error for unexpected issues
// Implementation notes specific to Sequelize + sequelize-cli

// Use model methods and transactions for multi-step flows (booking + payment).
// Use associations (hasMany, belongsTo) to eager-load related records (include: [{ model: Package }]).
// Validate DB column naming: map snake_case fields to camelCase model attributes if desired (field: 'expires_at').
// Use migrations for schema changes and seeders for initial data (packages, discounts).
// Add indexes on frequently queried fields (email, booking date, status).
// Prioritization (recommended)

// Booking create + availability check + payment integration
// Transactions + webhooks + booking state machine
// Admin CRUD for halls/packages/add-ons/discounts
// Tour scheduling + complaints + notifications
// Reporting endpoints and dashboard
// If you want, I can:

// Generate a routes list file (Express) with stubs/controllers for all endpoints above, or
// Create controller + service templates for a specific domain (e.g., booking flow) with Sequelize examples. Which would you like me to produce next?
// AI
// : GPT 5 Mini

// If you want, I can:

// Generate a routes list file (Express) with stubs/controllers for all endpoints above, or

// Create controller + service templates for a specific domain (e.g., booking flow) with Sequelize examples. Which would you like me to produc

// Profile
// Workik AI
// 05:06
// Done thinking
// I recommend starting with the routes list file (Express) with controller stubs — it gives a clear scaffold you can implement and test quickly. After that we can generate full controller + service templates for the most critical domain (booking + paym

// ent).

// Choose one and give any specifics:

// Generate routes list (Express) with stubs/controllers for all endpoints — I’ll produce a single file (or modular route files) with route paths, HTTP methods, and TODO controller function names.
// Generate controller + service templates for a specific domain — pick which: booking flow, payments/transactions, admin/halls/packages CRUD, OTP/auth, or complaints/tours.
// Also tell me:

// Preferred project structure (single routes file or routes per resource)
// Authentication method you use (JWT, sessions, none) and whether admin is a role on users
// Whether you want TypeScript or plain JavaScript
// Which option do you want and any of the details above?

// AI
// : GPT 5 Mini

// Generate routes list (Express) with stubs/controllers for all endpoints — I’ll produce a single file (or modular route files) with route paths, HTTP methods, and TODO controller function names.



// Reasoning
// Code
