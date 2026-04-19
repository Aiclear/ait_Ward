package dev.leons.ward.controllers;

import dev.leons.ward.dto.AlertThresholdsDto;
import dev.leons.ward.dto.ResponseDto;
import dev.leons.ward.services.AlertThresholdsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;

@RestController
@RequestMapping(value = "/api/alertThresholds")
public class AlertThresholdsController
{
    @Autowired
    private AlertThresholdsService alertThresholdsService;

    @GetMapping
    public ResponseEntity<AlertThresholdsDto> getAlertThresholds()
    {
        return new ResponseEntity<>(alertThresholdsService.getAlertThresholds(), HttpStatus.OK);
    }

    @PostMapping
    public ResponseEntity<ResponseDto> saveAlertThresholds(@RequestBody AlertThresholdsDto thresholds) throws IOException
    {
        alertThresholdsService.saveAlertThresholds(thresholds);
        return new ResponseEntity<>(new ResponseDto("Alert thresholds saved successfully"), HttpStatus.OK);
    }
}
