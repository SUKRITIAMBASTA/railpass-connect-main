package com.railpass.connect.controller;

import com.railpass.connect.model.Coach;
import com.railpass.connect.repository.CoachRepository;
import com.railpass.connect.repository.TrainRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * CoachController only exposes read-only access.
 * Coach mutations (add/remove/update) are handled via TrainController
 * to ensure proper cascade and foreign key integrity.
 */
@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/coaches")
public class CoachController {
    @Autowired
    CoachRepository coachRepository;

    @Autowired
    TrainRepository trainRepository;

    @GetMapping("/train/{trainId}")
    public ResponseEntity<List<Coach>> getCoachesByTrain(@PathVariable String trainId) {
        return trainRepository.findById(trainId)
                .map(train -> ResponseEntity.ok(coachRepository.findByTrain(train)))
                .orElse(ResponseEntity.notFound().build());
    }
}
