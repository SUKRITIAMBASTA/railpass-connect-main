package com.railpass.connect.dto;

import lombok.Data;
import java.util.List;

/**
 * Returned on successful login.
 * Includes fullName so the frontend doesn't require a separate /user/me call on login.
 */
@Data
public class JwtResponse {
    private String token;
    private String type = "Bearer";
    private String id;
    private String email;
    private String fullName;
    private List<String> roles;

    public JwtResponse(String accessToken, String id, String email, String fullName, List<String> roles) {
        this.token = accessToken;
        this.id = id;
        this.email = email;
        this.fullName = fullName;
        this.roles = roles;
    }
}
