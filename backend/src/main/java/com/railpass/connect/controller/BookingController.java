package com.railpass.connect.controller;

import com.railpass.connect.model.*;
import com.railpass.connect.repository.*;
import com.railpass.connect.security.UserDetailsImpl;
import com.railpass.connect.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.railpass.connect.dto.BookingRequest;
import com.railpass.connect.dto.ModifyBookingRequest;

/**
 * BookingController exposes REST API endpoints for all booking operations.
 * Business logic is delegated to BookingService.
 *
 * Endpoints:
 *  GET  /api/bookings/my          → All bookings for the logged-in user
 *  GET  /api/bookings/upcoming    → Confirmed bookings with travelDate >= today
 *  GET  /api/bookings/past        → Past or cancelled bookings
 *  POST /api/bookings             → Create a new booking
 *  POST /api/bookings/{id}/cancel → Cancel an existing booking
 *  PUT  /api/bookings/{id}        → Modify an existing booking
 */
@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private static final Logger logger = LoggerFactory.getLogger(BookingController.class);

    @Autowired
    private BookingService bookingService;

    // ─────────────────────────────────────────────────────────────────────────
    // Helper: get the currently authenticated user's ID from security context
    // ─────────────────────────────────────────────────────────────────────────
    private String getCurrentUserId() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();
        return userDetails.getId();
    }

    // ─────────────────────────────────────────────────────────────────────────
    // GET ALL BOOKINGS
    // ─────────────────────────────────────────────────────────────────────────
    @GetMapping("/my")
    @PreAuthorize("hasRole('USER')")
    public List<Booking> getMyBookings() {
        logger.info("GET /api/bookings/my");
        return bookingService.getAllBookings(getCurrentUserId());
    }

    // ─────────────────────────────────────────────────────────────────────────
    // GET UPCOMING JOURNEYS
    // Returns: confirmed bookings where travelDate >= today (sorted ASC)
    // ─────────────────────────────────────────────────────────────────────────
    @GetMapping("/upcoming")
    @PreAuthorize("hasRole('USER')")
    public List<Booking> getUpcomingJourneys() {
        logger.info("GET /api/bookings/upcoming");
        return bookingService.getUpcomingBookings(getCurrentUserId());
    }

    // ─────────────────────────────────────────────────────────────────────────
    // GET PAST JOURNEYS
    // Returns: bookings where travelDate < today OR status = 'cancelled' (sorted DESC)
    // ─────────────────────────────────────────────────────────────────────────
    @GetMapping("/past")
    @PreAuthorize("hasRole('USER')")
    public List<Booking> getPastJourneys() {
        logger.info("GET /api/bookings/past");
        return bookingService.getPastBookings(getCurrentUserId());
    }

    // ─────────────────────────────────────────────────────────────────────────
    // CREATE BOOKING
    // ─────────────────────────────────────────────────────────────────────────
    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> bookSeat(@RequestBody BookingRequest request) {
        try {
            LocalDate travelDate = LocalDate.parse(request.getTravelDate());
            boolean isTatkal = Boolean.parseBoolean(request.getIsTatkal() != null ? request.getIsTatkal() : "false");

            Booking booking = bookingService.createBooking(
                    getCurrentUserId(),
                    request.getTrainId(),
                    request.getCoachId(),
                    travelDate,
                    request.getFoodOption(),
                    isTatkal,
                    request.getPassengers()
            );
            return ResponseEntity.ok(booking);
        } catch (IllegalArgumentException | IllegalStateException e) {
            // Client errors: bad input or no seats available
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            logger.error("Error creating booking", e);
            return ResponseEntity.internalServerError().body("Booking failed: " + e.getMessage());
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // CANCEL BOOKING
    // ─────────────────────────────────────────────────────────────────────────
    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> cancelBooking(@PathVariable String id) {
        try {
            Booking cancelled = bookingService.cancelBooking(id, getCurrentUserId());
            return ResponseEntity.ok(cancelled);
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body(e.getMessage());
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            logger.error("Error cancelling booking id={}", id, e);
            return ResponseEntity.internalServerError().body("Cancellation failed: " + e.getMessage());
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // MODIFY BOOKING (change passenger name or coach)
    // ─────────────────────────────────────────────────────────────────────────
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> modifyBooking(@PathVariable String id,
                                            @RequestBody ModifyBookingRequest request) {
        try {
            Booking modified = bookingService.modifyBooking(id, getCurrentUserId(), request);
            return ResponseEntity.ok(modified);
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body(e.getMessage());
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            logger.error("Error modifying booking id={}", id, e);
            return ResponseEntity.internalServerError().body("Modification failed: " + e.getMessage());
        }
    }
}
