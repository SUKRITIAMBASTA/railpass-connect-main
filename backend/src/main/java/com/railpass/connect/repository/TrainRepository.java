package com.railpass.connect.repository;

import com.railpass.connect.model.Train;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TrainRepository extends JpaRepository<Train, String> {
    List<Train> findBySourceAndDestination(String source, String destination);
    boolean existsBySourceAndDestination(String source, String destination);
    java.util.Optional<Train> findByTrainNumber(String trainNumber);
}
