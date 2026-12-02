package dev.haatly.user;

import dev.haatly.order.dto.OrderDtos.*;
import dev.haatly.user.dto.AuthDtos.*;
import org.springframework.stereotype.Component;

/** Maps users and addresses to API records. */
@Component
public class UserMapper {

    public UserDto user(User u) {
        return new UserDto(u.getId(), u.getEmail(), u.getFullName(), u.getPhone(), u.getRole().name(),
                u.getLoyaltyPoints(), u.isEnabled(), u.getCreatedAt());
    }

    public AddressDto address(Address a) {
        return new AddressDto(a.getId(), a.getLabel(), a.getFullName(), a.getPhone(), a.getLine1(), a.getLine2(),
                a.getCity(), a.getState(), a.getPostalCode(), a.getCountry(), a.isDefaultAddress());
    }
}
