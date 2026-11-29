package com.restaurant.reservation.service;

import java.time.LocalDateTime;
import java.util.Optional;
import org.springframework.stereotype.Service;
import com.restaurant.reservation.dto.ReservationRequest;
import com.restaurant.reservation.model.Reservation;
import com.restaurant.reservation.model.RestaurantRules;
import com.restaurant.reservation.model.TableStatus;
import com.restaurant.reservation.repository.ReservationRepository;
import com.restaurant.reservation.repository.TableRepository;
import org.springframework.transaction.annotation.Transactional;
import com.restaurant.reservation.util.ConfirmationCodeGenerator;
import com.restaurant.reservation.model.Customer;
import com.restaurant.reservation.model.DiningTable;
import com.restaurant.reservation.model.NotificationType;
import com.restaurant.reservation.model.ReservationStatus;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ReservationService {

	private final ReservationRepository reservations;
	private final TableRepository tables;
	private final NotificationService notifications;
	
	public ReservationService(ReservationRepository reservations, TableRepository tables, NotificationService notifications) {
		
		this.reservations = reservations;
		this.tables = tables;
		this.notifications = notifications;
	}
	@Transactional
	public Reservation book(ReservationRequest request) {
					
		Customer customer = new Customer(
				request.name(),
				request.phone(),
				request.email());
				
	String confirmationCode = ConfirmationCodeGenerator.generateUnique
			(reservations::existsByConfirmationCode);
	
	Reservation reservation = new Reservation(
			customer, request.partySize(),
			request.startTime(), request.seatingPreference(),
			confirmationCode
			);
	DiningTable selectedTable = null;
	
	for (DiningTable table : tables.findAllByOrderByTableNumberAsc()) {
		var lockedTable = tables.findLockedByTableNumber(
				table.getTableNumber()).orElseThrow();
				
		if (lockedTable.getStatus()==TableStatus.UNAVAILABLE) {
			continue;
		}
		
		if(!lockedTable.suits(reservation.getPartySize(), reservation.getSeatingPreference())) {
			continue;
		}
		
		if(!reservations.isTableFree(lockedTable.getId(),
				reservation.getStartTime(),
				reservation.getEndTime(),
				null)) {
			continue;
		}
			selectedTable = lockedTable;
			break;
	}
			if(selectedTable == null) {
				throw new ResponseStatusException(
						HttpStatus.CONFLICT,
						"There is no table available at that time");
			}
		    
			reservation.assignTable(selectedTable);
			Reservation savedReservation = reservations.save(reservation);
			notifications.createReservationNotification(savedReservation,
					"Your reservation has been confirmed. Confirmation code: "+confirmationCode, NotificationType.RESERVATION_CONFIRMATION);
		    return savedReservation;
	}
	
	
	public Optional<Reservation> findByConfirmationCode(String code){
		return reservations.findByConfirmationCodeIgnoreCase(code);
		
	}
	
	@Transactional
	public Reservation modify(String confirmationCode, ReservationRequest request) {
		
		Reservation reservation = findByConfirmationCode(confirmationCode)
				.orElseThrow(() -> new ResponseStatusException( HttpStatus.NOT_FOUND,
						"Reservation not found"));
				
				if(reservation.getStatus()!=ReservationStatus.BOOKED) {
					throw new ResponseStatusException(
							HttpStatus.CONFLICT,
							"Only booked reservations can be modified.");
				}
				if(reservation.getAssignedTable() == null) {
					throw new RuntimeException("No table assigned to reservation");
				}
				
				var table = tables.findLockedByTableNumber(reservation.getAssignedTable().getTableNumber())
						.orElseThrow(() -> new IllegalStateException("Assigned table not found"));
				if(table.getStatus()==TableStatus.UNAVAILABLE) {
					throw new ResponseStatusException(
						HttpStatus.CONFLICT, 
						"The assgiend table is currently unavailable");
				}
				Long tableId = table.getId();
				
				LocalDateTime newEndTime= request.startTime().plus(RestaurantRules.RESERVATION_LENGTH);
				
				Long reservationId = reservation.getId();
				if(!table.suits(request.partySize(), request.seatingPreference())) {
					throw new ResponseStatusException(
							HttpStatus.CONFLICT,
							"The assigned table cannot accomodate your modification");
				}
					
				if(reservations.isTableFree(tableId, request.startTime(), newEndTime,reservationId) == false) {
					throw new ResponseStatusException(HttpStatus.CONFLICT,
							"This assigned table is unavaiable at this time");
				}
				
				reservation.setPartySize(request.partySize());
				reservation.setStartTime(request.startTime());
				reservation.setSeatingPreference(request.seatingPreference()); 
				
				return reservations.save(reservation);
	}
	
	public Reservation cancel(String confirmationCode) {
		
		Reservation reservation = findByConfirmationCode(confirmationCode)
				.orElseThrow(() -> new ResponseStatusException( HttpStatus.NOT_FOUND,
						"Reservation not found"));
				reservation.cancel();
				
				return reservations.save(reservation);
		
	}
	
	
}
 