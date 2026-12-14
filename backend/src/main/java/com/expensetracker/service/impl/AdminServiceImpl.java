
package com.expensetracker.service.impl;

import com.expensetracker.dto.response.AdminUserResponse;
import com.expensetracker.entity.User;
import com.expensetracker.mapper.AdminMapper;
import com.expensetracker.repository.UserRepository;
import com.expensetracker.service.AdminService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final AdminMapper adminMapper;

    public AdminServiceImpl(
            UserRepository userRepository,
            AdminMapper adminMapper) {

        this.userRepository = userRepository;
        this.adminMapper = adminMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdminUserResponse> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(adminMapper::toUserResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AdminUserResponse getUserById(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("User not found with ID: " + id)
                );

        return adminMapper.toUserResponse(user);
    }

    @Override
    @Transactional
    public void blockUser(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("User not found with ID: " + id)
                );

        if (user.getRole().name().equals("ADMIN")) {
            throw new IllegalArgumentException(
                    "Admin accounts cannot be blocked through this operation"
            );
        }

        if (!user.isEnabled()) {
            throw new IllegalArgumentException("User is already blocked");
        }

        user.setEnabled(false);
        userRepository.save(user);
    }

    @Override
    @Transactional
    public void unblockUser(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("User not found with ID: " + id)
                );

        if (!user.isEnabled()) {
            user.setEnabled(true);
            userRepository.save(user);
        }
    }
}
