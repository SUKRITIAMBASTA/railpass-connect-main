package com.railpass.connect.controller;

import com.railpass.connect.model.Train;
import com.railpass.connect.model.Coach;
import com.railpass.connect.repository.TrainRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/trains")
public class TrainController {
    @Autowired
    TrainRepository trainRepository;

    @Autowired
    com.railpass.connect.repository.CoachAvailabilityRepository coachAvailabilityRepository;

    @Autowired
    com.railpass.connect.service.TrainSeedService trainSeedService;

    @GetMapping
    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public List<Train> getAllTrains(
            @RequestParam(required = false) String date,
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to
    ) {
        List<Train> trains;
        if (from != null && !from.isEmpty() && to != null && !to.isEmpty()) {
            trains = trainRepository.findBySourceAndDestination(from, to);
            
            // Dynamic Seeding Hook: Trigger if 0 results
            if (trains.isEmpty()) {
                trainSeedService.seedSpecificRoute(from, to);
            }
        } else {
            // Return empty list if route is not specified to prevent loading all trains
            trains = new java.util.ArrayList<>();
        }
        
        if (date != null && !date.isEmpty()) {
            try {
                java.time.LocalDate travelDate = java.time.LocalDate.parse(date);
                
                // 1. Collect all coach IDs from all trains
                List<String> coachIds = trains.stream()
                    .filter(t -> t.getCoaches() != null)
                    .flatMap(t -> t.getCoaches().stream())
                    .map(com.railpass.connect.model.Coach::getId)
                    .collect(java.util.stream.Collectors.toList());
                
                // 2. Fetch all availability in ONE query
                java.util.Map<String, Integer> availabilityMap = coachAvailabilityRepository
                    .findAllByCoachIdInAndTravelDate(coachIds, travelDate)
                    .stream()
                    .collect(java.util.stream.Collectors.toMap(
                        av -> av.getCoach().getId(),
                        com.railpass.connect.model.CoachAvailability::getAvailableSeats,
                        (existing, replacement) -> existing
                    ));
                    
                // 3. Map availability back to coaches
                for (Train train : trains) {
                    if (train.getCoaches() == null) continue;
                    for (com.railpass.connect.model.Coach coach : train.getCoaches()) {
                        Integer avail = availabilityMap.get(coach.getId());
                        if (avail != null) {
                            coach.setCurrentAvailability(avail);
                        } else {
                            // Default to full capacity if no availability record exists for this date
                            coach.setCurrentAvailability(coach.getTotalSeats());
                        }
                    }
                }
            } catch (java.time.format.DateTimeParseException e) {
                System.err.println("Invalid date format: " + date);
                fallbackAvailability(trains);
            } catch (Exception e) {
                System.err.println("Error processing train availability: " + e.getMessage());
                fallbackAvailability(trains);
            }
        } else {
            fallbackAvailability(trains);
        }
        
        return trains;
    }

    private void fallbackAvailability(List<Train> trains) {
        for (Train train : trains) {
            if (train.getCoaches() != null) {
                for (com.railpass.connect.model.Coach coach : train.getCoaches()) {
                    coach.setCurrentAvailability(coach.getTotalSeats());
                }
            }
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Train> getTrainById(@PathVariable String id) {
        return trainRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Train createTrain(@RequestBody Train train) {
        if (train.getCoaches() != null) {
            train.getCoaches().forEach(coach -> coach.setTrain(train));
        }
        return trainRepository.save(train);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Train> updateTrain(@PathVariable String id, @RequestBody Train trainDetails) {
        return trainRepository.findById(id)
                .map(train -> {
                    train.setTrainNumber(trainDetails.getTrainNumber());
                    train.setTrainName(trainDetails.getTrainName());
                    train.setSource(trainDetails.getSource());
                    train.setDestination(trainDetails.getDestination());
                    train.setDepartureTime(trainDetails.getDepartureTime());
                    train.setArrivalTime(trainDetails.getArrivalTime());
                    train.setFare(trainDetails.getFare());
                    
                    if (trainDetails.getCoaches() != null) {
                        // Intelligent Sync to preserve IDs and avoid Breaking Foreign Keys
                        List<Coach> existingCoaches = train.getCoaches();
                        List<Coach> incomingCoaches = trainDetails.getCoaches();
                        
                        // 1. Identify coaches to keep/update
                        for (Coach incoming : incomingCoaches) {
                            if (incoming.getId() != null) {
                                existingCoaches.stream()
                                    .filter(e -> e.getId().equals(incoming.getId()))
                                    .findFirst()
                                    .ifPresent(e -> {
                                        e.setCoachName(incoming.getCoachName());
                                        e.setCoachType(incoming.getCoachType());
                                        e.setTotalSeats(incoming.getTotalSeats());
                                        // Optional: Only update availableSeats if the total changed or if it's explicitly more
                                        if (incoming.getAvailableSeats() != null) {
                                            e.setAvailableSeats(incoming.getAvailableSeats());
                                        }
                                    });
                            } else {
                                // 2. Add new coaches
                                incoming.setTrain(train);
                                existingCoaches.add(incoming);
                            }
                        }
                        
                        // 3. Identify and remove missing coaches (carefully)
                        existingCoaches.removeIf(e -> {
                            boolean stillPresent = incomingCoaches.stream()
                                .anyMatch(i -> i.getId() != null && i.getId().equals(e.getId()));
                            return !stillPresent;
                        });
                    }
                    
                    return ResponseEntity.ok(trainRepository.save(train));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteTrain(@PathVariable String id) {
        return trainRepository.findById(id)
                .map(train -> {
                    trainRepository.delete(train);
                    return ResponseEntity.ok().build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
