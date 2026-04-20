package com.railpass.connect.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.EqualsAndHashCode;
import lombok.ToString;
import java.time.LocalDate;
import java.math.BigDecimal;
import java.util.List;
import java.util.ArrayList;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "bookings")
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(name = "pnr", unique = true, nullable = true)
    private String pnr;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private User user;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "train_id", nullable = false)
    @JsonIgnoreProperties({"coaches", "hibernateLazyInitializer", "handler"})
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Train train;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "coach_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Coach coach;

    @Column(name = "passenger_name", nullable = true)
    private String passengerName;

    @ElementCollection
    @CollectionTable(name = "booking_passengers", joinColumns = @JoinColumn(name = "booking_id"))
    @Builder.Default
    private List<PassengerDetail> passengers = new ArrayList<>();

    @Column(name = "travel_date", nullable = false)
    private LocalDate travelDate;

    @Column(name = "passenger_count", nullable = false)
    @Builder.Default
    private int passengerCount = 1;

    @Column(name = "status", nullable = false)
    @Builder.Default
    private String status = "confirmed"; // confirmed, cancelled

    @Column(name = "food_option")
    private String foodOption; // VEG, NON_VEG, NONE

    @Column(name = "is_tatkal")
    @Builder.Default
    private boolean isTatkal = false;

    @Column(name = "payment_status")
    @Builder.Default
    private String paymentStatus = "PAID"; // PENDING, PAID, REFUNDED

    @Column(name = "total_fare")
    private BigDecimal totalFare;
}
