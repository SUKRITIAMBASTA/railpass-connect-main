package com.railpass.connect.service;

import com.railpass.connect.model.Train;
import com.railpass.connect.model.Coach;
import com.railpass.connect.repository.TrainRepository;
import com.railpass.connect.repository.CoachRepository;
import com.railpass.connect.repository.CoachAvailabilityRepository;
import com.railpass.connect.repository.BookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Service
public class TrainSeedService {

    @Autowired
    private TrainRepository trainRepository;

    @Autowired
    private CoachRepository coachRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private CoachAvailabilityRepository coachAvailabilityRepository;

    @Autowired
    private com.railpass.connect.repository.StationRepository stationRepository;

    @Autowired
    private RailApiService railApiService;

    @Async
    public void seedAllRoutes() {
        seedStations();
        
        // If we have some trains but they are in the 'old' format (Names instead of Codes)
        // or if we simply don't have enough data, we do a fresh seed.
        boolean needsSeeding = trainRepository.count() < 100;
        
        if (needsSeeding) {
            System.out.println("Low train count detected. Purging old records for a fresh, code-standardized seed...");
            bookingRepository.deleteAll();
            coachAvailabilityRepository.deleteAll();
            coachRepository.deleteAll();
            trainRepository.deleteAll();
        } else {
            System.out.println("Database already has train data. Checking for missing routes to seed incrementally...");
        }

        System.out.println("Starting FULL GRAPH background data seeding for all dynamically loaded stations...");
        
        List<com.railpass.connect.model.Station> allStations = stationRepository.findAll();
        
        for (int i = 0; i < allStations.size(); i++) {
            for (int j = 0; j < allStations.size(); j++) {
                if (i == j) continue;
                
                String fromCode = allStations.get(i).getCode();
                String toCode = allStations.get(j).getCode();
                
                try {
                    if (trainRepository.existsBySourceAndDestination(fromCode, toCode)) {
                        continue;
                    }

                    List<Map<String, Object>> trainDataList = railApiService.getTrainsBetweenStations(fromCode, toCode);
                    
                    if (trainDataList != null && !trainDataList.isEmpty()) {
                        for (Map<String, Object> trainMap : trainDataList) {
                            Map<String, String> base = (Map<String, String>) trainMap.get("train_base");
                            if (base != null) {
                                String number = base.get("train_no");
                                if (trainRepository.findByTrainNumber(number).isPresent()) {
                                    continue;
                                }

                                String name = base.get("train_name");
                                String src = base.get("from_stn_code");
                                String dest = base.get("to_stn_code");
                                String depTime = base.get("from_time");
                                String arrTime = base.get("to_time");
                                
                                double randomFare = 450.0 + (new java.util.Random().nextDouble() * 1500.0);
                                String fare = String.format("%.2f", randomFare);
                                
                                createTrainWithCoaches(number, name, src, dest, depTime, arrTime, fare, name);
                            }
                        }
                        // Only sleep if we actually made a successful, non-empty API call to prevent spam
                        Thread.sleep(2000); 
                    }
                } catch (Exception e) {
                    System.err.println("Background seeder failed for route " + fromCode + " -> " + toCode + ": " + e.getMessage());
                }
            }
        }
        System.out.println("Fully connected route graph seeding completed successfully.");
    }

    @Async
    public void seedSpecificRoute(String from, String to) {
        System.out.println("Dynamically seeding route: " + from + " -> " + to);
        try {
            if (trainRepository.existsBySourceAndDestination(from, to)) return;

            List<Map<String, Object>> trainDataList = railApiService.getTrainsBetweenStations(from, to);
            
            for (Map<String, Object> trainMap : trainDataList) {
                Map<String, String> base = (Map<String, String>) trainMap.get("train_base");
                if (base != null) {
                    String number = base.get("train_no");
                    if (trainRepository.findByTrainNumber(number).isPresent()) continue;

                    String name = base.get("train_name");
                    String src = base.get("from_stn_code");
                    String dest = base.get("to_stn_code");
                    String depTime = base.get("from_time");
                    String arrTime = base.get("to_time");
                    
                    double randomFare = 450.0 + (new java.util.Random().nextDouble() * 1500.0);
                    String fare = String.format("%.2f", randomFare);
                    
                    createTrainWithCoaches(number, name, src, dest, depTime, arrTime, fare, name);
                }
            }
            System.out.println("Successfully collected data for route: " + from + " -> " + to);
        } catch (Exception e) {
            System.err.println("Dynamic seeder failed for route " + from + " -> " + to + ": " + e.getMessage());
        }
    }

