package dev.leons.ward.services;

import dev.leons.ward.dao.HistoryDataDao;
import dev.leons.ward.dto.HistoryDataDto;
import dev.leons.ward.dto.UsageDto;
import org.jdbi.v3.core.Jdbi;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

/**
 * HistoryService handles historical data collection and retrieval
 */
@Service
public class HistoryService
{
    @Autowired
    private Jdbi jdbi;

    @Autowired
    private UsageService usageService;

    private static final long RETENTION_HOURS = 2;

    @Scheduled(fixedRate = 5000)
    public void collectAndSaveHistory()
    {
        try {
            UsageDto usage = usageService.collectUsageForHistory();
            long timestamp = System.currentTimeMillis();

            jdbi.useExtension(HistoryDataDao.class, dao -> {
                dao.insert(
                    timestamp,
                    usage.getProcessor(),
                    usage.getRam(),
                    usage.getStorage()
                );
            });

            cleanupOldData();
        } catch (Exception e) {
            // Log error but don't stop the scheduler
            System.err.println("Error collecting history data: " + e.getMessage());
        }
    }

    private void cleanupOldData()
    {
        long cutoffTime = Instant.now().minus(RETENTION_HOURS, ChronoUnit.HOURS).toEpochMilli();
        jdbi.useExtension(HistoryDataDao.class, dao -> {
            dao.deleteOlderThan(cutoffTime);
        });
    }

    public List<HistoryDataDto> getHistoryLast5Minutes()
    {
        long startTime = Instant.now().minus(5, ChronoUnit.MINUTES).toEpochMilli();
        return getHistoryFrom(startTime);
    }

    public List<HistoryDataDto> getHistoryLast15Minutes()
    {
        long startTime = Instant.now().minus(15, ChronoUnit.MINUTES).toEpochMilli();
        return getHistoryFrom(startTime);
    }

    public List<HistoryDataDto> getHistoryLast1Hour()
    {
        long startTime = Instant.now().minus(1, ChronoUnit.HOURS).toEpochMilli();
        return getHistoryFrom(startTime);
    }

    public List<HistoryDataDto> getHistoryFrom(long startTime)
    {
        return jdbi.withExtension(HistoryDataDao.class, dao -> {
            return dao.findByStartTime(startTime);
        });
    }

    public List<HistoryDataDto> getHistoryByRange(long startTime, long endTime)
    {
        return jdbi.withExtension(HistoryDataDao.class, dao -> {
            return dao.findByTimeRange(startTime, endTime);
        });
    }

    public int getDataCount()
    {
        return jdbi.withExtension(HistoryDataDao.class, HistoryDataDao::count);
    }
}
