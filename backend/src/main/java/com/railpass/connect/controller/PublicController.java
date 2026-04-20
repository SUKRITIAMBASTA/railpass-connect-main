package com.railpass.connect.controller;

import com.railpass.connect.model.Booking;
import com.railpass.connect.repository.BookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/public")
@CrossOrigin(origins = "*", maxAge = 3600)
public class PublicController {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private com.railpass.connect.repository.StationRepository stationRepository;

    @Autowired
    private com.railpass.connect.service.RailApiService railApiService;

    @GetMapping("/stations")
    public ResponseEntity<?> getStations() {
        return ResponseEntity.ok(stationRepository.findAll());
    }

    @GetMapping("/classes")
    public ResponseEntity<?> getClasses() {
        return ResponseEntity.ok(List.of("All Classes", "1AC", "2AC", "3AC", "SL", "CC", "EC"));
    }

    @GetMapping("/categories")
    public ResponseEntity<?> getCategories() {
        return ResponseEntity.ok(List.of("GENERAL", "LADIES", "LOWER BERTH/SR. CITIZEN", "PERSON WITH DISABILITY", "TATKAL", "PREMIUM TATKAL"));
    }

    @GetMapping("/pnr/{pnr}")
    public ResponseEntity<?> getPnrStatus(@PathVariable String pnr) {
        // 1. First check our internal database for matching booking
        var internalBooking = bookingRepository.findByPnr(pnr);
        if (internalBooking.isPresent()) {
            return ResponseEntity.ok(internalBooking.get());
        }

        // 2. If not found, check real-world external rail API
        Map<String, Object> externalPnr = railApiService.getPnrStatus(pnr);
        if (externalPnr != null) {
            Map<String, Object> response = new HashMap<>();
            response.put("external", true);
            response.put("pnr", pnr);
            response.put("details", externalPnr);
            return ResponseEntity.ok(response);
        }

        return ResponseEntity.notFound().build();
    }

    @GetMapping("/live/{code}")
    public ResponseEntity<?> getLiveStation(@PathVariable String code) {
        return ResponseEntity.ok(railApiService.getLiveStation(code));
    }

    @GetMapping("/route/{trainNo}")
    public ResponseEntity<?> getTrainRoute(@PathVariable String trainNo) {
        return ResponseEntity.ok(railApiService.getTrainRoute(trainNo));
    }

    @GetMapping("/meals")
    public ResponseEntity<?> getMeals() {
        List<Map<String, Object>> meals = new ArrayList<>();
        
        meals.add(createMeal("NONE", "No Food Required", "Skip onboard meals.", "0.00", ""));
        meals.add(createMeal("VEG", "Standard Veg Meal", "Premium North Indian meal with Paneer, Dal, Rice, and Sweets.", "150.00", "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80"));
        meals.add(createMeal("NON_VEG", "Standard Non-Veg Meal", "Chicken Curry served with steam rice or paratha.", "150.00", "https://images.unsplash.com/photo-1589113103442-3296458ba2bc?w=800&q=80"));
        
        return ResponseEntity.ok(meals);
    }

    @GetMapping("/genders")
    public ResponseEntity<?> getGenders() {
        return ResponseEntity.ok(List.of("MALE", "FEMALE", "TRANSGENDER"));
    }

    @GetMapping("/priorities")
    public ResponseEntity<?> getSeatPriorities() {
        return ResponseEntity.ok(List.of("NO_PREFERENCE", "LOWER", "MIDDLE", "UPPER", "SIDE_LOWER", "SIDE_UPPER"));
    }

    private Map<String, Object> createMeal(String id, String name, String desc, String price, String img) {
        Map<String, Object> meal = new HashMap<>();
        meal.put("id", id);
        meal.put("name", name);
        meal.put("description", desc);
        meal.put("price", price);
        meal.put("image", img);
        return meal;
    }
}
