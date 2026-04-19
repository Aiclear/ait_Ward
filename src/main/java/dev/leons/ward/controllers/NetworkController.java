package dev.leons.ward.controllers;

import dev.leons.ward.dto.NetworkDto;
import dev.leons.ward.exceptions.ApplicationNotConfiguredException;
import dev.leons.ward.services.NetworkService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * NetworkController displays responses from rest API for network information
 *
 * @author Rudolf Barbu
 * @version 1.0.0
 */
@RestController
@RequestMapping(value = "/api/network")
public class NetworkController
{
    /**
     * Autowired NetworkService object
     * Used for getting network information
     */
    @Autowired
    private NetworkService networkService;

    /**
     * Get request to display current network information
     *
     * @return ResponseEntity to servlet
     */
    @GetMapping
    public ResponseEntity<NetworkDto> getNetworkInfo() throws ApplicationNotConfiguredException
    {
        return new ResponseEntity<>(networkService.getNetworkInfo(), HttpStatus.OK);
    }
}
