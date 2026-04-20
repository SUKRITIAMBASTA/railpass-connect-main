package com.railpass.connect.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "coach_availability", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"coach_id", "travel_date"})
})
public class CoachAvailability {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "coach_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Coach coach;

    @Column(name = "travel_date", nullable = false)
    private LocalDate travelDate;

    @Column(name = "available_seats", nullable = false)
    private Integer availableSeats;
}
