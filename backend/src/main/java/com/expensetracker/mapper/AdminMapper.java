
package com.expensetracker.mapper;

import com.expensetracker.dto.response.AdminUserResponse;
import com.expensetracker.entity.User;
import org.springframework.stereotype.Component;

@Component
public class AdminMapper {

    public AdminUserResponse toUserResponse(User user) {

        if (user == null) {
            return null;
        }

        AdminUserResponse response = new AdminUserResponse();

        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole().name());
        response.setCurrency(user.getCurrency());
        response.setEnabled(user.isEnabled());
        response.setCreatedAt(user.getCreatedAt());

        return response;
    }
}
