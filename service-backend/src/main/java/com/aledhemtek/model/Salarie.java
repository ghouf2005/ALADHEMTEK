package com.aledhemtek.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import com.aledhemtek.enums.AccountStatus;

import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Salarie extends User {
    private String profession;
    private Integer exp;
    @Column(nullable = true, name = "company_name")
    private String companyName;
    private String resumePath;
    @Enumerated(EnumType.STRING)
    private AccountStatus status = AccountStatus.PENDING;
    @OneToMany(mappedBy = "salarie")
    private List<Reservation> reservations = new ArrayList<>();
}
