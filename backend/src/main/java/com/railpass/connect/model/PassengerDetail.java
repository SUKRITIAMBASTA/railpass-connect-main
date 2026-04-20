package com.railpass.connect.model;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Embeddable
public class PassengerDetail {
    private String name;
    private int age;
    private String gender;
    private String seatPriority;
}
