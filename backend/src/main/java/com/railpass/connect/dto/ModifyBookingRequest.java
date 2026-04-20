package com.railpass.connect.dto;

import com.railpass.connect.model.PassengerDetail;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

/**
 * DTO for modifying an existing booking.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ModifyBookingRequest {
    private String coachId;
    private String foodOption;
    private List<PassengerDetail> passengers;
}
