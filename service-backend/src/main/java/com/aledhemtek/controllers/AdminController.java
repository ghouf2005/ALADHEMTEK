package com.aledhemtek.controllers;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    // Classe nettoyée - toute la logique a été déplacée vers des contrôleurs dédiés :
    // - Categories -> CategoryController
    // - Services -> ServiceController
    // - Tasks -> TaskController
    // - Materials -> MaterialController
    // - Rates -> RateController
}
