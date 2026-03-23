package com.acadnet.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.util.UUID;

@Data
public class CompleteRegistrationRequest {
    @NotBlank
    private String email;

    // Captured in step 1
    private String fullName;
    private String password;
    private String userType;

    // Captured in step 2/3
    private UUID collegeId;
    private String collegeName; // if osm search is direct
    private String osmId;
    private UUID campusId;
    private UUID branchId;
    private Integer batchYear;
}
