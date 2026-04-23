package com.shopflow.backend.service;

import com.shopflow.backend.dto.category.CategoryRequest;
import com.shopflow.backend.entity.Category;
import com.shopflow.backend.exception.BusinessException;
import com.shopflow.backend.exception.ResourceNotFoundException;
import com.shopflow.backend.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public List<Category> findAll() {
        return categoryRepository.findByParentIsNull();
    }

    public Category findById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Catégorie introuvable : " + id));
    }

    @Transactional
    public Category create(CategoryRequest request) {
        if (categoryRepository.existsByNom(request.getNom())) {
            throw new BusinessException("Catégorie déjà existante : " + request.getNom());
        }

        Category parent = null;
        if (request.getParentId() != null) {
            parent = findById(request.getParentId());
        }

        Category category = Category.builder()
                .nom(request.getNom())
                .description(request.getDescription())
                .parent(parent)
                .build();

        return categoryRepository.save(category);
    }

    @Transactional
    public Category update(Long id, CategoryRequest request) {
        Category category = findById(id);
        category.setNom(request.getNom());
        category.setDescription(request.getDescription());

        if (request.getParentId() != null) {
            Category parent = findById(request.getParentId());
            category.setParent(parent);
        }

        return categoryRepository.save(category);
    }

    @Transactional
    public void delete(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Catégorie introuvable : " + id);
        }
        categoryRepository.deleteById(id);
    }
}