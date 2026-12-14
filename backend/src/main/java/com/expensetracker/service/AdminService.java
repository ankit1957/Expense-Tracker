
package com.expensetracker.service;

import com.expensetracker.dto.response.AdminUserResponse;

import java.util.List;

public interface AdminService {

    List<AdminUserResponse> getAllUsers();

    AdminUserResponse getUserById(Long id);

    void blockUser(Long id);

    void unblockUser(Long id);
}
