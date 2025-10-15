package com.aledhemtek.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.lang.NonNull;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
        public void addResourceHandlers(@NonNull ResourceHandlerRegistry registry) {
        registry
                .addResourceHandler("/uploads/resumes/**")
                .addResourceLocations("file:uploads/resumes/");

        registry
                .addResourceHandler("/uploads/profile-pictures/**")
                .addResourceLocations("file:uploads//profile-pictures/");


        // Configuration pour les images des tâches
        registry
                .addResourceHandler("/uploads/tasks/**")
                .addResourceLocations("file:uploads/tasks/");
        // Configuration pour les images des services
        registry
                .addResourceHandler("/uploads/services/**")
                .addResourceLocations("file:uploads/services/");
                // Configuration pour les images des categories
        registry
                .addResourceHandler("/uploads/categories/**")
                .addResourceLocations("file:uploads/categories/");

        registry
                .addResourceHandler("/uploads/services/**")
                .addResourceLocations("file:uploads/services/");

    }

}
