package dev.leons.ward.services;

import com.fasterxml.jackson.databind.ObjectMapper;
import dev.leons.ward.dto.AlertThresholdsDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.IOException;

@Slf4j
@Service
public class AlertThresholdsService
{
    public static final String ALERT_THRESHOLDS_FILE_PATH = "alertThresholds.json";

    private final ObjectMapper objectMapper = new ObjectMapper();

    public AlertThresholdsDto getAlertThresholds()
    {
        File file = new File(ALERT_THRESHOLDS_FILE_PATH);
        if (!file.exists())
        {
            return createDefaultThresholds();
        }

        try
        {
            return objectMapper.readValue(file, AlertThresholdsDto.class);
        }
        catch (IOException e)
        {
            log.error("Error reading alert thresholds file", e);
            return createDefaultThresholds();
        }
    }

    public void saveAlertThresholds(AlertThresholdsDto thresholds) throws IOException
    {
        File file = new File(ALERT_THRESHOLDS_FILE_PATH);
        objectMapper.writerWithDefaultPrettyPrinter().writeValue(file, thresholds);
    }

    private AlertThresholdsDto createDefaultThresholds()
    {
        AlertThresholdsDto thresholds = new AlertThresholdsDto();

        AlertThresholdsDto.CpuThresholds cpu = new AlertThresholdsDto.CpuThresholds();
        cpu.setEnabled(false);
        cpu.setMaxThreshold(90);
        cpu.setMinThreshold(10);
        thresholds.setCpu(cpu);

        AlertThresholdsDto.MemoryThresholds memory = new AlertThresholdsDto.MemoryThresholds();
        memory.setEnabled(false);
        memory.setMaxThreshold(85);
        memory.setMinThreshold(10);
        thresholds.setMemory(memory);

        AlertThresholdsDto.StorageThresholds storage = new AlertThresholdsDto.StorageThresholds();
        storage.setEnabled(false);
        storage.setMaxThreshold(90);
        storage.setMinThreshold(10);
        thresholds.setStorage(storage);

        return thresholds;
    }
}
