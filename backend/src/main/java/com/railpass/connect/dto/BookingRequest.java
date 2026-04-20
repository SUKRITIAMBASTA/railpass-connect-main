package com.railpass.connect.dto;

import com.railpass.connect.model.PassengerDetail;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookingRequest {
    private String trainId;
    private String coachId;
    private String travelDate; // ISO date string e.g. "2026-05-10"
    private String foodOption; // "VEG", "NON_VEG", or "NONE"
    private String isTatkal; // "true" or "false"
    private List<PassengerDetail> passengers;
}
