package com.railpass.connect.service;

import com.railpass.connect.model.*;
import com.railpass.connect.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import com.railpass.connect.dto.ModifyBookingRequest;

/**
 * BookingService handles all business logic related to bookings:
 * - Creating a booking
 * - Fetching all / upcoming / past bookings
 * - Cancelling a booking
 */
@Service
public class BookingService {

    private static final Logger logger = LoggerFactory.getLogger(BookingService.class);

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TrainRepository trainRepository;

    @Autowired
    private CoachRepository coachRepository;

    @Autowired
    private CoachAvailabilityRepository coachAvailabilityRepository;

    // ─────────────────────────────────────────────────────────────────────────
    // GET ALL BOOKINGS for a user (most recent first)
    // ─────────────────────────────────────────────────────────────────────────
    @Transactional(readOnly = true)
    public List<Booking> getAllBookings(String userId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        return bookingRepository.findByUserOrderByTravelDateDesc(user);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // GET UPCOMING BOOKINGS (today or future + status = confirmed)
    // ─────────────────────────────────────────────────────────────────────────
    @Transactional(readOnly = true)
    public List<Booking> getUpcomingBookings(String userId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        LocalDate today = LocalDate.now();
        logger.info("Fetching upcoming bookings for userId={} from date={}", userId, today);
        return bookingRepository.findUpcomingBookings(user, today);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // GET PAST BOOKINGS (before today OR cancelled)
    // ─────────────────────────────────────────────────────────────────────────
    @Transactional(readOnly = true)
    public List<Booking> getPastBookings(String userId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        LocalDate today = LocalDate.now();
        logger.info("Fetching past bookings for userId={} before date={}", userId, today);
        return bookingRepository.findPastBookings(user, today);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // CREATE BOOKING
    // ─────────────────────────────────────────────────────────────────────────
    @Transactional
    public Booking createBooking(String userId, String trainId, String coachId,
                                 LocalDate travelDate, String foodOption,
                                 boolean isTatkal, List<PassengerDetail> passengers) {

        int passengerCount = passengers != null ? passengers.size() : 0;
        if (passengerCount == 0) throw new IllegalArgumentException("Must have at least one passenger.");
        if (passengerCount > 6) throw new IllegalArgumentException("Cannot book for more than 6 passengers at a time.");

        // ─────────────────────────────────────────────────────────────────────
        // NEW: Assign random births if no preference
        // ─────────────────────────────────────────────────────────────────────
        assignRandomBirths(passengers);

        Train train = trainRepository.findById(trainId).orElseThrow(() -> new RuntimeException("Train not found"));
        Coach coach = coachRepository.findById(coachId).orElseThrow(() -> new RuntimeException("Coach not found"));
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));

        // Fetch or initialise the date-wise seat record
        CoachAvailability availability = coachAvailabilityRepository
                .findByCoachIdAndTravelDate(coachId, travelDate)
                .orElseGet(() -> CoachAvailability.builder()
                        .coach(coach)
                        .travelDate(travelDate)
                        .availableSeats(coach.getTotalSeats())
                        .build());

        if (availability.getAvailableSeats() < passengerCount) {
            throw new IllegalStateException("Not enough seats available in this coach for " + travelDate);
        }

        // Calculate total fare
        BigDecimal totalFare = train.getFare();
        if (isTatkal) totalFare = totalFare.multiply(new BigDecimal("1.5"));
        if ("VEG".equalsIgnoreCase(foodOption) || "NON_VEG".equalsIgnoreCase(foodOption)) {
            totalFare = totalFare.add(new BigDecimal("150.00"));
        }
        totalFare = totalFare.multiply(new BigDecimal(passengerCount));

        // Deduct seats
        availability.setAvailableSeats(availability.getAvailableSeats() - passengerCount);
        coachAvailabilityRepository.save(availability);

        // Generate a 10-digit PNR number
        String pnr = String.format("%010d", (long) (Math.random() * 10_000_000_000L));
        String firstPassengerName = passengers.get(0).getName();

        Booking booking = Booking.builder()
                .pnr(pnr)
                .user(user)
                .train(train)
                .coach(coach)
                .passengerName(firstPassengerName)
                .passengers(passengers)
                .travelDate(travelDate)
                .passengerCount(passengerCount)
                .status("confirmed")
                .foodOption(foodOption != null ? foodOption : "NONE")
                .isTatkal(isTatkal)
                .totalFare(totalFare)
                .paymentStatus("PAID")
                .build();

        logger.info("Booking created successfully with PNR={}", pnr);
        return bookingRepository.save(booking);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // CANCEL BOOKING
    // ─────────────────────────────────────────────────────────────────────────
    @Transactional
    public Booking cancelBooking(String bookingId, String userId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        // Security: only the owner can cancel
        if (!booking.getUser().getId().equals(userId)) {
            throw new SecurityException("Unauthorized to cancel this booking.");
        }

        if ("cancelled".equals(booking.getStatus())) {
            throw new IllegalStateException("Booking is already cancelled.");
        }

        // Update status and payment
        booking.setStatus("cancelled");
        booking.setPaymentStatus("REFUNDED");

        // Restore the seats back in the date-wise record
        CoachAvailability availability = coachAvailabilityRepository
                .findByCoachIdAndTravelDate(booking.getCoach().getId(), booking.getTravelDate())
                .orElseThrow(() -> new RuntimeException("Availability record not found for cancellation"));

        availability.setAvailableSeats(availability.getAvailableSeats() + booking.getPassengerCount());
        coachAvailabilityRepository.save(availability);

        logger.info("Booking cancelled: id={}, PNR={}", bookingId, booking.getPnr());
        return bookingRepository.save(booking);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // MODIFY BOOKING (passenger details, additional passengers, or coach change)
    // ─────────────────────────────────────────────────────────────────────────
    @Transactional
    public Booking modifyBooking(String bookingId, String userId, ModifyBookingRequest request) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getUser().getId().equals(userId)) {
            throw new SecurityException("Unauthorized to modify this booking.");
        }

        if ("cancelled".equalsIgnoreCase(booking.getStatus())) {
            throw new IllegalStateException("Cannot modify a cancelled booking.");
        }

        boolean coachChanged = request.getCoachId() != null && !request.getCoachId().equals(booking.getCoach().getId());
        int oldPassengerCount = booking.getPassengerCount();
        int newPassengerCount = request.getPassengers() != null ? request.getPassengers().size() : oldPassengerCount;

        if (newPassengerCount < 1) throw new IllegalArgumentException("Booking must have at least one passenger.");
        if (newPassengerCount > 6) throw new IllegalArgumentException("Cannot exceed 6 passengers per booking.");

        // 1. Handle Seat Availability if coach changed OR passenger count increased
        if (coachChanged || newPassengerCount > oldPassengerCount) {
            Coach oldCoach = booking.getCoach();
            Coach newCoach = coachChanged 
                ? coachRepository.findById(request.getCoachId()).orElseThrow(() -> new RuntimeException("New coach not found"))
                : oldCoach;

            // Restore seats to old coach (date-wise)
            CoachAvailability oldAvail = coachAvailabilityRepository
                    .findByCoachIdAndTravelDate(oldCoach.getId(), booking.getTravelDate())
                    .orElseThrow(() -> new RuntimeException("Old availability record missing"));
            
            oldAvail.setAvailableSeats(oldAvail.getAvailableSeats() + oldPassengerCount);

            // Deduct seats from new coach (date-wise)
            CoachAvailability newAvail = coachAvailabilityRepository
                    .findByCoachIdAndTravelDate(newCoach.getId(), booking.getTravelDate())
                    .orElseGet(() -> CoachAvailability.builder()
                            .coach(newCoach)
                            .travelDate(booking.getTravelDate())
                            .availableSeats(newCoach.getTotalSeats())
                            .build());

            if (newAvail.getAvailableSeats() < newPassengerCount) {
                // If this is the SAME coach and we're just adding passengers, 
                // we need to consider that the old seats were just "returned" to the pool
                throw new IllegalStateException("Not enough seats available in the target coach for the updated journey.");
            }

            newAvail.setAvailableSeats(newAvail.getAvailableSeats() - newPassengerCount);
            
            coachAvailabilityRepository.save(oldAvail);
            coachAvailabilityRepository.save(newAvail);
            booking.setCoach(newCoach);
        } else if (newPassengerCount < oldPassengerCount) {
            // Restore seats if passenger count decreased
            CoachAvailability avail = coachAvailabilityRepository
                    .findByCoachIdAndTravelDate(booking.getCoach().getId(), booking.getTravelDate())
                    .orElseThrow(() -> new RuntimeException("Availability record missing"));
            
            avail.setAvailableSeats(avail.getAvailableSeats() + (oldPassengerCount - newPassengerCount));
            coachAvailabilityRepository.save(avail);
        }

        // 2. Update Passenger Details
        if (request.getPassengers() != null) {
            // ─────────────────────────────────────────────────────────────────
            // NEW: Assign random births on modify
            // ─────────────────────────────────────────────────────────────────
            assignRandomBirths(request.getPassengers());
            
            booking.setPassengers(request.getPassengers());
            booking.setPassengerCount(newPassengerCount);
            booking.setPassengerName(request.getPassengers().get(0).getName());
        }

        // 3. Update Other Details
        if (request.getFoodOption() != null) {
            booking.setFoodOption(request.getFoodOption());
        }

        // 4. Recalculate Fare
        BigDecimal baseFare = booking.getTrain().getFare();
        if (booking.isTatkal()) baseFare = baseFare.multiply(new BigDecimal("1.5"));
        if (!"NONE".equalsIgnoreCase(booking.getFoodOption())) {
            baseFare = baseFare.add(new BigDecimal("150.00"));
        }
        booking.setTotalFare(baseFare.multiply(new BigDecimal(newPassengerCount)));

        logger.info("Booking modified: PNR={}, new count={}, new coach={}", 
                    booking.getPnr(), newPassengerCount, booking.getCoach().getCoachName());
                    
        return bookingRepository.save(booking);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // HELPER: Random birth allotment
    // ─────────────────────────────────────────────────────────────────────────
    private void assignRandomBirths(List<PassengerDetail> passengers) {
        if (passengers == null) return;
        String[] births = {"Lower Berth (LB)", "Middle Berth (MB)", "Upper Berth (UB)", "Side Lower (SL)", "Side Upper (SU)"};
        java.util.Random rand = new java.util.Random();
        
        for (PassengerDetail p : passengers) {
            if (p.getSeatPriority() == null || "No Preference".equalsIgnoreCase(p.getSeatPriority())) {
                p.setSeatPriority(births[rand.nextInt(births.length)]);
            }
        }
    }
}
