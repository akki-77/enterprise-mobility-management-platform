package com.emm.backend.controllers;

import com.emm.backend.models.Policy;
import com.emm.backend.repositories.PolicyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/policies")
public class PolicyController {

    @Autowired
    private PolicyRepository policyRepository;

    @GetMapping
    public List<Policy> getAllPolicies() {
        return policyRepository.findAll();
    }

    @PostMapping
    public Policy createPolicy(@RequestBody Policy policy) {
        return policyRepository.save(policy);
    }

    @PutMapping("/{id}")
    public Policy updatePolicy(@PathVariable String id, @RequestBody Policy policy) {
        policy.setId(id);
        return policyRepository.save(policy);
    }

    @DeleteMapping("/{id}")
    public void deletePolicy(@PathVariable String id) {
        policyRepository.deleteById(id);
    }
}
