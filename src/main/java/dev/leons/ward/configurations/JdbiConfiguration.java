package dev.leons.ward.configurations;

import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.sqlobject.SqlObjectPlugin;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.sql.DataSource;

/**
 * JdbiConfiguration provides JDBI configuration for database access
 */
@Configuration
public class JdbiConfiguration
{
    @Bean
    public Jdbi jdbi(DataSource dataSource)
    {
        Jdbi jdbi = Jdbi.create(dataSource);
        jdbi.installPlugin(new SqlObjectPlugin());
        return jdbi;
    }
}
