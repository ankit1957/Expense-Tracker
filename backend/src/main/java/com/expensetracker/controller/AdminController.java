
package com.expensetracker.controller;

import com.expensetracker.dto.response.AdminUserResponse;
import com.expensetracker.service.AdminService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/users")
    public ResponseEntity<List<AdminUserResponse>> getAllUsers() {

        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<AdminUserResponse> getUserById(
            @PathVariable Long id) {

        return ResponseEntity.ok(adminService.getUserById(id));
    }

    @PatchMapping("/users/{id}/block")
    public ResponseEntity<String> blockUser(
            @PathVariable Long id) {

        adminService.blockUser(id);

        return ResponseEntity.ok("User blocked successfully");
    }

    @PatchMapping("/users/{id}/unblock")
    public ResponseEntity<String> unblockUser(
            @PathVariable Long id) {

        adminService.unblockUser(id);

        return ResponseEntity.ok("User unblocked successfully");
    }
}
