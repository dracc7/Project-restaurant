package com.restaurant.reservation.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import java.time.LocalDateTime;
import com.restaurant.reservation.model.SeatingPreference;
import com.restaurant.reservation.model.RestaurantRules;

public record ReservationRequest (
	@NotBlank String name,
	String phone,
	String email,
	@Min(1) @Max(RestaurantRules.MAX_PARTY_SIZE) int partySize,
	@NotNull LocalDateTime startTime,
	@NotNull SeatingPreference seatingPreference
){}
	
