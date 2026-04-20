package com.railpass.connect.repository;

import com.railpass.connect.model.CoachAvailability;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface CoachAvailabilityRepository extends JpaRepository<CoachAvailability, String> {
    Optional<CoachAvailability> findByCoachIdAndTravelDate(String coachId, LocalDate travelDate);
    List<CoachAvailability> findAllByCoachIdInAndTravelDate(List<String> coachIds, LocalDate travelDate);
}
