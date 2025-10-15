package com.aledhemtek.model;


import jakarta.persistence.*;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private String description;

    private String img;
    @OneToMany(mappedBy = "category")
    private List<Service> serviceModels = new ArrayList<>();
    //@OneToMany(mappedBy = "category", cascade = CascadeType.ALL, orphanRemoval = true)
 //   private List<Service> services;
}