    private void seedStations() {
        String[][] stations = {
            {"NDLS", "New Delhi"}, {"MMCT", "Mumbai Central"}, {"CSMT", "Mumbai CSMT"},
            {"PNBE", "Patna Junction"}, {"HWH", "Howrah"}, {"MAS", "Chennai Central"},
            {"ASR", "Amritsar"}, {"BSB", "Varanasi"}, {"JP", "Jaipur"},
            {"RKMP", "Rani Kamlapati"}, {"ADI", "Ahmedabad"}, {"SBC", "Bangalore City"},
            {"SC", "Secunderabad"}, {"PUNE", "Pune Junction"}, {"LKO", "Lucknow Charbagh"},
            {"CNB", "Kanpur Central"}, {"AGC", "Agra Cantt"}, {"BPL", "Bhopal Junction"},
            {"CDG", "Chandigarh"}, {"PRYJ", "Prayagraj Junction"},
            // Bihar Stations
            {"BGP", "Bhagalpur"}, {"JMP", "Jamalpur"}, {"KIUL", "Kiul"}, 
            {"ARA", "Ara"}, {"GAYA", "Gaya"}, {"MFP", "Muzaffarpur"}, 
            {"DBG", "Darbhanga"}, {"BXR", "Buxar"}
        };

        int count = 0;
        for (String[] s : stations) {
            if (stationRepository.findByCode(s[0]).isPresent()) {
                continue;
            }
            stationRepository.save(com.railpass.connect.model.Station.builder()
                .code(s[0])
                .name(s[1])
                .build());
            count++;
        }
        if (count > 0) {
            System.out.println("Seeded " + count + " new stations.");
        }
    }

    private void createTrainWithCoaches(String number, String name, String src, String dest, String dep, String arr, String fare, String type) {
        Train train = Train.builder()
                .trainNumber(number)
                .trainName(name)
                .source(src)
                .destination(dest)
                .departureTime(dep)
                .arrivalTime(arr)
                .fare(new BigDecimal(fare))
                .build();
        trainRepository.save(train);

        if (type.contains("Rajdhani") || type.contains("Duronto")) {
            coachRepository.save(Coach.builder().train(train).coachName("H1").coachType("1AC").totalSeats(24).availableSeats(24).build());
            coachRepository.save(Coach.builder().train(train).coachName("A1").coachType("2AC").totalSeats(48).availableSeats(48).build());
            coachRepository.save(Coach.builder().train(train).coachName("B1").coachType("3AC").totalSeats(72).availableSeats(72).build());
        } else if (type.contains("Vande Bharat") || type.contains("Shatabdi")) {
            coachRepository.save(Coach.builder().train(train).coachName("C1").coachType("CC").totalSeats(78).availableSeats(78).build());
            coachRepository.save(Coach.builder().train(train).coachName("E1").coachType("EC").totalSeats(56).availableSeats(56).build());
        } else {
            coachRepository.save(Coach.builder().train(train).coachName("S1").coachType("SL").totalSeats(72).availableSeats(72).build());
            coachRepository.save(Coach.builder().train(train).coachName("A1").coachType("2AC").totalSeats(48).availableSeats(48).build());
            coachRepository.save(Coach.builder().train(train).coachName("B1").coachType("3AC").totalSeats(72).availableSeats(72).build());
        }
    }
}
