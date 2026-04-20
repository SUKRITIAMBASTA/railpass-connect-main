package com.railpass.connect.repository;

import com.railpass.connect.model.Station;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface StationRepository extends JpaRepository<Station, String> {
    Optional<Station> findByCode(String code);
}
