package com.railpass.connect.repository;

import com.railpass.connect.model.Coach;
import com.railpass.connect.model.Train;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CoachRepository extends JpaRepository<Coach, String> {
    List<Coach> findByTrain(Train train);
}
