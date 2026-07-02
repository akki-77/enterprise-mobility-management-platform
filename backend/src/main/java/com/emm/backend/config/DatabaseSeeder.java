package com.emm.backend.config;

import com.emm.backend.models.Device;
import com.emm.backend.models.Group;
import com.emm.backend.models.Policy;
import com.emm.backend.models.User;
import com.emm.backend.repositories.DeviceRepository;
import com.emm.backend.repositories.GroupRepository;
import com.emm.backend.repositories.PolicyRepository;
import com.emm.backend.repositories.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DatabaseSeeder {

    @Bean
    public CommandLineRunner initDatabase(UserRepository userRepository,
                                          GroupRepository groupRepository,
                                          PolicyRepository policyRepository,
                                          DeviceRepository deviceRepository) {
        return args -> {
            if (userRepository.count() == 0) {
                System.out.println("Seeding database with initial data...");

                // Create Admin User
                User admin = new User();
                admin.setName("Admin User");
                admin.setEmail("admin@emm.com");
                admin.setRole("SUPER_ADMIN");
                userRepository.save(admin);

                // Create Default Policy
                Policy defaultPolicy = new Policy();
                defaultPolicy.setName("Default Security Policy");
                defaultPolicy.setDescription("Standard baseline security settings");
                policyRepository.save(defaultPolicy);

                // Create Default Group
                Group allDevicesGroup = new Group();
                allDevicesGroup.setName("All Corporate Devices");
                allDevicesGroup.setDescription("Catch-all group for devices");
                allDevicesGroup.setPolicies(List.of(defaultPolicy));
                groupRepository.save(allDevicesGroup);

                // Create Dummy Device
                Device dummyDevice = new Device();
                dummyDevice.setName("Test Pixel 6");
                dummyDevice.setSerialNumber("SN-998877");
                dummyDevice.setOs("ANDROID");
                dummyDevice.setStatus("ACTIVE");
                dummyDevice.setBattery(85);
                dummyDevice.setBatteryStatus("CHARGING");
                dummyDevice.setNetworkName("Corporate Wi-Fi");
                dummyDevice.setComplianceStatus("COMPLIANT");
                dummyDevice.setLocationLat(37.7749);
                dummyDevice.setLocationLng(-122.4194);
                dummyDevice.setGroup(allDevicesGroup);
                dummyDevice.setUser(admin);
                deviceRepository.save(dummyDevice);

                System.out.println("Database seeding completed.");
            }
        };
    }
}
