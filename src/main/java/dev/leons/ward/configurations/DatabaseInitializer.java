package dev.leons.ward.configurations;

import jakarta.annotation.PostConstruct;
import org.jdbi.v3.core.Jdbi;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

/**
 * DatabaseInitializer initializes the database schema on application startup
 */
@Component
public class DatabaseInitializer
{
    @Autowired
    private Jdbi jdbi;

    @PostConstruct
    public void init()
    {
        jdbi.useHandle(handle -> {
            handle.execute("""
                CREATE TABLE IF NOT EXISTS history_data (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    timestamp INTEGER NOT NULL,
                    cpu_usage INTEGER NOT NULL,
                    memory_usage INTEGER NOT NULL,
                    disk_io_usage INTEGER NOT NULL
                )
            """);
            
            handle.execute("CREATE INDEX IF NOT EXISTS idx_timestamp ON history_data(timestamp)");
        });
    }
}
