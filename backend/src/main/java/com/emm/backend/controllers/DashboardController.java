package com.emm.backend.controllers;

import com.emm.backend.repositories.DeviceRepository;
import com.emm.backend.repositories.GroupRepository;
import com.emm.backend.repositories.PolicyRepository;
import com.emm.backend.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard/stats")
public class DashboardController {

    @Autowired
    private DeviceRepository deviceRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GroupRepository groupRepository;

    @Autowired
    private PolicyRepository policyRepository;

    @GetMapping
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> response = new HashMap<>();
        
        Map<String, Object> metrics = new HashMap<>();
        metrics.put("totalDevices", deviceRepository.count());
        metrics.put("totalUsers", userRepository.count());
        metrics.put("totalGroups", groupRepository.count());
        metrics.put("totalPolicies", policyRepository.count());
        
        Map<String, Integer> compliance = new HashMap<>();
        compliance.put("compliant", 0);
        compliance.put("nonCompliant", 0);
        metrics.put("compliance", compliance);
        
        Map<String, Integer> osBreakdown = new HashMap<>();
        osBreakdown.put("android", 0);
        osBreakdown.put("chromeos", 0);
        metrics.put("osBreakdown", osBreakdown);
        
        Map<String, Integer> statusBreakdown = new HashMap<>();
        statusBreakdown.put("active", 0);
        statusBreakdown.put("locked", 0);
        statusBreakdown.put("wiped", 0);
        statusBreakdown.put("inactive", 0);
        metrics.put("statusBreakdown", statusBreakdown);

        response.put("metrics", metrics);
        response.put("recentLogs", new ArrayList<>()); // Empty audit logs for now

        return response;
    }
}
