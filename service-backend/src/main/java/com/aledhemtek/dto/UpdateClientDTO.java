package com.aledhemtek.dto;

import lombok.Data;

@Data
public class UpdateClientDTO {
    private String firstName;
    private String lastName;
    private String telephone;
    private String dob;
    private String country;
    private String city;
    private String zip;
    private String address;
    private String profilePic;
}
