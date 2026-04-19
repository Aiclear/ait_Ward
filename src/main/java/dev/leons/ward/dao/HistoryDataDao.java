package dev.leons.ward.dao;

import dev.leons.ward.dto.HistoryDataDto;
import org.jdbi.v3.sqlobject.config.RegisterBeanMapper;
import org.jdbi.v3.sqlobject.customizer.Bind;
import org.jdbi.v3.sqlobject.statement.SqlQuery;
import org.jdbi.v3.sqlobject.statement.SqlUpdate;

import java.util.List;

/**
 * HistoryDataDao provides database operations for history data
 */
@RegisterBeanMapper(HistoryDataDto.class)
public interface HistoryDataDao
{
    @SqlUpdate("""
        INSERT INTO history_data (timestamp, cpu_usage, memory_usage, disk_io_usage)
        VALUES (:timestamp, :cpuUsage, :memoryUsage, :diskIoUsage)
    """)
    void insert(
        @Bind("timestamp") long timestamp,
        @Bind("cpuUsage") int cpuUsage,
        @Bind("memoryUsage") int memoryUsage,
        @Bind("diskIoUsage") int diskIoUsage
    );

    @SqlQuery("""
        SELECT timestamp, cpu_usage AS cpuUsage, memory_usage AS memoryUsage, disk_io_usage AS diskIoUsage
        FROM history_data
        WHERE timestamp >= :startTime
        ORDER BY timestamp ASC
    """)
    List<HistoryDataDto> findByStartTime(@Bind("startTime") long startTime);

    @SqlQuery("""
        SELECT timestamp, cpu_usage AS cpuUsage, memory_usage AS memoryUsage, disk_io_usage AS diskIoUsage
        FROM history_data
        WHERE timestamp >= :startTime AND timestamp <= :endTime
        ORDER BY timestamp ASC
    """)
    List<HistoryDataDto> findByTimeRange(
        @Bind("startTime") long startTime,
        @Bind("endTime") long endTime
    );

    @SqlUpdate("DELETE FROM history_data WHERE timestamp < :cutoffTime")
    int deleteOlderThan(@Bind("cutoffTime") long cutoffTime);

    @SqlQuery("SELECT COUNT(*) FROM history_data")
    int count();
}
