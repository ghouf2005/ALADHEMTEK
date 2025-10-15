package com.aledhemtek.services;

import com.aledhemtek.dto.CategoryDto;
import com.aledhemtek.model.Category;
import com.aledhemtek.repositories.CategoryRepository;
import com.aledhemtek.interfaces.CategoryService;
import com.aledhemtek.interfaces.StorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CategoryServiceImpl implements CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private StorageService storageService;

    @Override
    public CategoryDto createCategory(CategoryDto categoryDto) {
        String imageName = storageService.store(categoryDto.getFile(), "categories");
        Category category = new Category();
        category.setName(categoryDto.getName());
        category.setDescription(categoryDto.getDescription());
        category.setImg(imageName);
        Category savedCategory = categoryRepository.save(category);
        return toDto(savedCategory);
    }

    @Override
    public List<CategoryDto> getAllCategories() {
        return categoryRepository.findAll().stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    public CategoryDto getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .map(this::toDto)
                .orElse(null);
    }

    @Override
    public CategoryDto updateCategory(Long id, CategoryDto categoryDto) {
        return categoryRepository.findById(id)
                .map(category -> {
                    category.setName(categoryDto.getName());
                    category.setDescription(categoryDto.getDescription());
                    if (categoryDto.getFile() != null && !categoryDto.getFile().isEmpty()) {
                        String imageName = storageService.store(categoryDto.getFile(), "categories");
                        category.setImg(imageName);
                    }
                    Category updatedCategory = categoryRepository.save(category);
                    return toDto(updatedCategory);
                })
                .orElse(null);
    }

    @Override
    public boolean deleteCategory(Long id) {
        if (categoryRepository.existsById(id)) {
            categoryRepository.deleteById(id);
            return true;
        }
        return false;
    }

    private CategoryDto toDto(Category category) {
        CategoryDto dto = new CategoryDto();
        dto.setId(category.getId());
        dto.setName(category.getName());
        dto.setDescription(category.getDescription());
        dto.setImg(category.getImg());
        return dto;
    }
}
