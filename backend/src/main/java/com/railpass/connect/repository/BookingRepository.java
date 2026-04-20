package com.railpass.connect.repository;

import com.railpass.connect.model.Booking;
import com.railpass.connect.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, String> {

    // All bookings for a user, most recent first
    List<Booking> findByUserOrderByTravelDateDesc(User user);

    // Upcoming: travel date is today or in the future AND status is confirmed
    @Query("SELECT b FROM Booking b WHERE b.user = :user AND b.travelDate >= :today AND b.status = 'confirmed' ORDER BY b.travelDate ASC")
    List<Booking> findUpcomingBookings(@Param("user") User user, @Param("today") LocalDate today);

    // Past: travel date is before today OR booking was cancelled
    @Query("SELECT b FROM Booking b WHERE b.user = :user AND (b.travelDate < :today OR b.status = 'cancelled') ORDER BY b.travelDate DESC")
    List<Booking> findPastBookings(@Param("user") User user, @Param("today") LocalDate today);

    // New: Find by PNR for public status inquiry
    java.util.Optional<Booking> findByPnr(String pnr);
}
